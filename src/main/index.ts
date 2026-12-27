// ... existing code ...

ipcMain.handle('export-report-csv', async () => {
  const history: any[] = store.get('history', []) as any[]
  const agentCosts: any = store.get('agentCosts', {})
  let csv = 'Typ,Name,Wert,Datum\n'
  history.slice(-50).forEach(h => {
    csv += `Verbrauch,${h.provider},${h.spent || 0},${h.timestamp}\n`
  })
  Object.entries(agentCosts).forEach(([id, cost]) => {
    csv += `Agent,${id},${cost},\n`
  })
  return csv
})

ipcMain.handle('agent-tool', async (_, { tool, query }: any) => {
  if (tool === 'search') {
    return { result: `Suche nach "${query}" – Ergebnis würde hier erscheinen (externer Dienst).` }
  }
  if (tool === 'summarize') {
    return { result: `Zusammenfassung von: ${query?.slice(0, 200)}...` }
  }
  if (tool === 'translate') {
    return { result: `Übersetzung von "${query}" – Platzhalter.` }
  }
  return { result: 'Tool nicht gefunden' }
})
