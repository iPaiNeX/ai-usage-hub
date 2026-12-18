export async function fetchCohere(key: string) {
  if (!key) throw new Error('Kein Key')
  try {
    const res = await fetch('https://api.cohere.com/v1/check-api-key', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    return {
      spent: 0,
      remaining: null,
      unit: 'USD',
      note: data.valid ? 'Key gültig – Usage im Dashboard' : 'Key ungültig',
      valid: data.valid,
    }
  } catch (e: any) {
    return { spent: 0, remaining: null, unit: 'USD', note: 'Cohere Key-Prüfung', error: e.message }
  }
}
