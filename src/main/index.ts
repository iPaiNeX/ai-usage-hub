import { app, BrowserWindow, ipcMain, Tray, Menu, Notification } from 'electron'
import path from 'node:path'
import Store from 'electron-store'
import { providers } from './providers'
import { Client } from 'ssh2'

const store = new Store()
let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
let refreshInterval: NodeJS.Timeout | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 950,
    minWidth: 1000,
    minHeight: 700,
    title: 'AI Usage Hub',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    autoHideMenuBar: true,
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('close', (e) => {
    if (process.platform !== 'darwin') {
      e.preventDefault()
      mainWindow?.hide()
    }
  })
}

function createTray() {
  try {
    tray = new Tray(path.join(__dirname, '../../assets/icon.png'))
    const contextMenu = Menu.buildFromTemplate([
      { label: 'Dashboard öffnen', click: () => mainWindow?.show() },
      { label: 'Aktualisieren', click: () => mainWindow?.webContents.send('refresh-requested') },
      { type: 'separator' },
      { label: 'Beenden', click: () => app.quit() },
    ])
    tray.setToolTip('AI Usage Hub')
    tray.setContextMenu(contextMenu)
    tray.on('click', () => mainWindow?.show())
  } catch {}
}

function setupAutoRefresh() {
  if (refreshInterval) clearInterval(refreshInterval)
  const minutes = (store.get('refreshMinutes', 15) as number) || 15
  if (minutes > 0) {
    refreshInterval = setInterval(() => {
      mainWindow?.webContents.send('refresh-requested')
    }, minutes * 60 * 1000)
  }
}

function checkBudgetAlerts(provider: string, name: string, spent: number) {
  const budgets = store.get('budgets', {}) as any
  const budget = budgets[provider]
  if (!budget || !spent) return

  const pct = (spent / budget) * 100
  const thresholds = [50, 80, 95]
  const lastAlerts = store.get('lastAlerts', {}) as any
  const key = `${provider}-${Math.floor(pct / 10) * 10}`

  if (thresholds.some(t => pct >= t) && lastAlerts[key] !== new Date().toDateString()) {
    new Notification({
      title: 'AI Usage Hub – Budget-Warnung',
      body: `${name}: ${Math.round(pct)}% des Budgets verbraucht ($${spent.toFixed(2)} / $${budget})`,
    }).show()
    lastAlerts[key] = new Date().toDateString()
    store.set('lastAlerts', lastAlerts)
  }
}

app.whenReady().then(() => {
  createWindow()
  createTray()
  setupAutoRefresh()
})

app.on('window-all-closed', () => {})

// IPC - existing
ipcMain.handle('get-keys', () => store.get('apiKeys', {}))
ipcMain.handle('save-keys', (_, keys) => { store.set('apiKeys', keys); return true })
ipcMain.handle('get-budgets', () => store.get('budgets', {}))
ipcMain.handle('save-budgets', (_, budgets) => { store.set('budgets', budgets); return true })
ipcMain.handle('get-history', () => store.get('history', []))
ipcMain.handle('get-theme', () => store.get('theme', 'system'))
ipcMain.handle('save-theme', (_, theme) => { store.set('theme', theme); return true })
ipcMain.handle('get-settings', () => ({
  refreshMinutes: store.get('refreshMinutes', 15),
  alertThresholds: store.get('alertThresholds', [50, 80, 95]),
}))
ipcMain.handle('save-settings', (_, settings) => {
  if (settings.refreshMinutes !== undefined) store.set('refreshMinutes', settings.refreshMinutes)
  if (settings.alertThresholds) store.set('alertThresholds', settings.alertThresholds)
  setupAutoRefresh()
  return true
})

ipcMain.handle('fetch-usage', async (_, provider: string, key: string, extra?: any) => {
  try {
    const p = providers[provider as keyof typeof providers]
    if (!p) throw new Error('Unbekannter Anbieter')
    const result = await p.fetch(key, extra?.teamId)
    if (result.spent !== undefined && result.spent > 0) {
      const history: any[] = store.get('history', []) as any[]
      history.push({ provider, spent: result.spent || 0, timestamp: new Date().toISOString() })
      store.set('history', history.slice(-1200))
      checkBudgetAlerts(provider, p.name, result.spent)
    }
    return { success: true, ...result, lastUpdated: new Date().toISOString() }
  } catch (err: any) {
    return { success: false, error: err.message, spent: 0, remaining: null }
  }
})

ipcMain.handle('export-csv', () => {
  const history: any[] = store.get('history', []) as any[]
  return ['timestamp,provider,spent', ...history.map(h => `${h.timestamp},${h.provider},${h.spent}`)].join('\n')
})

