import { app, BrowserWindow, ipcMain, Tray, Menu, Notification } from 'electron'
import path from 'node:path'
import Store from 'electron-store'
import { providers } from './providers'
import { Client } from 'ssh2'
import crypto from 'node:crypto'
import fs from 'node:fs'
import { exec } from 'node:child_process'
import { promisify } from 'node:util'

const execAsync = promisify(exec)

let store: Store
let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
let refreshInterval: NodeJS.Timeout | null = null
let lockTimeout: NodeJS.Timeout | null = null
let isLocked = false

function initStore(encryptionKey?: string) {
  store = new Store({ encryptionKey: encryptionKey || undefined, clearInvalidConfig: true })
}

function deriveKey(password: string, salt = 'ai-usage-hub-salt-v1') {
  return crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256').toString('hex')
}

async function fetchWithRetry(fn: () => Promise<any>, retries = 2) {
  for (let i = 0; i <= retries; i++) {
    try { return await fn() } catch (e) { if (i === retries) throw e; await new Promise(r => setTimeout(r, 800 * (i + 1))) }
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1450, height: 980, minWidth: 1100, minHeight: 720, title: 'AI Usage Hub',
    webPreferences: { preload: path.join(__dirname, '../preload/index.js'), nodeIntegration: false, contextIsolation: true },
    autoHideMenuBar: true,
  })
  if (process.env.VITE_DEV_SERVER_URL) { mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL); mainWindow.webContents.openDevTools() }
  else mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  mainWindow.on('close', (e) => { if (process.platform !== 'darwin') { e.preventDefault(); mainWindow?.hide() } })
  mainWindow.on('focus', resetLockTimer)
  mainWindow.on('blur', startLockTimer)
  if (store?.get('alwaysOnTop')) mainWindow.setAlwaysOnTop(true)
}

function createTray() {
  try {
    tray = new Tray(path.join(__dirname, '../../assets/icon.png'))
    const contextMenu = Menu.buildFromTemplate([
      { label: 'Dashboard öffnen', click: () => { mainWindow?.show(); resetLockTimer() } },
      { label: 'Aktualisieren', click: () => mainWindow?.webContents.send('refresh-requested') },
      { type: 'separator' },
      { label: 'Beenden', click: () => app.quit() },
    ])
    tray.setToolTip('AI Usage Hub'); tray.setContextMenu(contextMenu); tray.on('click', () => { mainWindow?.show(); resetLockTimer() })
  } catch {}
}

function setupAutoRefresh() {
  if (refreshInterval) clearInterval(refreshInterval)
  const minutes = (store?.get('refreshMinutes', 15) as number) || 15
  if (minutes > 0) refreshInterval = setInterval(() => { if (!isLocked) mainWindow?.webContents.send('refresh-requested') }, minutes * 60 * 1000)
}

function startLockTimer() {
  if (lockTimeout) clearTimeout(lockTimeout)
  const lockMinutes = store?.get('autoLockMinutes', 0) as number
  if (lockMinutes > 0 && store?.get('hasMasterPassword')) lockTimeout = setTimeout(() => { isLocked = true; mainWindow?.webContents.send('lock-app') }, lockMinutes * 60 * 1000)
}

function resetLockTimer() { isLocked = false; if (lockTimeout) clearTimeout(lockTimeout); startLockTimer() }

function checkBudgetAlerts(provider: string, name: string, spent: number) {
  const budgets = store.get('budgets', {}) as any
  const budget = budgets[provider]
  if (!budget || !spent) return
  const pct = (spent / budget) * 100
  const lastAlerts = store.get('lastAlerts', {}) as any
  const key = `${provider}-${Math.floor(pct / 10) * 10}`
  if ([50, 80, 95].some(t => pct >= t) && lastAlerts[key] !== new Date().toDateString()) {
    new Notification({ title: 'AI Usage Hub – Budget-Warnung', body: `${name}: ${Math.round(pct)}% des Budgets verbraucht` }).show()
    lastAlerts[key] = new Date().toDateString()
    store.set('lastAlerts', lastAlerts)
  }
}

app.whenReady().then(() => {
  initStore()
  const needsUnlock = store.get('hasMasterPassword', false)
  createWindow(); createTray(); setupAutoRefresh()
  if (needsUnlock) { isLocked = true; setTimeout(() => mainWindow?.webContents.send('lock-app'), 500) }
})

app.on('window-all-closed', () => {})

