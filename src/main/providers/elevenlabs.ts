export async function fetchElevenLabs(key: string) {
  if (!key) throw new Error('Kein Key')
  try {
    const res = await fetch('https://api.elevenlabs.io/v1/user', {
      headers: { 'xi-api-key': key },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    const remaining = data.subscription?.character_limit ? data.subscription.character_limit - (data.subscription.character_count || 0) : null
    return { spent: data.subscription?.character_count || 0, remaining, unit: 'characters', raw: data }
  } catch (e: any) {
    return { spent: 0, remaining: null, unit: 'characters', note: 'ElevenLabs User API', error: e.message }
  }
}
