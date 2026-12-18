export interface Env {
  TEAM_KV: KVNamespace
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Team-Token',
}

function json(data: any, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

    const url = new URL(request.url)
    const path = url.pathname
    const token = request.headers.get('X-Team-Token') || ''

    if (!token) return json({ error: 'Missing X-Team-Token' }, 401)

    const teamKey = `team:${token}`

    // GET /team → current team data
    if (path === '/team' && request.method === 'GET') {
      const data = await env.TEAM_KV.get(teamKey, 'json')
      return json(data || { members: [], name: 'Team', inviteCode: token })
    }

    // PUT /team → update whole team (push)
    if (path === '/team' && request.method === 'PUT') {
      const body = await request.json()
      await env.TEAM_KV.put(teamKey, JSON.stringify(body))
      return json({ success: true })
    }

    // POST /team/member → add member
    if (path === '/team/member' && request.method === 'POST') {
      const body = await request.json() as any
      const current = (await env.TEAM_KV.get(teamKey, 'json')) || { members: [], name: 'Team' }
      current.members = current.members || []
      current.members.push({
        id: Date.now().toString(),
        name: body.name,
        email: body.email || '',
        role: body.role || 'member',
        joined: new Date().toISOString(),
      })
      await env.TEAM_KV.put(teamKey, JSON.stringify(current))
      return json(current)
    }

    // DELETE /team/member/:id
    if (path.startsWith('/team/member/') && request.method === 'DELETE') {
      const id = path.split('/').pop()
      const current = (await env.TEAM_KV.get(teamKey, 'json')) || { members: [] }
      current.members = (current.members || []).filter((m: any) => m.id !== id && m.role !== 'owner')
      await env.TEAM_KV.put(teamKey, JSON.stringify(current))
      return json(current)
    }

    return json({ error: 'Not found' }, 404)
  },
}
