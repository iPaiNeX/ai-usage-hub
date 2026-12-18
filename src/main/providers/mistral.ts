export async function fetchMistral(key: string) {
  if (!key) throw new Error('Kein Key')
  try {
    const res = await fetch('https://api.mistral.ai/v1/admin/usage', {
      headers: { 'x-api-key': key },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    const spent = data.total_cost || data.usage?.total || 0
    return { spent, remaining: null, unit: 'USD', raw: data }
  } catch (e: any) {
    return { spent: 0, remaining: null, unit: 'USD', note: 'Mistral Admin API (Enterprise) oder manuell prüfen', error: e.message }
  }
}