// Security
ipcMain.handle('check-master-password', async (_, password: string) => {
  const key = deriveKey(password)
  try {
    const testStore = new Store({ encryptionKey: key, clearInvalidConfig: true })
    if (testStore.get('masterPasswordValid', false)) { initStore(key); isLocked = false; resetLockTimer(); return { success: true } }
  } catch {}
  return { success: false }
})

ipcMain.handle('set-master-password', async (_, password: string) => {
  const key = deriveKey(password)
  initStore(key)
  store.set('hasMasterPassword', true)
  store.set('masterPasswordValid', true)
  store.set('autoLockMinutes', store.get('autoLockMinutes', 5))
  return true
})

ipcMain.handle('get-security-settings', () => ({
  hasMasterPassword: store.get('hasMasterPassword', false),
  autoLockMinutes: store.get('autoLockMinutes', 0),
  alwaysOnTop: store.get('alwaysOnTop', false),
}))

ipcMain.handle('save-security-settings', (_, s: any) => {
  if (s.autoLockMinutes !== undefined) store.set('autoLockMinutes', s.autoLockMinutes)
  if (s.alwaysOnTop !== undefined) { store.set('alwaysOnTop', s.alwaysOnTop); mainWindow?.setAlwaysOnTop(!!s.alwaysOnTop) }
  return true
})

// Network
ipcMain.handle('get-network-status', async () => {
  const status: any = { tailscale: false, cloudflareWarp: false, vpnActive: false }
  try {
    try { const { stdout } = await execAsync('tailscale status --json 2>/dev/null || echo ""'); if (stdout.includes('Running') || stdout.includes('Self')) status.tailscale = true } catch {}
    try { const { stdout } = await execAsync('warp-cli status 2>/dev/null || echo ""'); if (stdout.toLowerCase().includes('connected')) status.cloudflareWarp = true } catch {}
    try { const { stdout } = await execAsync('ip link 2>/dev/null || ifconfig 2>/dev/null || echo ""'); if (stdout.includes('tun') || stdout.includes('wg') || stdout.includes('tailscale')) status.vpnActive = true } catch {}
  } catch {}
  return status
})

// Core
ipcMain.handle('get-keys', () => store.get('apiKeys', {}))
ipcMain.handle('save-keys', (_, keys) => { store.set('apiKeys', keys); return true })
ipcMain.handle('get-org-keys', () => store.get('orgKeys', {}))
ipcMain.handle('save-org-keys', (_, keys) => { store.set('orgKeys', keys); return true })
ipcMain.handle('get-budgets', () => store.get('budgets', {}))
ipcMain.handle('save-budgets', (_, b) => { store.set('budgets', b); return true })
ipcMain.handle('get-history', () => store.get('history', []))
ipcMain.handle('get-theme', () => store.get('theme', 'system'))
ipcMain.handle('save-theme', (_, t) => { store.set('theme', t); return true })
ipcMain.handle('get-settings', () => ({ refreshMinutes: store.get('refreshMinutes', 15) }))
ipcMain.handle('save-settings', (_, s) => { if (s.refreshMinutes !== undefined) store.set('refreshMinutes', s.refreshMinutes); setupAutoRefresh(); return true })

ipcMain.handle('fetch-usage', async (_, provider: string, key: string, extra?: any) => {
  try {
    const p = providers[provider as keyof typeof providers]
    if (!p) throw new Error('Unbekannter Anbieter')
    const result = await fetchWithRetry(() => p.fetch(key, extra?.teamId))
    if (result.spent !== undefined && result.spent > 0) {
      const history: any[] = store.get('history', []) as any[]
      history.push({ provider, spent: result.spent || 0, timestamp: new Date().toISOString() })
      store.set('history', history.slice(-1500))
      checkBudgetAlerts(provider, p.name, result.spent)
    }
    return { success: true, ...result, lastUpdated: new Date().toISOString() }
  } catch (err: any) { return { success: false, error: err.message, spent: 0, remaining: null } }
})

ipcMain.handle('get-forecast', () => {
  const history: any[] = store.get('history', []) as any[]
  const now = Date.now()
  const dayMs = 24 * 60 * 60 * 1000
  const last7 = history.filter(h => now - new Date(h.timestamp).getTime() < 7 * dayMs)
  const byProvider: any = {}
  last7.forEach(h => {
    if (!byProvider[h.provider]) byProvider[h.provider] = 0
    byProvider[h.provider] += h.spent || 0
  })
  const forecast: any = {}
  Object.keys(byProvider).forEach(p => {
    const daily = byProvider[p] / 7
    forecast[p] = { daily, weekly: daily * 7, monthly: daily * 30 }
  })
  return forecast
})

