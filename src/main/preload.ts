import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  getKeys: () => ipcRenderer.invoke('get-keys'),
  saveKeys: (keys: any) => ipcRenderer.invoke('save-keys', keys),
  getBudgets: () => ipcRenderer.invoke('get-budgets'),
  saveBudgets: (b: any) => ipcRenderer.invoke('save-budgets', b),
  fetchUsage: (providerId: string, key: string) => ipcRenderer.invoke('fetch-usage', providerId, key),
  getHistory: () => ipcRenderer.invoke('get-history'),

  getAgents: () => ipcRenderer.invoke('get-agents'),
  saveAgents: (a: any) => ipcRenderer.invoke('save-agents', a),
  getAgentSessions: () => ipcRenderer.invoke('get-agent-sessions'),
  saveAgentSessions: (s: any) => ipcRenderer.invoke('save-agent-sessions', s),
  getAgentCosts: () => ipcRenderer.invoke('get-agent-costs'),
  createAgentSession: (data: any) => ipcRenderer.invoke('create-agent-session', data),
  runAgent: (data: any) => ipcRenderer.invoke('run-agent', data),
  agentTool: (data: any) => ipcRenderer.invoke('agent-tool', data),

  getRemoteServers: () => ipcRenderer.invoke('get-remote-servers'),
  saveRemoteServers: (s: any) => ipcRenderer.invoke('save-remote-servers', s),
  getRemoteHistory: () => ipcRenderer.invoke('get-remote-history'),
  fetchRemoteStatus: (server: any) => ipcRenderer.invoke('fetch-remote-status', server),

  getTeams: () => ipcRenderer.invoke('get-teams'),
  createTeam: (name: string) => ipcRenderer.invoke('create-team', name),
  addTeamMember: (data: any) => ipcRenderer.invoke('add-team-member', data),
  updateTeamMember: (data: any) => ipcRenderer.invoke('update-team-member', data),
  removeTeamMember: (data: any) => ipcRenderer.invoke('remove-team-member', data),
  getActivityLogs: () => ipcRenderer.invoke('get-activity-logs'),

  generateReport: () => ipcRenderer.invoke('generate-report'),
  exportReportCsv: () => ipcRenderer.invoke('export-report-csv'),
  checkBudgets: () => ipcRenderer.invoke('check-budgets'),

  getTheme: () => ipcRenderer.invoke('get-theme'),
  saveTheme: (t: string) => ipcRenderer.invoke('save-theme', t),
  getAccent: () => ipcRenderer.invoke('get-accent'),
  saveAccent: (c: string) => ipcRenderer.invoke('save-accent', c),
  getDailyReport: () => ipcRenderer.invoke('get-daily-report'),
  setDailyReport: (e: boolean) => ipcRenderer.invoke('set-daily-report', e),

  exportSettings: () => ipcRenderer.invoke('export-settings'),
  importSettings: (json: string) => ipcRenderer.invoke('import-settings', json),

  getSecuritySettings: () => ipcRenderer.invoke('get-security-settings'),
  setMasterPassword: (pw: string) => ipcRenderer.invoke('set-master-password', pw),
  checkMasterPassword: (pw: string) => ipcRenderer.invoke('check-master-password', pw),

  onRefresh: (cb: () => void) => ipcRenderer.on('refresh', cb),
  onLock: (cb: () => void) => ipcRenderer.on('lock', cb),
})

declare global {
  interface Window {
    api: any
  }
}
