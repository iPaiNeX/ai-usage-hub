export async function fetchPerplexity(key: string) {
  if (!key) throw new Error('Kein Key')
  try {
    const res = await fetch('https://api.perplexity.ai/models', {
      headers: { Authorization: `Bearer ${key}` },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return {
      spent: 0,
      remaining: null,
      unit: 'credits',
      note: 'Key gültig – Credits nur im Perplexity-Dashboard sichtbar',
      valid: true,
    }
  } catch (e: any) {
    return { spent: 0, remaining: null, unit: 'credits', note: 'Perplexity Key-Prüfung fehlgeschlagen', error: e.message }
  }
}
