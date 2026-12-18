export async function fetchDeepSeek(key: string) {
  if (!key) throw new Error('Kein Key')
  try {
    const res = await fetch('https://api.deepseek.com/user/balance', {
      headers: { Authorization: `Bearer ${key}` },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    const balance = parseFloat(data.balance_infos?.[0]?.total_balance || '0')
    return { spent: 0, remaining: balance, unit: data.balance_infos?.[0]?.currency || 'USD', raw: data, note: 'Aktueller Kontostand' }
  } catch (e: any) {
    return { spent: 0, remaining: null, unit: 'USD', note: 'DeepSeek Balance API', error: e.message }
  }
}
