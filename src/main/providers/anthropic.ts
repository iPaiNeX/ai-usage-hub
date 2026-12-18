// Anthropic provider adapter – works with Admin API key
export async function fetchAnthropic(key: string) {
  if (!key) throw new Error('Kein Admin-Key')

  const start = new Date()
  start.setDate(start.getDate() - 30)
  const costsUrl = `https://api.anthropic.com/v1/organizations/cost_report?starting_at=${start.toISOString()}&limit=30`

  const costsRes = await fetch(costsUrl, {
    headers: {
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
    },
  })
  if (!costsRes.ok) throw new Error(`Anthropic Costs: ${costsRes.status} ${await costsRes.text()}`)
  const costsData = await costsRes.json()

  const spent = (costsData.data || []).reduce((sum: number, bucket: any) => {
    return sum + (bucket.results || []).reduce((s: number, r: any) => s + parseFloat(r.amount || 0), 0)
  }, 0)

  // List organization members (requires Admin API key)
  let members: any[] = []
  try {
    const membersRes = await fetch('https://api.anthropic.com/v1/organizations/users?limit=100', {
      headers: {
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
    })
    if (membersRes.ok) {
      const membersData = await membersRes.json()
      members = (membersData.data || []).map((u: any) => ({
        id: u.id,
        email: u.email,
        role: u.role,
        name: u.name || u.email,
      }))
    }
  } catch {}

  return {
    spent,
    remaining: null,
    unit: 'USD',
    members,
    memberCount: members.length,
    isOrganization: true,
    raw: costsData,
  }
}