ipcMain.handle('get-forecast', () => {
  const history: any[] = store.get('history', []) as any[]
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const daysPassed = now.getDate()
  const byProvider: Record<string, number> = {}
  history.forEach(h => {
    if (new Date(h.timestamp) >= startOfMonth) {
      byProvider[h.provider] = (byProvider[h.provider] || 0) + (h.spent || 0)
    }
  })
  const forecasts: Record<string, any> = {}
  for (const [prov, spent] of Object.entries(byProvider)) {
    const dailyAvg = spent / Math.max(1, daysPassed)
    forecasts[prov] = { spent, dailyAvg, projected: dailyAvg * daysInMonth, daysPassed, daysInMonth }
  }
  return forecasts
})

// ===== REMOTE SERVERS =====
ipcMain.handle('get-remote-servers', () => store.get('remoteServers', []))
ipcMain.handle('save-remote-servers', (_, servers) => {
  store.set('remoteServers', servers)
  return true
})

async function execSSH(server: any, command: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const conn = new Client()
    let output = ''
    conn.on('ready', () => {
      conn.exec(command, (err, stream) => {
        if (err) return reject(err)
        stream.on('close', () => {
          conn.end()
          resolve(output)
        }).on('data', (data: Buffer) => {
          output += data.toString()
        }).stderr.on('data', (data: Buffer) => {
          output += data.toString()
        })
      })
    }).on('error', reject).connect({
      host: server.host,
      port: 22,
      username: server.sshUser || 'root',
      password: server.sshPassword || undefined,
      privateKey: server.sshKey ? require('fs').readFileSync(server.sshKey) : undefined,
      readyTimeout: 8000,
    })
  })
}

ipcMain.handle('fetch-remote-status', async (_, server: any) => {
  const host = server.host.replace(/^https?:\/\//, '').split(':')[0]
  const port = server.port || 11434
  const base = `http://${host}:${port}`

  const result: any = {
    success: false,
    online: false,
    models: 0,
    running: 0,
    gpus: [],
    cpu: null,
    ram: null,
    processes: [],
    lastUpdated: new Date().toISOString(),
  }

  // 1. Ollama / HTTP status
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5000)
    const [tagsRes, psRes] = await Promise.allSettled([
      fetch(`${base}/api/tags`, { signal: controller.signal }),
      fetch(`${base}/api/ps`, { signal: controller.signal }),
    ])
    clearTimeout(timeout)

    if (tagsRes.status === 'fulfilled' && tagsRes.value.ok) {
      const data = await tagsRes.value.json()
      result.models = (data.models || []).length
      result.modelList = (data.models || []).map((m: any) => ({ name: m.name, size: m.size }))
      result.online = true
      result.success = true
    }
    if (psRes.status === 'fulfilled' && psRes.value.ok) {
      const data = await psRes.value.json()
      result.running = (data.models || []).length
      result.runningList = (data.models || []).map((m: any) => ({
        name: m.name,
        size: m.size,
        size_vram: m.size_vram,
      }))
      result.totalVramBytes = (data.models || []).reduce((sum: number, m: any) => sum + (m.size_vram || m.size || 0), 0)
      result.online = true
      result.success = true
    }
  } catch {}

  // 2. SSH metrics (if credentials provided)
  if (server.sshUser && (server.sshPassword || server.sshKey)) {
    try {
      // GPU
      try {
        const gpuOut = await execSSH(server, 'nvidia-smi --query-gpu=name,utilization.gpu,memory.used,memory.total --format=csv,noheader,nounits 2>/dev/null || echo "no-gpu"')
        if (!gpuOut.includes('no-gpu') && gpuOut.trim()) {
          result.gpus = gpuOut.trim().split('\n').map(line => {
            const [name, util, used, total] = line.split(',').map(s => s.trim())
            return { name, utilization: parseInt(util) || 0, memoryUsed: parseInt(used) || 0, memoryTotal: parseInt(total) || 0 }
          })
        }
      } catch {}

      // CPU load + RAM
      try {
        const memOut = await execSSH(server, 'free -m | awk \'NR==2{print $2","$3","$7}\'')
        const loadOut = await execSSH(server, 'uptime | awk -F\'load average:\' \'{print $2}\' | awk \'{print $1}\' | tr -d \',\'')
        if (memOut.trim()) {
          const [total, used, available] = memOut.trim().split(',').map(Number)
          result.ram = { total, used, available, percent: Math.round((used / total) * 100) }
        }
        if (loadOut.trim()) {
          result.cpu = { load1: parseFloat(loadOut.trim()) }
        }
      } catch {}

      // AI-related processes
      try {
        const psOut = await execSSH(server, "ps aux | grep -E 'ollama|vllm|python|llama.cpp|text-generation|stable-diffusion' | grep -v grep | head -10")
        if (psOut.trim()) {
          result.processes = psOut.trim().split('\n').map(line => {
            const parts = line.trim().split(/\s+/)
            return { user: parts[0], cpu: parts[2], mem: parts[3], cmd: parts.slice(10).join(' ').slice(0, 80) }
          })
        }
      } catch {}

      result.sshOk = true
    } catch (err: any) {
      result.sshError = err.message || 'SSH fehlgeschlagen'
    }
  }

  if (!result.online && !result.sshOk) {
    result.error = result.sshError || 'Server nicht erreichbar (Ollama + SSH)'
  }

  return result
})
