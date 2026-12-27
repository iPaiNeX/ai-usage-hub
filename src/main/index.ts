/* Previous content up to remote section remains, then replace Teams section */

// Teams with roles + activity log
function logActivity(teamId: string, action: string, detail: string) {
  const logs: any = store.get('activityLogs', {})
  if (!logs[teamId]) logs[teamId] = []
  logs[teamId].push({ action, detail, ts: new Date().toISOString() })
  logs[teamId] = logs[teamId].slice(-100)
  store.set('activityLogs', logs)
}

ipcMain.handle('get-teams', () => store.get('teams', []))
ipcMain.handle('create-team', (_, name: string) => {
  const teams: any[] = store.get('teams', []) as any[]
  const id = Date.now().toString()
  const inviteCode = crypto.randomBytes(6).toString('hex').toUpperCase()
  teams.push({ id, name, created: new Date().toISOString(), inviteCode, members: [{ id: 'owner', name: 'Du (Owner)', email: '', role: 'owner', joined: new Date().toISOString() }] })
  store.set('teams', teams)
  logActivity(id, 'team_created', `Team "${name}" erstellt`)
  return teams
})

ipcMain.handle('add-team-member', (_, { teamId, name, email, role }: any) => {
  const teams: any[] = store.get('teams', []) as any[]
  const team = teams.find(t => t.id === teamId)
  if (!team) return { success: false }
  const owner = team.members.find((m: any) => m.role === 'owner')
  if (!owner) return { success: false, error: 'Keine Berechtigung' }
  team.members.push({ id: Date.now().toString(), name, email, role: role || 'member', joined: new Date().toISOString() })
  store.set('teams', teams)
  logActivity(teamId, 'member_added', `${name} als ${role || 'member'} hinzugefügt`)
  return { success: true, teams }
})

ipcMain.handle('update-team-member', (_, { teamId, memberId, role }: any) => {
  const teams: any[] = store.get('teams', []) as any[]
  const team = teams.find(t => t.id === teamId)
  if (!team) return { success: false }
  const member = team.members.find((m: any) => m.id === memberId)
  if (member && member.role !== 'owner') {
    member.role = role
    store.set('teams', teams)
    logActivity(teamId, 'role_changed', `Rolle von ${member.name} auf ${role} geändert`)
  }
  return { success: true, teams }
})

ipcMain.handle('remove-team-member', (_, { teamId, memberId }: any) => {
  const teams: any[] = store.get('teams', []) as any[]
  const team = teams.find(t => t.id === teamId)
  if (!team) return { success: false }
  const member = team.members.find((m: any) => m.id === memberId)
  if (member && member.role !== 'owner') {
    team.members = team.members.filter((m: any) => m.id !== memberId)
    store.set('teams', teams)
    logActivity(teamId, 'member_removed', `${member.name} entfernt`)
  }
  return { success: true, teams }
})

ipcMain.handle('get-activity-logs', () => store.get('activityLogs', {}))

// Rest of the file (sync, export) remains unchanged
ipcMain.handle('get-sync-settings', () => store.get('syncSettings', { url: '', token: '' }))
ipcMain.handle('save-sync-settings', (_, s) => { store.set('syncSettings', s); return true })

ipcMain.handle('export-settings', async () => {
  const data = { apiKeys: store.get('apiKeys', {}), agents: store.get('agents', []), teams: store.get('teams', []), agentSessions: store.get('agentSessions', {}) }
  return JSON.stringify(data, null, 2)
})

ipcMain.handle('import-settings', async (_, json: string) => {
  try {
    const data = JSON.parse(json)
    if (data.apiKeys) store.set('apiKeys', data.apiKeys)
    if (data.agents) store.set('agents', data.agents)
    if (data.agentSessions) store.set('agentSessions', data.agentSessions)
    return { success: true }
  } catch { return { success: false } }
})
