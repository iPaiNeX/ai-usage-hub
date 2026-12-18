export async function fetchFireworks(key: string) {
  if (!key) throw new Error('Kein Key')
  try {
    const res = await fetch('https://api.fireworks.ai/inference/v1/models', {
      headers: { Authorization: `Bearer ${key}` },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return {
      spent: 0,
      remaining: null,
      unit: 'USD',
      note: 'Key gültig – Verbrauch im Fireworks-Dashboard',
      valid: true,
    }
  } catch (e: any) {
    return { spent: 0, remaining: null, unit: 'USD', note: 'Fireworks Key-Prüfung', error: e.message }
  }
}
