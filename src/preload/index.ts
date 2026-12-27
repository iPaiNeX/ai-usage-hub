import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  getKeys: () => ipcRenderer.invoke('get-keys'),
  saveKeys: (keys: any) => ipcRenderer.invoke('save-keys', keys),
  getOrgKeys: () => ipcRenderer.invoke('get-org-keys'),
  saveOrgKeys: (keys: any) => ipcRenderer.invoke('save-org-keys', keys),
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

  getRemoteServers: () => ipcRenderer.invoke('get-remote-servers'),
  saveRemoteServers: (servers: any[]) => ipcRenderer.invoke('save-remote-servers', servers),
  fetchRemoteStatus: (server: any) => ipcRenderer.invoke('fetch-remote-status', server),
  getRemoteHistory: () => ipcRenderer.invoke('get-remote-history'),
  remoteQuickAction: (data: any) => ipcRenderer.invoke('remote-quick-action', data),

  checkMasterPassword: (pw: string) => ipcRenderer.invoke('check-master-password', pw),
  setMasterPassword: (pw: string) => ipcRenderer.invoke('set-master-password', pw),
  getSecuritySettings: () => ipcRenderer.invoke('get-security-settings'),
  saveSecuritySettings: (s: any) => ipcRenderer.invoke('save-security-settings', s),
  onLock: (cb: () => void) => ipcRenderer.on('lock-app', cb),

  getNetworkStatus: () => ipcRenderer.invoke('get-network-status'),

  exportSettings: () => ipcRenderer.invoke('export-settings'),
  importSettings: (json: string) => ipcRenderer.invoke('import-settings', json),

  getTeams: () => ipcRenderer.invoke('get-teams'),
  createTeam: (name: string) => ipcRenderer.invoke('create-team', name),
  addTeamMember: (data: any) => ipcRenderer.invoke('add-team-member', data),
  updateTeamMember: (data: any) => ipcRenderer.invoke('update-team-member', data),
  removeTeamMember: (data: any) => ipcRenderer.invoke('remove-team-member', data),
  getActivityLogs: () => ipcRenderer.invoke('get-activity-logs'),

  getSyncSettings: () => ipcRenderer.invoke('get-sync-settings'),
  saveSyncSettings: (s: any) => ipcRenderer.invoke('save-sync-settings', s),
  syncPull: () => ipcRenderer.invoke('sync-pull'),
  syncPush: () => ipcRenderer.invoke('sync-push'),

  getProjects: () => ipcRenderer.invoke('get-projects'),
  saveProjects: (p: any[]) => ipcRenderer.invoke('save-projects', p),
  getAllocations: () => ipcRenderer.invoke('get-allocations'),
  saveAllocations: (a: any[]) => ipcRenderer.invoke('save-allocations', a),

  // Agents
  getAgents: () => ipcRenderer.invoke('get-agents'),
  saveAgents: (agents: any[]) => ipcRenderer.invoke('save-agents', agents),
  getAgentSessions: () => ipcRenderer.invoke('get-agent-sessions'),
  saveAgentSessions: (s: any) => ipcRenderer.invoke('save-agent-sessions', s),
  runAgent: (data: any) => ipcRenderer.invoke('run-agent', data),
  getAgentCosts: () => ipcRenderer.invoke('get-agent-costs'),
})
