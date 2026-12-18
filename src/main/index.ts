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

// Core + Multi-Keys
ipcMain.handle('get-keys', () => store.get('apiKeys', {}))
ipcMain.handle('save-keys', (_, keys) => { store.set('apiKeys', keys); return true })
ipcMain.handle('get-org-keys', () => store.get('orgKeys', {}))
ipcMain.handle('save-org-keys', (_, keys) => { store.set('orgKeys', keys); return true })
ipcMain.handle('get-budgets', () => store.get('budgets', {}))
ipcMain.handle('save-budgets', (_, b) => { store.set('budgets', b); return true })
ipcMain.handle('get-history', () => store.get('history', []))
ipcMain.handle('get-theme', () => store.get('theme', 'system'))
ipcMain.handle('save-theme', (_, t) => { store.set('theme', t); return true })
ipcMain.handle('get-settings', () => ({ refreshMinutes: store.get('refreshMinutes', 15), alwaysOnTop: store.get('alwaysOnTop', false) }))
ipcMain.handle('save-settings', (_, s) => { if (s.refreshMinutes !== undefined) store.set('refreshMinutes', s.refreshMinutes); setupAutoRefresh(); return true })

ipcMain.handle('fetch-usage', async (_, provider: string, key: string, extra?: any) => {
  try {
    const p = providers[provider as keyof typeof providers]
    if (!p) throw new Error('Unbekannter Anbieter')
    const result = await fetchWithRetry(() => p.fetch(key, extra?.teamId))
    if (result.spent !== undefined && result.spent > 0) {
      const history: any[] = store.get('history', []) as any[]
      history.push({ provider, spent: result.spent || 0, timestamp: new Date().toISOString(), project: extra?.project || null, memberId: extra?.memberId || null })
      store.set('history', history.slice(-2000))
      checkBudgetAlerts(provider, p.name, result.spent)
    }
    return { success: true, ...result, lastUpdated: new Date().toISOString() }
  } catch (err: any) { return { success: false, error: err.message, spent: 0, remaining: null } }
})

// Projects / Tags
ipcMain.handle('get-projects', () => store.get('projects', []))
ipcMain.handle('save-projects', (_, projects) => { store.set('projects', projects); return true })
ipcMain.handle('get-allocations', () => store.get('allocations', []))
ipcMain.handle('save-allocations', (_, a) => { store.set('allocations', a); return true })

ipcMain.handle('export-csv', () => {
  const history: any[] = store.get('history', []) as any[]
  return ['timestamp,provider,spent,project,memberId', ...history.map(h => `${h.timestamp},${h.provider},${h.spent},${h.project || ''},${h.memberId || ''}`)].join('\n')
})

ipcMain.handle('get-forecast', () => {
  const history: any[] = store.get('history', []) as any[]
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const daysPassed = now.getDate()
  const byProvider: Record<string, number> = {}
  history.forEach(h => { if (new Date(h.timestamp) >= startOfMonth) byProvider[h.provider] = (byProvider[h.provider] || 0) + (h.spent || 0) })
  const forecasts: Record<string, any> = {}
  for (const [prov, spent] of Object.entries(byProvider)) forecasts[prov] = { spent, dailyAvg: spent / Math.max(1, daysPassed), projected: (spent / Math.max(1, daysPassed)) * daysInMonth }
  return forecasts
})

// Remote (unchanged core)
ipcMain.handle('get-remote-servers', () => store.get('remoteServers', []))
ipcMain.handle('save-remote-servers', (_, servers) => { store.set('remoteServers', servers); return true })

async function execSSH(server: any, command: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const conn = new Client()
    let output = ''
    conn.on('ready', () => {
      conn.exec(command, (err, stream) => {
        if (err) return reject(err)
        stream.on('close', () => { conn.end(); resolve(output) }).on('data', (d: Buffer) => { output += d.toString() }).stderr.on('data', (d: Buffer) => { output += d.toString() })
      })
    }).on('error', reject).connect({ host: server.host, port: 22, username: server.sshUser || 'root', password: server.sshPassword || undefined, privateKey: server.sshKey ? fs.readFileSync(server.sshKey) : undefined, readyTimeout: 8000 })
  })
}

