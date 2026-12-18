import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  getKeys: () => ipcRenderer.invoke('get-keys'),
  saveKeys: (keys: any) => ipcRenderer.invoke('save-keys', keys),
  getBudgets: () => ipcRenderer.invoke('get-budgets'),
  saveBudgets: (b: any) => ipcRenderer.invoke('save-budgets', b),
  getHistory: () => ipcRenderer.invoke('get-history'),
  getTheme: () => ipcRenderer.invoke('get-theme'),
  saveTheme: (t: string) => ipcRenderer.invoke('save-theme', t),
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (s: any) => ipcRenderer.invoke('save-settings', s),
  fetchUsage: (provider: string, key: string, extra?: any) => ipcRenderer.invoke('fetch-usage', provider, key, extra),
  exportCSV: () => ipcRenderer.invoke('export-csv'),
  getForecast: () => ipcRenderer.invoke('get-forecast'),
  onRefresh: (cb: () => void) => ipcRenderer.on('refresh-requested', cb),

  // Remote servers
  getRemoteServers: () => ipcRenderer.invoke('get-remote-servers'),
  saveRemoteServers: (servers: any[]) => ipcRenderer.invoke('save-remote-servers', servers),
  fetchRemoteStatus: (server: any) => ipcRenderer.invoke('fetch-remote-status', server),
})