// ===== AI AGENTS =====
ipcMain.handle('get-agents', () => store.get('agents', []))
ipcMain.handle('save-agents', (_, agents) => { store.set('agents', agents); return true })
ipcMain.handle('get-agent-sessions', () => store.get('agentSessions', {}))
ipcMain.handle('save-agent-sessions', (_, sessions) => { store.set('agentSessions', sessions); return true })

ipcMain.handle('run-agent', async (_, { agentId, prompt, provider, model, sessionId, variables }: any) => {
  const agents: any[] = store.get('agents', []) as any[]
  const agent = agents.find(a => a.id === agentId)
  if (!agent) return { success: false, error: 'Agent nicht gefunden' }

  const keys = store.get('apiKeys', {}) as any
  const key = keys[provider] || keys[agent.provider]
  if (!key && (provider || agent.provider) !== 'ollama') return { success: false, error: 'Kein API-Key für diesen Anbieter' }

  let system = agent.systemPrompt || 'Du bist ein hilfreicher Assistent.'
  if (variables && typeof variables === 'object') {
    Object.keys(variables).forEach(k => {
      system = system.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), variables[k])
    })
  }

  const messages = [{ role: 'system', content: system }, { role: 'user', content: prompt }]

  try {
    let responseText = ''
    let estimatedCost = 0
    const usedProvider = provider || agent.provider || 'openai'
    const usedModel = model || agent.model || 'gpt-4o-mini'

    if (usedProvider === 'ollama') {
      const res = await fetch('http://localhost:11434/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: usedModel, messages, stream: false }),
      })
      const data = await res.json()
      responseText = data.message?.content || 'Keine Antwort'
      estimatedCost = 0
    } else if (usedProvider === 'anthropic') {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: usedModel, max_tokens: 1024, system, messages: [{ role: 'user', content: prompt }] }),
      })
      const data = await res.json()
      responseText = data.content?.[0]?.text || 'Keine Antwort'
      const inputTokens = data.usage?.input_tokens || 0
      const outputTokens = data.usage?.output_tokens || 0
      estimatedCost = (inputTokens * 0.000003) + (outputTokens * 0.000015)
    } else {
      const base = usedProvider === 'openrouter' ? 'https://openrouter.ai/api/v1' :
                   usedProvider === 'groq' ? 'https://api.groq.com/openai/v1' :
                   usedProvider === 'xai' ? 'https://api.x.ai/v1' :
                   'https://api.openai.com/v1'
      const res = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: usedModel, messages, max_tokens: 1024 }),
      })
      const data = await res.json()
      responseText = data.choices?.[0]?.message?.content || 'Keine Antwort'
      const tokens = data.usage?.total_tokens || 0
      estimatedCost = tokens * 0.000002
    }

    const sessions: any = store.get('agentSessions', {})
    const sid = sessionId || 'default'
    if (!sessions[agentId]) sessions[agentId] = {}
    if (!sessions[agentId][sid]) sessions[agentId][sid] = []
    sessions[agentId][sid].push({ role: 'user', content: prompt, ts: new Date().toISOString(), cost: 0 })
    sessions[agentId][sid].push({ role: 'assistant', content: responseText, ts: new Date().toISOString(), cost: estimatedCost })
    store.set('agentSessions', sessions)

    const costs: any = store.get('agentCosts', {})
    if (!costs[agentId]) costs[agentId] = 0
    costs[agentId] += estimatedCost
    store.set('agentCosts', costs)

    return { success: true, response: responseText, cost: estimatedCost }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
})

ipcMain.handle('get-agent-costs', () => store.get('agentCosts', {}))

// Projects
ipcMain.handle('get-projects', () => store.get('projects', []))
ipcMain.handle('save-projects', (_, projects) => { store.set('projects', projects); return true })

// ===== REMOTE SERVERS (erweitert) =====
ipcMain.handle('get-remote-servers', () => store.get('remoteServers', []))
ipcMain.handle('save-remote-servers', (_, servers) => { store.set('remoteServers', servers); return true })

