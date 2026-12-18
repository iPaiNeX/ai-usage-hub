// OpenAI provider adapter – works with Organization / Admin keys
export async function fetchOpenAI(key: string) {
  if (!key) throw new Error('Kein Admin- oder Organisation-Key')

  const start = new Date()
  start.setDate(start.getDate() - 30)
  const costsUrl = `https://api.openai.com/v1/organization/costs?start_time=${Math.floor(start.getTime() / 1000)}`

  const costsRes = await fetch(costsUrl, {
    headers: { Authorization: `Bearer ${key}` },
  })
  if (!costsRes.ok) throw new Error(`OpenAI Costs: ${costsRes.status} ${await costsRes.text()}`)
  const costsData = await costsRes.json()

  const spent = (costsData.data || []).reduce((sum: number, bucket: any) => {
    return sum + (bucket.results || []).reduce((s: number, r: any) => s + (r.amount?.value || 0), 0)
  }, 0)

  // Optional: try to list organization members (requires admin key)
  let members: any[] = []
  try {
    const membersRes = await fetch('https://api.openai.com/v1/organization/users?limit=100', {
      headers: { Authorization: `Bearer ${key}` },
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
