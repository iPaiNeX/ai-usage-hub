export async function fetchStability(key: string) {
  if (!key) throw new Error('Kein Key')
  try {
    const res = await fetch('https://api.stability.ai/v1/user/balance', {
      headers: { Authorization: `Bearer ${key}` },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    const credits = data.credits || 0
    return { spent: 0, remaining: credits, unit: 'credits', raw: data, note: '1 Credit ≈ $0.01' }
  } catch (e: any) {
    return { spent: 0, remaining: null, unit: 'credits', note: 'Stability Balance API', error: e.message }
  }
}
