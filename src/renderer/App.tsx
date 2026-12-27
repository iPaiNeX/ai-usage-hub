// Add near the Report button:

<button onClick={async () => {
  const csv = await window.api?.exportReportCsv?.()
  if (!csv) return
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `ai-usage-report-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}} className="px-4 py-2 glass rounded-2xl text-sm">CSV</button>
