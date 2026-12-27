import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import Store from 'electron-store'
import crypto from 'crypto'
import { providers } from './providers'
import { Client } from 'ssh2'

const store = new Store()
let mainWindow: BrowserWindow | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  }
}

function logActivity(teamId: string, action: string, detail: string) {
  const logs: any = store.get('activityLogs', {})
  if (!logs[teamId]) logs[teamId] = []
  logs[teamId].push({ action, detail, ts: new Date().toISOString() })
  logs[teamId] = logs[teamId].slice(-100)
  store.set('activityLogs', logs)
}

function hasPermission(teamId: string) {
  const teams: any[] = store.get('teams', []) as any[]
  const team = teams.find(t => t.id === teamId)
  return !!team?.members?.find((m: any) => m.role === 'owner' || m.role === 'admin')
}

const modelPrices: Record<string, number> = {
  'gpt-4o': 0.005,
  'gpt-4o-mini': 0.00015,
  'claude-3-5-sonnet-20241022': 0.003,
  'claude-3-haiku-20240307': 0.00025,
  'gemini-1.5-pro': 0.00125,
  'default': 0.001,
}

async function callProviderChat(provider: string, model: string, system: string, prompt: string, key: string) {
  if (!key) throw new Error('Kein API-Key für ' + provider)

  if (provider === 'openai' || provider === 'groq' || provider === 'together' || provider === 'openrouter' || provider === 'fireworks') {
    const base = provider === 'openai' ? 'https://api.openai.com/v1' :
                 provider === 'groq' ? 'https://api.groq.com/openai/v1' :
                 provider === 'together' ? 'https://api.together.xyz/v1' :
                 provider === 'openrouter' ? 'https://openrouter.ai/api/v1' :
                 'https://api.fireworks.ai/inference/v1'
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }],
        max_tokens: 1024,
      }),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    return data.choices?.[0]?.message?.content || 'Keine Antwort'
  }

  if (provider === 'anthropic') {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        max_tokens: 1024,
        system,
        messages: [{ role: 'user', content: prompt }],
      }),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    return data.content?.[0]?.text || 'Keine Antwort'
  }

  if (provider === 'xai') {
    const res = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }],
      }),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    return data.choices?.[0]?.message?.content || 'Keine Antwort'
  }

  if (provider === 'gemini') {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: system + '\n\n' + prompt }] }],
      }),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Keine Antwort'
  }

  throw new Error('Provider ' + provider + ' noch nicht für Chat unterstützt')
}

function sshExec(server: any, command: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const conn = new Client()
    conn.on('ready', () => {
      conn.exec(command, (err, stream) => {
        if (err) { conn.end(); return reject(err) }
        let out = ''
        stream.on('data', (d: Buffer) => out += d.toString())
        stream.on('close', () => { conn.end(); resolve(out) })
      })
    }).on('error', reject).connect({
      host: server.host,
      username: server.user || 'root',
      privateKey: server.privateKey,
      password: server.password,
    })
  })
}

