// Add near other buttons:

<button onClick={async () => {
  const alerts = await window.api?.checkBudgets?.() || []
  if (alerts.length) alert('Budget-Warnungen:\n' + alerts.join('\n'))
  else alert('Alle Budgets im grünen Bereich.')
}} className="px-4 py-2 glass rounded-2xl text-sm">Budgets</button>
