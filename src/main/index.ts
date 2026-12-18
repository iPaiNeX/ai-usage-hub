import { app, BrowserWindow, ipcMain, Tray, Menu, Notification } from 'electron'
import path from 'node:path'
import Store from 'electron-store'
import { providers } from './providers'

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
  } catch {
    // tray optional if no icon
  }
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

// IPC
ipcMain.handle('get-keys', () => store.get('apiKeys', {}))
ipcMain.handle('save-keys', (_, keys) => {
  store.set('apiKeys', keys)
  return true
})
ipcMain.handle('get-budgets', () => store.get('budgets', {}))
ipcMain.handle('save-budgets', (_, budgets) => {
  store.set('budgets', budgets)
  return true
})
ipcMain.handle('get-history', () => store.get('history', []))
ipcMain.handle('get-theme', () => store.get('theme', 'system'))
ipcMain.handle('save-theme', (_, theme) => {
  store.set('theme', theme)
  return true
})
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
      history.push({
        provider,
        spent: result.spent || 0,
        timestamp: new Date().toISOString(),
      })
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
  const csv = ['timestamp,provider,spent', ...history.map(h => `${h.timestamp},${h.provider},${h.spent}`)].join('\n')
  return csv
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
    const projected = dailyAvg * daysInMonth
    forecasts[prov] = { spent, dailyAvg, projected, daysPassed, daysInMonth }
  }

  return forecasts
})
