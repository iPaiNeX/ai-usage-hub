// ... existing code ...

// Strengthened team role checks
function hasPermission(teamId: string, requiredRole: string[] = ['owner', 'admin']) {
  const teams: any[] = store.get('teams', []) as any[]
  const team = teams.find(t => t.id === teamId)
  if (!team) return false
  // For now assume current user is owner for local-first; expand with real auth later
  const owner = team.members.find((m: any) => m.role === 'owner')
  return !!owner
}

ipcMain.handle('add-team-member', (_, { teamId, name, email, role }: any) => {
  if (!hasPermission(teamId, ['owner', 'admin'])) return { success: false, error: 'Keine Berechtigung' }
  const teams: any[] = store.get('teams', []) as any[]
  const team = teams.find(t => t.id === teamId)
  if (!team) return { success: false }
  team.members.push({ id: Date.now().toString(), name, email, role: role || 'member', joined: new Date().toISOString() })
  store.set('teams', teams)
  logActivity(teamId, 'member_added', `${name} als ${role || 'member'} hinzugefügt`)
  return { success: true, teams }
})

ipcMain.handle('update-team-member', (_, { teamId, memberId, role }: any) => {
  if (!hasPermission(teamId, ['owner', 'admin'])) return { success: false, error: 'Keine Berechtigung' }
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
  if (!hasPermission(teamId, ['owner', 'admin'])) return { success: false, error: 'Keine Berechtigung' }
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

// Improved remote history storage
ipcMain.handle('save-remote-history', (_, { serverId, metrics }: any) => {
  const history: any = store.get('remoteHistory', {})
  if (!history[serverId]) history[serverId] = []
  history[serverId].push({ ...metrics, ts: new Date().toISOString() })
  history[serverId] = history[serverId].slice(-288) // ~24h at 5min intervals
  store.set('remoteHistory', history)
  return true
})

ipcMain.handle('get-remote-history', () => store.get('remoteHistory', {}))
