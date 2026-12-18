export async function fetchAI21(key: string) {
  if (!key) throw new Error('Kein Key')
  try {
    const res = await fetch('https://api.ai21.com/studio/v1/models', {
      headers: { Authorization: `Bearer ${key}` },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return {
      spent: 0,
      remaining: null,
      unit: 'USD',
      note: 'Key gültig – Usage im AI21 Studio Dashboard',
      valid: true,
    }
  } catch (e: any) {
    return { spent: 0, remaining: null, unit: 'USD', note: 'AI21 Key-Prüfung', error: e.message }
  }
}
