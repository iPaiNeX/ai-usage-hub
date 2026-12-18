// OpenAI provider adapter
export async function fetchOpenAI(key: string) {
  if (!key) throw new Error('Kein Admin-Key')
  const start = new Date()
  start.setDate(start.getDate() - 7)
  const url = `https://api.openai.com/v1/organization/costs?start_time=${Math.floor(start.getTime() / 1000)}`
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${key}` },
  })
  if (!res.ok) throw new Error(`OpenAI: ${res.status} ${await res.text()}`)
  const data = await res.json()
  // Sum recent costs
  const spent = (data.data || []).reduce((sum: number, bucket: any) => {
    return sum + (bucket.results || []).reduce((s: number, r: any) => s + (r.amount?.value || 0), 0)
  }, 0)
  return { spent, remaining: null, unit: 'USD', raw: data }
}
