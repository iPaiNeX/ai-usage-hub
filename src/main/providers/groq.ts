export async function fetchGroq(key: string) {
  if (!key) throw new Error('Kein Key')
  try {
    const res = await fetch('https://api.groq.com/openai/v1/models', {
      headers: { Authorization: `Bearer ${key}` },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return {
      spent: 0,
      remaining: null,
      unit: 'USD',
      note: 'Key gültig – Verbrauch nur im Groq-Dashboard verfügbar',
      valid: true,
    }
  } catch (e: any) {
    return { spent: 0, remaining: null, unit: 'USD', note: 'Groq Key-Prüfung fehlgeschlagen', error: e.message }
  }
}
