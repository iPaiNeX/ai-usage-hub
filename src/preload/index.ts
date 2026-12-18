import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  getKeys: () => ipcRenderer.invoke('get-keys'),
  saveKeys: (keys: any) => ipcRenderer.invoke('save-keys', keys),
  fetchUsage: (provider: string, key: string) => ipcRenderer.invoke('fetch-usage', provider, key),
})
