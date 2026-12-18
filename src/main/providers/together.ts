export async function fetchTogether(key: string) {
  if (!key) throw new Error('Kein Key')
  try {
    const res = await fetch('https://api.together.ai/v1/org/billing/usage', {
      headers: { Authorization: `Bearer ${key}` },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    let spent = 0
    if (Array.isArray(data)) {
      spent = data.reduce((s: number, item: any) => s + (item.cost || 0), 0)
    } else if (data.usage) {
      spent = data.usage
    }
    return { spent, remaining: null, unit: 'USD', raw: data }
  } catch (e: any) {
    return { spent: 0, remaining: null, unit: 'USD', note: 'Together Org-Billing (Org-Key benötigt)', error: e.message }
  }
}
