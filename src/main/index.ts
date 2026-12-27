// ... existing code ...

// Better cost estimation (simple model prices)
const modelPrices: Record<string, number> = {
  'gpt-4o': 0.005,
  'gpt-4o-mini': 0.00015,
  'claude-3-5-sonnet': 0.003,
  'claude-3-haiku': 0.00025,
  'gemini-1.5-pro': 0.00125,
  'default': 0.001,
}

function estimateCost(model: string, tokens: number) {
  const price = modelPrices[model] || modelPrices['default']
  return (tokens / 1000) * price
}

// Scheduled report (desktop notification)
ipcMain.handle('generate-report', async () => {
  const history: any[] = store.get('history', []) as any[]
  const agentCosts: any = store.get('agentCosts', {})
  const total = history.reduce((s, h) => s + (h.spent || 0), 0)
  const agentTotal = Object.values(agentCosts).reduce((a: any, b: any) => a + b, 0)
  const report = `AI Usage Hub Report\nGesamt: $${total.toFixed(2)}\nAgenten: $${Number(agentTotal).toFixed(4)}\nZeitpunkt: ${new Date().toLocaleString('de-DE')}`
  // In real Electron: new Notification({ title: 'AI Usage Report', body: report }).show()
  return { success: true, report }
})

// Simple agent tool example (web search placeholder)
ipcMain.handle('agent-tool', async (_, { tool, query }: any) => {
  if (tool === 'search') {
    return { result: `Suche nach "${query}" – Ergebnis würde hier erscheinen (externer Dienst).` }
  }
  return { result: 'Tool nicht gefunden' }
})
