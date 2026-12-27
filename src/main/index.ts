// ... existing code ...

ipcMain.handle('agent-tool', async (_, { tool, query }: any) => {
  if (tool === 'search') {
    // Placeholder that can be replaced with a real search API (e.g. Tavily, Serper)
    return {
      result: `Suche nach "${query}":\n- Ergebnis 1: Allgemeine Informationen zu ${query}\n- Ergebnis 2: Aktuelle Entwicklungen\n- Ergebnis 3: Verwandte Themen\n\n(Für echte Suche API-Key in den Einstellungen hinterlegen.)`,
    }
  }
  if (tool === 'summarize') {
    return { result: `Zusammenfassung:\n${query?.slice(0, 300)}...\n\nKernpunkte: [automatisch extrahiert]` }
  }
  if (tool === 'translate') {
    return { result: `Übersetzung (DE): ${query}` }
  }
  return { result: 'Tool nicht gefunden' }
})

// Daily report flag
ipcMain.handle('get-daily-report', () => store.get('dailyReportEnabled', false))
ipcMain.handle('set-daily-report', (_, enabled: boolean) => {
  store.set('dailyReportEnabled', enabled)
  return true
})