ipcMain.handle('fetch-remote-status', async (_, server: any) => {
  const history: any = store.get('remoteHistory', {})
  const serverId = server.id || server.host

  try {
    if (server.type === 'ollama') {
      const res = await fetch(`${server.url || 'http://localhost:11434'}/api/ps`)
      const data = await res.json()
      const models = data.models || []
      const status = { online: true, models, type: 'ollama', timestamp: new Date().toISOString() }

      if (!history[serverId]) history[serverId] = []
      history[serverId].push({ ...status, gpu: 0, cpu: 0 })
      history[serverId] = history[serverId].slice(-48)
      store.set('remoteHistory', history)

      return status
    }

    if (server.type === 'ssh' && server.host && server.user) {
      return await new Promise((resolve) => {
        const conn = new Client()
        conn.on('ready', () => {
          conn.exec('nvidia-smi --query-gpu=index,name,utilization.gpu,memory.used,memory.total --format=csv,noheader,nounits 2>/dev/null; echo "---"; top -bn1 | head -5; echo "---"; free -m | grep Mem; echo "---"; ps aux | grep -E "ollama|python|llama" | grep -v grep | head -10', (err, stream) => {
            if (err) { resolve({ online: false, error: err.message }); return }
            let output = ''
            stream.on('data', (d: Buffer) => output += d.toString())
            stream.on('close', () => {
              conn.end()
              const parts = output.split('---')
              const gpus = parts[0]?.trim().split('\n').filter(Boolean).map(line => {
                const [idx, name, util, memUsed, memTotal] = line.split(',').map(s => s.trim())
                return { index: idx, name, utilization: parseInt(util) || 0, memoryUsed: parseInt(memUsed) || 0, memoryTotal: parseInt(memTotal) || 0 }
              }) || []
              const status = {
                online: true,
                gpus,
                raw: output.slice(0, 800),
                type: 'ssh',
                timestamp: new Date().toISOString()
              }

              if (!history[serverId]) history[serverId] = []
              const avgGpu = gpus.length ? gpus.reduce((s, g) => s + g.utilization, 0) / gpus.length : 0
              history[serverId].push({ timestamp: status.timestamp, gpu: avgGpu, cpu: 0 })
              history[serverId] = history[serverId].slice(-48)
              store.set('remoteHistory', history)

              resolve(status)
            })
          })
        }).on('error', (e) => resolve({ online: false, error: e.message })).connect({
          host: server.host,
          port: server.port || 22,
          username: server.user,
          password: server.password,
          privateKey: server.privateKey ? fs.readFileSync(server.privateKey) : undefined,
          readyTimeout: 8000
        })
      })
    }

    return { online: false, error: 'Unbekannter Server-Typ' }
  } catch (err: any) {
    return { online: false, error: err.message }
  }
})

ipcMain.handle('get-remote-history', () => store.get('remoteHistory', {}))

ipcMain.handle('remote-quick-action', async (_, { server, action, model }: any) => {
  if (server.type !== 'ollama' || !server.url) return { success: false, error: 'Nur für Ollama' }
  try {
    if (action === 'stop') {
      await fetch(`${server.url}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, keep_alive: 0 })
      })
      return { success: true }
    }
    if (action === 'restart') {
      return { success: true, message: 'Ollama-Neustart muss manuell auf dem Server erfolgen' }
    }
    return { success: false, error: 'Unbekannte Aktion' }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
})

// Teams, Sync, Export
ipcMain.handle('get-teams', () => store.get('teams', []))
ipcMain.handle('create-team', (_, name: string) => {
  const teams: any[] = store.get('teams', []) as any[]
  const id = Date.now().toString()
  const inviteCode = crypto.randomBytes(6).toString('hex').toUpperCase()
  teams.push({ id, name, created: new Date().toISOString(), inviteCode, members: [{ id: 'owner', name: 'Du (Owner)', email: '', role: 'owner', joined: new Date().toISOString() }] })
  store.set('teams', teams)
  return teams
})

ipcMain.handle('get-sync-settings', () => store.get('syncSettings', { url: '', token: '' }))
ipcMain.handle('save-sync-settings', (_, s) => { store.set('syncSettings', s); return true })

ipcMain.handle('export-settings', async () => {
  const data = { apiKeys: store.get('apiKeys', {}), agents: store.get('agents', []), teams: store.get('teams', []), agentSessions: store.get('agentSessions', {}) }
  return JSON.stringify(data, null, 2)
})

ipcMain.handle('import-settings', async (_, json: string) => {
  try {
    const data = JSON.parse(json)
    if (data.apiKeys) store.set('apiKeys', data.apiKeys)
    if (data.agents) store.set('agents', data.agents)
    if (data.agentSessions) store.set('agentSessions', data.agentSessions)
    return { success: true }
  } catch { return { success: false } }
})