ipcMain.handle('fetch-remote-status', async (_, server: any) => {
  const host = server.host.replace(/^https?:\/\//, '').split(':')[0]
  const port = server.port || 11434
  const base = `http://${host}:${port}`
  const result: any = { success: false, online: false, models: 0, running: 0, gpus: [], processes: [], lastUpdated: new Date().toISOString() }
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5000)
    const [tagsRes, psRes] = await Promise.allSettled([fetch(`${base}/api/tags`, { signal: controller.signal }), fetch(`${base}/api/ps`, { signal: controller.signal })])
    clearTimeout(timeout)
    if (tagsRes.status === 'fulfilled' && tagsRes.value.ok) { const data = await tagsRes.value.json(); result.models = (data.models || []).length; result.modelList = (data.models || []).map((m: any) => ({ name: m.name, size: m.size })); result.online = true; result.success = true }
    if (psRes.status === 'fulfilled' && psRes.value.ok) { const data = await psRes.value.json(); result.running = (data.models || []).length; result.runningList = (data.models || []).map((m: any) => ({ name: m.name, size: m.size, size_vram: m.size_vram })); result.totalVramBytes = (data.models || []).reduce((s: number, m: any) => s + (m.size_vram || m.size || 0), 0); result.online = true; result.success = true }
  } catch {}
  if (server.sshUser && (server.sshPassword || server.sshKey)) {
    try {
      try { const gpuOut = await execSSH(server, 'nvidia-smi --query-gpu=name,utilization.gpu,memory.used,memory.total --format=csv,noheader,nounits 2>/dev/null || echo "no-gpu"'); if (!gpuOut.includes('no-gpu') && gpuOut.trim()) result.gpus = gpuOut.trim().split('\n').map(line => { const [name, util, used, total] = line.split(',').map(s => s.trim()); return { name, utilization: parseInt(util) || 0, memoryUsed: parseInt(used) || 0, memoryTotal: parseInt(total) || 0 } }) } catch {}
      try { const memOut = await execSSH(server, "free -m | awk 'NR==2{print $2\",\"$3}'"); const loadOut = await execSSH(server, "uptime | awk -F'load average:' '{print $2}' | awk '{print $1}' | tr -d ','"); if (memOut.trim()) { const [total, used] = memOut.trim().split(',').map(Number); result.ram = { total, used, percent: Math.round((used / total) * 100) } }; if (loadOut.trim()) result.cpu = { load1: parseFloat(loadOut.trim()) } } catch {}
      try { const psOut = await execSSH(server, "ps aux | grep -E 'ollama|vllm|python|llama.cpp|text-generation|stable-diffusion' | grep -v grep | head -8"); if (psOut.trim()) result.processes = psOut.trim().split('\n').map(line => { const parts = line.trim().split(/\s+/); return { cpu: parts[2], cmd: parts.slice(10).join(' ').slice(0, 70) } }) } catch {}
      result.sshOk = true
    } catch (err: any) { result.sshError = err.message }
  }
  if (!result.online && !result.sshOk) result.error = result.sshError || 'Nicht erreichbar'
  return result
})

// Teams + Sync (existing + small improvements)
ipcMain.handle('get-teams', () => store.get('teams', []))
ipcMain.handle('save-teams', (_, teams) => { store.set('teams', teams); return true })

ipcMain.handle('create-team', (_, name: string) => {
  const teams: any[] = store.get('teams', []) as any[]
  const id = Date.now().toString()
  const inviteCode = crypto.randomBytes(6).toString('hex').toUpperCase()
  teams.push({ id, name, created: new Date().toISOString(), inviteCode, members: [{ id: 'owner', name: 'Du (Owner)', email: '', role: 'owner', joined: new Date().toISOString() }] })
  store.set('teams', teams)
  return teams
})

ipcMain.handle('add-team-member', (_, { teamId, name, email, role }: any) => {
  const teams: any[] = store.get('teams', []) as any[]
  const team = teams.find(t => t.id === teamId)
  if (team) {
    team.members.push({ id: Date.now().toString(), name, email, role: role || 'member', joined: new Date().toISOString() })
    store.set('teams', teams)
  }
  return teams
})

