export async function fetchOpenRouter(key: string) {
  if (!key) throw new Error('Kein Key')
  try {
    const res = await fetch('https://openrouter.ai/api/v1/auth/key', {
      headers: { Authorization: `Bearer ${key}` },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    const spent = data.data?.usage || 0
    const remaining = data.data?.limit ? data.data.limit - spent : null
    return { spent, remaining, unit: 'USD', raw: data }
  } catch (e: any) {
    return { spent: 0, remaining: null, unit: 'USD', note: 'OpenRouter Key-Info', error: e.message }
  }
}
