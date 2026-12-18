import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'node:path'
import Store from 'electron-store'

const store = new Store()

let mainWindow: BrowserWindow | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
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
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// IPC handlers for keys and data
ipcMain.handle('get-keys', () => store.get('apiKeys', {}))
ipcMain.handle('save-keys', (_, keys) => {
  store.set('apiKeys', keys)
  return true
})

ipcMain.handle('fetch-usage', async (_, provider: string, key: string) => {
  // Placeholder – real implementations would call provider admin APIs
  // OpenAI: https://api.openai.com/v1/organization/usage
  // Anthropic: Admin API
  // xAI: Management API
  return {
    provider,
    spent: Math.random() * 50,
    remaining: 100 - Math.random() * 30,
    unit: 'USD',
    lastUpdated: new Date().toISOString(),
  }
})
