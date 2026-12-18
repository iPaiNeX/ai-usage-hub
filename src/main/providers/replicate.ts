export async function fetchReplicate(key: string) {
  if (!key) throw new Error('Kein Key')
  try {
    const res = await fetch('https://api.replicate.com/v1/account', {
      headers: { Authorization: `Bearer ${key}` },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    return {
      spent: 0,
      remaining: null,
      unit: 'USD',
      note: `Account: ${data.username || data.name || 'OK'} – Prepaid Credits im Dashboard`,
      raw: data,
      valid: true,
    }
  } catch (e: any) {
    return { spent: 0, remaining: null, unit: 'USD', note: 'Replicate Account API', error: e.message }
  }
}
