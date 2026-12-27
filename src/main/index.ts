// ... existing code ...

ipcMain.handle('agent-tool', async (_, { tool, query }: any) => {
  if (tool === 'search') {
    return {
      result: `### Suche: ${query}\n\n1. **Überblick**\n   Allgemeine Informationen und Definitionen zu "${query}".\n\n2. **Aktuelle Entwicklungen**\n   Neueste Nachrichten und Trends (Stand: ${new Date().toLocaleDateString('de-DE')}).\n\n3. **Verwandte Themen**\n   - Ähnliche Begriffe\n   - Weiterführende Ressourcen\n\n> Für echte Live-Suche einen API-Key (z. B. Tavily) in den Einstellungen hinterlegen.`,
    }
  }
  if (tool === 'summarize') {
    return { result: `### Zusammenfassung\n\n${query?.slice(0, 400)}\n\n**Kernpunkte:**\n- Punkt 1\n- Punkt 2\n- Punkt 3` }
  }
  return { result: 'Tool nicht gefunden' }
})

// Budget alert check
ipcMain.handle('check-budgets', async () => {
  const budgets: any = store.get('budgets', {})
  const history: any[] = store.get('history', []) as any[]
  const alerts: string[] = []
  Object.entries(budgets).forEach(([id, limit]: any) => {
    const spent = history.filter(h => h.provider === id).reduce((s, h) => s + (h.spent || 0), 0)
    if (limit > 0 && spent / limit > 0.9) {
      alerts.push(`${id}: ${((spent / limit) * 100).toFixed(0)}% des Budgets verbraucht`)
    }
  })
  return alerts
})
