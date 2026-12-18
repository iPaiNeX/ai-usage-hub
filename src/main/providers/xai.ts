// xAI provider adapter (needs teamId)
export async function fetchXAI(key: string, teamId: string) {
  if (!key || !teamId) throw new Error('Management-Key und Team-ID benötigt')
  const start = new Date()
  start.setDate(start.getDate() - 7)
  const body = {
    analyticsRequest: {
      timeRange: {
        startTime: start.toISOString().replace('T', ' ').slice(0, 19),
        endTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
        timezone: 'Etc/GMT',
      },
      timeUnit: 'TIME_UNIT_DAY',
      values: [{ name: 'usd', aggregation: 'AGGREGATION_SUM' }],
    },
  }
  const res = await fetch(`https://management-api.x.ai/v1/billing/teams/${teamId}/usage`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`xAI: ${res.status} ${await res.text()}`)
  const data = await res.json()
  // Sum series
  let spent = 0
  for (const series of data.timeSeries || []) {
    for (const point of series.dataPoints || []) {
      spent += point.value || 0
    }
  }
  return { spent, remaining: null, unit: 'USD', raw: data }
}
