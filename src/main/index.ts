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
    width: 1280,
    height: 900,
    minWidth: 960,
    minHeight: 640,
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

app.whenReady().then(() => {
  createWindow()
  createTray()
  setupAutoRefresh()
})

app.on('window-all-closed', () => {
  // keep for tray
})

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
}))
ipcMain.handle('save-settings', (_, settings) => {
  store.set('refreshMinutes', settings.refreshMinutes)
  setupAutoRefresh()
  return true
})

ipcMain.handle('fetch-usage', async (_, provider: string, key: string, extra?: any) => {
  try {
    const p = providers[provider as keyof typeof providers]
    if (!p) throw new Error('Unbekannter Anbieter')

    const result = await p.fetch(key, extra?.teamId)

    const history: any[] = store.get('history', []) as any[]
    history.push({
      provider,
      spent: result.spent || 0,
      timestamp: new Date().toISOString(),
    })
    store.set('history', history.slice(-800))

    const budgets = store.get('budgets', {}) as any
    const budget = budgets[provider]
    if (budget && result.spent && result.spent / budget > 0.8) {
      new Notification({
        title: 'AI Usage Hub',
        body: `${p.name}: ${Math.round((result.spent / budget) * 100)}% des Budgets verbraucht`,
      }).show()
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
