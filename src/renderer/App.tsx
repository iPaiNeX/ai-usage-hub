// Add to header or dashboard:

<button onClick={async () => {
  const res = await window.api?.generateReport?.()
  if (res?.success) alert(res.report)
}} className="px-4 py-2 glass rounded-2xl text-sm">Report</button>

// In agent chat area, add tool button:

<button onClick={async () => {
  const q = prompt('Suchbegriff')
  if (q) {
    const res = await window.api?.agentTool?.({ tool: 'search', query: q })
    if (res?.result) setAgentResponse(prev => prev + '\n\n' + res.result)
  }
}} className="px-3 py-1.5 glass rounded-xl text-sm ml-2">Suche</button>