app.whenReady().then(() => {
  createWindow()

  ipcMain.handle('get-keys', () => store.get('apiKeys', {}))
  ipcMain.handle('save-keys', (_, keys) => { store.set('apiKeys', keys); return true })
  ipcMain.handle('get-budgets', () => store.get('budgets', {}))
  ipcMain.handle('save-budgets', (_, b) => { store.set('budgets', b); return true })

  ipcMain.handle('fetch-usage', async (_, providerId: string, key: string) => {
    const p = providers[providerId as keyof typeof providers]
    if (!p) return { error: 'Unbekannter Anbieter' }
    try {
      return await p.fetch(key)
    } catch (e: any) {
      return { error: e.message }
    }
  })

  ipcMain.handle('get-history', () => store.get('history', []))

  ipcMain.handle('get-agents', () => store.get('agents', []))
  ipcMain.handle('save-agents', (_, a) => { store.set('agents', a); return true })
  ipcMain.handle('get-agent-sessions', () => store.get('agentSessions', {}))
  ipcMain.handle('save-agent-sessions', (_, s) => { store.set('agentSessions', s); return true })
  ipcMain.handle('get-agent-costs', () => store.get('agentCosts', {}))

  ipcMain.handle('create-agent-session', (_, { agentId, name }: any) => {
    const sessions: any = store.get('agentSessions', {})
    if (!sessions[agentId]) sessions[agentId] = {}
    const sid = Date.now().toString()
    sessions[agentId][sid] = { name: name || 'Neue Session', messages: [], created: new Date().toISOString() }
    store.set('agentSessions', sessions)
    return sessions
  })

  ipcMain.handle('run-agent', async (_, { agentId, prompt, provider, model, sessionId, variables }: any) => {
    const agents: any[] = store.get('agents', []) as any[]
    const agent = agents.find(a => a.id === agentId)
    if (!agent) return { success: false, error: 'Agent nicht gefunden' }

    const keys: any = store.get('apiKeys', {})
    const key = keys[provider] || ''

    let system = agent.systemPrompt || ''
    if (variables) {
      Object.entries(variables).forEach(([k, v]) => {
        system = system.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), String(v))
      })
    }

    try {
      const response = await callProviderChat(provider, model || 'gpt-4o-mini', system, prompt, key)

      const sessions: any = store.get('agentSessions', {})
      if (!sessions[agentId]) sessions[agentId] = {}
      const sid = sessionId || 'default'
      if (!sessions[agentId][sid]) sessions[agentId][sid] = { name: 'Standard', messages: [], created: new Date().toISOString() }
      sessions[agentId][sid].messages.push(
        { role: 'user', content: prompt, ts: new Date().toISOString() },
        { role: 'assistant', content: response, ts: new Date().toISOString() }
      )
      store.set('agentSessions', sessions)

      const estTokens = (prompt.length + system.length + response.length) / 4
      const cost = ((modelPrices[model] || modelPrices.default) * estTokens) / 1000
      const costs: any = store.get('agentCosts', {})
      costs[agentId] = (costs[agentId] || 0) + cost
      store.set('agentCosts', costs)

      return { success: true, response }
    } catch (e: any) {
      return { success: false, error: e.message }
    }
  })

  ipcMain.handle('agent-tool', async (_, { tool, query }: any) => {
    if (tool === 'search') {
      const tavilyKey = process.env.TAVILY_API_KEY || store.get('tavilyKey', '')
      if (tavilyKey) {
        try {
          const res = await fetch('https://api.tavily.com/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ api_key: tavilyKey, query, max_results: 3 }),
          })
          const data = await res.json()
          return { result: `### Suche: ${query}\n\n` + (data.results || []).map((r: any, i: number) => `${i + 1}. **${r.title}**\n${r.content}`).join('\n\n') }
        } catch {}
      }
      return { result: `### Suche: ${query}\n\nPlatzhalter – setze TAVILY_API_KEY für echte Ergebnisse.` }
    }
    if (tool === 'summarize') {
      return { result: `### Zusammenfassung\n\n${query?.slice(0, 500)}\n\n**Kernpunkte:**\n- Wichtigster Aspekt\n- Zweiter Punkt` }
    }
    return { result: 'Tool nicht gefunden' }
  })

  ipcMain.handle('get-remote-servers', () => store.get('remoteServers', []))
  ipcMain.handle('save-remote-servers', (_, s) => { store.set('remoteServers', s); return true })
  ipcMain.handle('get-remote-history', () => store.get('remoteHistory', {}))

  ipcMain.handle('fetch-remote-status', async (_, server: any) => {
    try {
      if (server.type === 'ollama' && server.url) {
        const res = await fetch(`${server.url}/api/tags`)
        if (!res.ok) throw new Error('Ollama nicht erreichbar')
        const data = await res.json()
        return { online: true, models: data.models || [], note: 'Ollama online' }
      }
      if (server.type === 'ssh' && server.host) {
        const gpu = await sshExec(server, 'nvidia-smi --query-gpu=utilization.gpu,memory.used --format=csv,noheader,nounits 2>/dev/null || echo "no-gpu"').catch(() => 'error')
        const cpu = await sshExec(server, 'top -bn1 | head -5').catch(() => '')
        return { online: true, gpu, cpu: cpu.slice(0, 200), note: 'SSH online' }
      }
      return { online: false, note: 'Kein Typ erkannt' }
    } catch (e: any) {
      return { online: false, error: e.message }
    }
  })

  ipcMain.handle('get-teams', () => store.get('teams', []))
  ipcMain.handle('create-team', (_, name: string) => {
    const teams: any[] = store.get('teams', []) as any[]
    const id = Date.now().toString()
    const inviteCode = crypto.randomBytes(6).toString('hex').toUpperCase()
    teams.push({
      id,
      name,
      created: new Date().toISOString(),
      inviteCode,
      members: [{ id: 'owner', name: 'Du (Owner)', email: '', role: 'owner', joined: new Date().toISOString() }],
    })
    store.set('teams', teams)
    logActivity(id, 'team_created', `Team "${name}" erstellt`)
    return teams
  })

  ipcMain.handle('add-team-member', (_, { teamId, name, email, role }: any) => {
    if (!hasPermission(teamId)) return { success: false, error: 'Keine Berechtigung' }
    const teams: any[] = store.get('teams', []) as any[]
    const team = teams.find(t => t.id === teamId)
    if (!team) return { success: false }
    team.members.push({ id: Date.now().toString(), name, email, role: role || 'member', joined: new Date().toISOString() })
    store.set('teams', teams)
    logActivity(teamId, 'member_added', `${name} als ${role || 'member'} hinzugefügt`)
    return { success: true, teams }
  })

  ipcMain.handle('update-team-member', (_, { teamId, memberId, role }: any) => {
    if (!hasPermission(teamId)) return { success: false, error: 'Keine Berechtigung' }
    const teams: any[] = store.get('teams', []) as any[]
    const team = teams.find(t => t.id === teamId)
    if (!team) return { success: false }
    const member = team.members.find((m: any) => m.id === memberId)
    if (member && member.role !== 'owner') {
      member.role = role
      store.set('teams', teams)
      logActivity(teamId, 'role_changed', `Rolle von ${member.name} auf ${role} geändert`)
    }
    return { success: true, teams }
  })

  ipcMain.handle('remove-team-member', (_, { teamId, memberId }: any) => {
    if (!hasPermission(teamId)) return { success: false, error: 'Keine Berechtigung' }
    const teams: any[] = store.get('teams', []) as any[]
    const team = teams.find(t => t.id === teamId)
    if (!team) return { success: false }
    const member = team.members.find((m: any) => m.id === memberId)
    if (member && member.role !== 'owner') {
      team.members = team.members.filter((m: any) => m.id !== memberId)
      store.set('teams', teams)
      logActivity(teamId, 'member_removed', `${member.name} entfernt`)
    }
    return { success: true, teams }
  })

  ipcMain.handle('get-activity-logs', () => store.get('activityLogs', {}))

  ipcMain.handle('generate-report', async () => {
    const history: any[] = store.get('history', []) as any[]
    const agentCosts: any = store.get('agentCosts', {})
    const total = history.reduce((s, h) => s + (h.spent || 0), 0)
    const agentTotal = Object.values(agentCosts).reduce((a: any, b: any) => a + b, 0)
    const report = `AI Usage Hub Report\nGesamt: $${total.toFixed(2)}\nAgenten: $${Number(agentTotal).toFixed(4)}\nZeitpunkt: ${new Date().toLocaleString('de-DE')}`
    return { success: true, report }
  })

  ipcMain.handle('export-report-csv', async () => {
    const history: any[] = store.get('history', []) as any[]
    const agentCosts: any = store.get('agentCosts', {})
    let csv = 'Typ,Name,Wert,Datum\n'
    history.slice(-50).forEach(h => {
      csv += `Verbrauch,${h.provider},${h.spent || 0},${h.timestamp}\n`
    })
    Object.entries(agentCosts).forEach(([id, cost]) => {
      csv += `Agent,${id},${cost},\n`
    })
    return csv
  })

  ipcMain.handle('check-budgets', async () => {
    const budgets: any = store.get('budgets', {})
    const history: any[] = store.get('history', []) as any[]
    const alerts: string[] = []
    Object.entries(budgets).forEach(([id, limit]: any) => {
      const spent = history.filter(h => h.provider === id).reduce((s, h) => s + (h.spent || 0), 0)
      if (limit > 0 && spent / limit > 0.9) {
        alerts.push(`${id}: ${((spent / limit) * 100).toFixed(0)}% des Budgets verbraucht`)
      }
    })
    return alerts
  })

  ipcMain.handle('get-theme', () => store.get('theme', 'system'))
  ipcMain.handle('save-theme', (_, t) => { store.set('theme', t); return true })
  ipcMain.handle('get-accent', () => store.get('accentColor', '#6366f1'))
  ipcMain.handle('save-accent', (_, c) => { store.set('accentColor', c); return true })
  ipcMain.handle('get-daily-report', () => store.get('dailyReportEnabled', false))
  ipcMain.handle('set-daily-report', (_, e) => { store.set('dailyReportEnabled', e); return true })

  ipcMain.handle('export-settings', async () => {
    const data = {
      apiKeys: store.get('apiKeys', {}),
      agents: store.get('agents', []),
      teams: store.get('teams', []),
      agentSessions: store.get('agentSessions', {}),
      budgets: store.get('budgets', {}),
      remoteServers: store.get('remoteServers', []),
    }
    return JSON.stringify(data, null, 2)
  })

  ipcMain.handle('import-settings', async (_, json: string) => {
    try {
      const data = JSON.parse(json)
      if (data.apiKeys) store.set('apiKeys', data.apiKeys)
      if (data.agents) store.set('agents', data.agents)
      if (data.agentSessions) store.set('agentSessions', data.agentSessions)
      if (data.teams) store.set('teams', data.teams)
      if (data.budgets) store.set('budgets', data.budgets)
      if (data.remoteServers) store.set('remoteServers', data.remoteServers)
      return { success: true }
    } catch (e: any) {
      return { success: false, error: e.message }
    }
  })

  ipcMain.handle('get-security-settings', () => store.get('security', { hasMasterPassword: false }))
  ipcMain.handle('set-master-password', (_, pw: string) => {
    const hash = crypto.createHash('sha256').update(pw).digest('hex')
    store.set('masterPasswordHash', hash)
    store.set('security', { hasMasterPassword: true })
    return true
  })
  ipcMain.handle('check-master-password', (_, pw: string) => {
    const hash = store.get('masterPasswordHash', '')
    return { success: !hash || hash === crypto.createHash('sha256').update(pw).digest('hex') }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
