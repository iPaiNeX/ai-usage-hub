import { app, BrowserWindow, ipcMain, Tray, Menu, Notification } from 'electron'
import path from 'node:path'
import Store from 'electron-store'
import { fetchOpenAI } from './providers/openai'
import { fetchAnthropic } from './providers/anthropic'
import { fetchXAI } from './providers/xai'

const store = new Store()
let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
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
  // Simple tray (icon would be better, using empty for now)
  tray = new Tray(path.join(__dirname, '../../assets/icon.png')) // fallback if no icon
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Dashboard öffnen', click: () => mainWindow?.show() },
    { label: 'Aktualisieren', click: () => mainWindow?.webContents.send('refresh-requested') },
    { type: 'separator' },
    { label: 'Beenden', click: () => app.quit() },
  ])
  tray.setToolTip('AI Usage Hub')
  tray.setContextMenu(contextMenu)
  tray.on('click', () => mainWindow?.show())
}

app.whenReady().then(() => {
  createWindow()
  try { createTray() } catch { /* tray optional */ }
})

app.on('window-all-closed', () => {
  // keep running for tray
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

ipcMain.handle('fetch-usage', async (_, provider: string, key: string, extra?: any) => {
  try {
    let result
    if (provider === 'openai') result = await fetchOpenAI(key)
    else if (provider === 'anthropic') result = await fetchAnthropic(key)
    else if (provider === 'xai') result = await fetchXAI(key, extra?.teamId || '')
    else throw new Error('Unbekannter Anbieter')

    // Save to history
    const history: any[] = store.get('history', []) as any[]
    history.push({
      provider,
      spent: result.spent,
      timestamp: new Date().toISOString(),
    })
    // Keep last 90 days
    store.set('history', history.slice(-500))

    // Alert if high
    const budgets = store.get('budgets', {}) as any
    const budget = budgets[provider]
    if (budget && result.spent && result.spent / budget > 0.8) {
      new Notification({
        title: 'AI Usage Hub',
        body: `${provider}: ${Math.round((result.spent / budget) * 100)}% des Budgets verbraucht`,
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
