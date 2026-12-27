// ... existing code ...

ipcMain.handle('import-settings', async (_, json: string) => {
  try {
    const data = JSON.parse(json)
    if (data.apiKeys) store.set('apiKeys', data.apiKeys)
    if (data.agents) store.set('agents', data.agents)
    if (data.agentSessions) store.set('agentSessions', data.agentSessions)
    if (data.teams) store.set('teams', data.teams)
    if (data.budgets) store.set('budgets', data.budgets)
    if (data.remoteServers) store.set('remoteServers', data.remoteServers)
    return { success: true }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
})

// Agent session helpers
ipcMain.handle('create-agent-session', (_, { agentId, name }: any) => {
  const sessions: any = store.get('agentSessions', {})
  if (!sessions[agentId]) sessions[agentId] = {}
  const sid = Date.now().toString()
  sessions[agentId][sid] = { name: name || 'Neue Session', messages: [], created: new Date().toISOString() }
  store.set('agentSessions', sessions)
  return sessions
})

ipcMain.handle('rename-agent-session', (_, { agentId, sessionId, name }: any) => {
  const sessions: any = store.get('agentSessions', {})
  if (sessions[agentId]?.[sessionId]) {
    sessions[agentId][sessionId].name = name
    store.set('agentSessions', sessions)
  }
  return sessions
})

ipcMain.handle('delete-agent-session', (_, { agentId, sessionId }: any) => {
  const sessions: any = store.get('agentSessions', {})
  if (sessions[agentId]) delete sessions[agentId][sessionId]
  store.set('agentSessions', sessions)
  return sessions
})

// Accent color
ipcMain.handle('get-accent', () => store.get('accentColor', '#6366f1'))
ipcMain.handle('save-accent', (_, color: string) => { store.set('accentColor', color); return true })