ipcMain.handle('update-team-member', (_, { teamId, memberId, role }: any) => {
  const teams: any[] = store.get('teams', []) as any[]
  const team = teams.find(t => t.id === teamId)
  if (team) {
    const member = team.members.find((m: any) => m.id === memberId)
    if (member && member.role !== 'owner') member.role = role
    store.set('teams', teams)
  }
  return teams
})

ipcMain.handle('remove-team-member', (_, { teamId, memberId }: any) => {
  const teams: any[] = store.get('teams', []) as any[]
  const team = teams.find(t => t.id === teamId)
  if (team) {
    team.members = team.members.filter((m: any) => m.id !== memberId && m.role !== 'owner')
    store.set('teams', teams)
  }
  return teams
})

ipcMain.handle('get-sync-settings', () => store.get('syncSettings', { url: '', token: '' }))
ipcMain.handle('save-sync-settings', (_, s) => { store.set('syncSettings', s); return true })

ipcMain.handle('sync-pull', async () => {
  const sync = store.get('syncSettings', {}) as any
  if (!sync.url || !sync.token) return { success: false, error: 'Sync nicht konfiguriert' }
  try {
    const res = await fetch(`${sync.url.replace(/\/$/, '')}/team`, { headers: { 'X-Team-Token': sync.token } })
    if (!res.ok) throw new Error(await res.text())
    const remote = await res.json()
    const teams: any[] = store.get('teams', []) as any[]
    const existing = teams.find(t => t.inviteCode === sync.token)
    if (existing) { existing.members = remote.members || existing.members; existing.name = remote.name || existing.name }
    else teams.push({ id: Date.now().toString(), name: remote.name || 'Synced Team', inviteCode: sync.token, members: remote.members || [], created: new Date().toISOString() })
    store.set('teams', teams)
    return { success: true, teams }
  } catch (err: any) { return { success: false, error: err.message } }
})

ipcMain.handle('sync-push', async () => {
  const sync = store.get('syncSettings', {}) as any
  if (!sync.url || !sync.token) return { success: false, error: 'Sync nicht konfiguriert' }
  const teams: any[] = store.get('teams', []) as any[]
  const team = teams.find(t => t.inviteCode === sync.token) || teams[0]
  if (!team) return { success: false, error: 'Kein Team gefunden' }
  try {
    const res = await fetch(`${sync.url.replace(/\/$/, '')}/team`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Team-Token': sync.token },
      body: JSON.stringify({ name: team.name, members: team.members, inviteCode: team.inviteCode }),
    })
    if (!res.ok) throw new Error(await res.text())
    return { success: true }
  } catch (err: any) { return { success: false, error: err.message } }
})

ipcMain.handle('export-settings', async () => {
  const data = { apiKeys: store.get('apiKeys', {}), orgKeys: store.get('orgKeys', {}), budgets: store.get('budgets', {}), remoteServers: store.get('remoteServers', []), teams: store.get('teams', []), projects: store.get('projects', []), syncSettings: store.get('syncSettings', {}), settings: { refreshMinutes: store.get('refreshMinutes', 15), autoLockMinutes: store.get('autoLockMinutes', 0), alwaysOnTop: store.get('alwaysOnTop', false) } }
  return JSON.stringify(data, null, 2)
})

ipcMain.handle('import-settings', async (_, json: string) => {
  try {
    const data = JSON.parse(json)
    if (data.apiKeys) store.set('apiKeys', data.apiKeys)
    if (data.orgKeys) store.set('orgKeys', data.orgKeys)
    if (data.budgets) store.set('budgets', data.budgets)
    if (data.remoteServers) store.set('remoteServers', data.remoteServers)
    if (data.teams) store.set('teams', data.teams)
    if (data.projects) store.set('projects', data.projects)
    if (data.syncSettings) store.set('syncSettings', data.syncSettings)
    return { success: true }
  } catch { return { success: false } }
})
