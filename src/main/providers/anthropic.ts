// Anthropic provider adapter
export async function fetchAnthropic(key: string) {
  if (!key) throw new Error('Kein Admin-Key')
  const start = new Date()
  start.setDate(start.getDate() - 7)
  const url = `https://api.anthropic.com/v1/organizations/cost_report?starting_at=${start.toISOString()}&limit=7`
  const res = await fetch(url, {
    headers: {
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
    },
  })
  if (!res.ok) throw new Error(`Anthropic: ${res.status} ${await res.text()}`)
  const data = await res.json()
  const spent = (data.data || []).reduce((sum: number, bucket: any) => {
    return sum + (bucket.results || []).reduce((s: number, r: any) => s + parseFloat(r.amount || 0), 0)
  }, 0)
  return { spent, remaining: null, unit: 'USD', raw: data }
}
