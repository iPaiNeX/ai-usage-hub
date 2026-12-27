import { useState, useEffect, useMemo } from 'react'
import { Settings, RefreshCw, Activity, Moon, Sun, Plus, Trash2, Lock, Bot, MessageSquare, Send, Edit3, Copy, X, Server, Play, Square } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const allProviders = [
  { id: 'openai', name: 'OpenAI', color: '#10b981' },
  { id: 'anthropic', name: 'Anthropic / Claude', color: '#f97316' },
  { id: 'xai', name: 'xAI / Grok', color: '#3b82f6' },
  { id: 'gemini', name: 'Google Gemini', color: '#4285f4' },
  { id: 'mistral', name: 'Mistral AI', color: '#ff7000' },
  { id: 'openrouter', name: 'OpenRouter', color: '#8b5cf6' },
  { id: 'groq', name: 'Groq', color: '#f55036' },
  { id: 'together', name: 'Together AI', color: '#06b6d4' },
  { id: 'ollama', name: 'Ollama (lokal)', color: '#22c55e' },
]

const agentTemplates = [
  { name: 'Researcher', systemPrompt: 'Du bist ein gründlicher Recherche-Assistent. Antworte präzise, mit Quellenangaben wo möglich und strukturiere die Antwort klar.' },
  { name: 'Coder', systemPrompt: 'Du bist ein erfahrener Software-Entwickler. Schreibe sauberen, kommentierten Code und erkläre deine Entscheidungen.' },
  { name: 'Analyst', systemPrompt: 'Du bist ein Daten- und Business-Analyst. Analysiere Informationen kritisch und gib klare Handlungsempfehlungen.' },
  { name: 'Writer', systemPrompt: 'Du bist ein kreativer Schreibassistent. Schreibe klar, überzeugend und passend zum gewünschten Stil.' },
]

export default function App() {
  const [tab, setTab] = useState<'dashboard' | 'remote' | 'security' | 'team' | 'agents'>('dashboard')
  const [locked, setLocked] = useState(false)
  const [password, setPassword] = useState('')
  const [keys, setKeys] = useState<Record<string, string>>({})
  const [budgets, setBudgets] = useState<Record<string, number>>({})
  const [usage, setUsage] = useState<any[]>([])
  const [history, setHistory] = useState<any[]>([])
  const [forecasts, setForecasts] = useState<Record<string, any>>({})
  const [showSettings, setShowSettings] = useState(false)
  const [loading, setLoading] = useState(false)
  const [dark, setDark] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [security, setSecurity] = useState<any>({})

  const [agents, setAgents] = useState<any[]>([])
  const [selectedAgent, setSelectedAgent] = useState<any>(null)
  const [editingAgent, setEditingAgent] = useState<any>(null)
  const [newAgent, setNewAgent] = useState({ name: '', systemPrompt: '', provider: 'openai', model: 'gpt-4o-mini', tags: '' })
  const [agentPrompt, setAgentPrompt] = useState('')
  const [agentResponse, setAgentResponse] = useState('')
  const [agentLoading, setAgentLoading] = useState(false)
  const [sessions, setSessions] = useState<any>({})
  const [currentSession, setCurrentSession] = useState('default')
  const [agentCosts, setAgentCosts] = useState<any>({})
  const [filterTag, setFilterTag] = useState('')

  // Remote
  const [servers, setServers] = useState<any[]>([])
  const [serverStatus, setServerStatus] = useState<Record<string, any>>({})
  const [remoteHistory, setRemoteHistory] = useState<any>({})
  const [newServer, setNewServer] = useState({ name: '', type: 'ollama', url: 'http://localhost:11434', host: '', user: '', password: '' })

  useEffect(() => {
    const init = async () => {
      const sec = await window.api?.getSecuritySettings()
      setSecurity(sec || {})
      if (sec?.hasMasterPassword) setLocked(true)

      const k = await window.api?.getKeys() || {}
      setKeys(k)
      const b = await window.api?.getBudgets() || {}
      setBudgets(b)
      const h = await window.api?.getHistory() || []
      setHistory(h)
      const theme = await window.api?.getTheme()
      setDark(theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches))

      const a = await window.api?.getAgents() || []
      setAgents(a)
      const s = await window.api?.getAgentSessions() || {}
      setSessions(s)
      const c = await window.api?.getAgentCosts?.() || {}
      setAgentCosts(c)

      const remote = await window.api?.getRemoteServers() || []
      setServers(remote)
      const rh = await window.api?.getRemoteHistory?.() || {}
      setRemoteHistory(rh)

      if (!sec?.hasMasterPassword) refreshAll(k)
    }
    init()
    window.api?.onRefresh(() => { if (!locked) refreshAll() })
    window.api?.onLock(() => setLocked(true))
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    if (!locked) window.api?.saveTheme(dark ? 'dark' : 'light')
  }, [dark])

  const unlock = async () => {
    const res = await window.api?.checkMasterPassword(password)
    if (res?.success) {
      setLocked(false)
      setPassword('')
      const k = await window.api?.getKeys() || {}
      setKeys(k)
      refreshAll(k)
    } else alert('Falsches Passwort')
  }

  const refreshAll = async (currentKeys = keys) => {
    if (locked) return
    setLoading(true)
    setErrors({})
    const results = await Promise.all(
      allProviders.map(async (p) => {
        const key = currentKeys[p.id] || ''
        const data = await window.api?.fetchUsage(p.id, key)
        if (data?.error) setErrors(prev => ({ ...prev, [p.id]: data.error }))
        return { ...p, ...data }
      })
    )
    setUsage(results)
    const h = await window.api?.getHistory() || []
    setHistory(h)
    const f = await window.api?.getForecast() || {}
    setForecasts(f)
    const c = await window.api?.getAgentCosts?.() || {}
    setAgentCosts(c)
    setLoading(false)
  }

  const refreshRemote = async () => {
    const status: any = {}
    for (const srv of servers) {
      status[srv.id || srv.host || srv.url] = await window.api?.fetchRemoteStatus(srv)
    }
    setServerStatus(status)
    const rh = await window.api?.getRemoteHistory?.() || {}
    setRemoteHistory(rh)
  }

  const addServer = async () => {
    if (!newServer.name.trim()) return
    const server = { ...newServer, id: Date.now().toString() }
    const updated = [...servers, server]
    setServers(updated)
    await window.api?.saveRemoteServers(updated)
    setNewServer({ name: '', type: 'ollama', url: 'http://localhost:11434', host: '', user: '', password: '' })
  }

  const removeServer = async (id: string) => {
    const updated = servers.filter(s => s.id !== id)
    setServers(updated)
    await window.api?.saveRemoteServers(updated)
  }

  const quickAction = async (server: any, action: string, model?: string) => {
    await window.api?.remoteQuickAction({ server, action, model })
    setTimeout(refreshRemote, 800)
  }

  const chartData = useMemo(() => {
    const byDay: any = {}
    history.forEach(h => {
      const day = new Date(h.timestamp).toLocaleDateString('de-DE', { month: 'short', day: 'numeric' })
      if (!byDay[day]) byDay[day] = { day }
      byDay[day][h.provider] = (byDay[day][h.provider] || 0) + (h.spent || 0)
    })
    return Object.values(byDay).slice(-14)
  }, [history])

  const saveAgent = async () => {
    if (!newAgent.name.trim()) return
    const agent = { ...newAgent, id: Date.now().toString(), tags: newAgent.tags.split(',').map(t => t.trim()).filter(Boolean) }
    const updated = [...agents, agent]
    setAgents(updated)
    await window.api?.saveAgents(updated)
    setNewAgent({ name: '', systemPrompt: '', provider: 'openai', model: 'gpt-4o-mini', tags: '' })
    setSelectedAgent(agent)
  }

  const updateAgent = async () => {
    if (!editingAgent) return
    const tags = typeof editingAgent.tags === 'string' ? editingAgent.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : editingAgent.tags
    const updatedAgent = { ...editingAgent, tags }
    const updated = agents.map(a => a.id === updatedAgent.id ? updatedAgent : a)
    setAgents(updated)
    await window.api?.saveAgents(updated)
    if (selectedAgent?.id === updatedAgent.id) setSelectedAgent(updatedAgent)
    setEditingAgent(null)
  }

  const duplicateAgent = async (agent: any) => {
    const copy = { ...agent, id: Date.now().toString(), name: agent.name + ' (Kopie)' }
    const updated = [...agents, copy]
    setAgents(updated)
    await window.api?.saveAgents(updated)
  }

  const clearSession = async (agentId: string, sid: string) => {
    const updated = { ...sessions }
    if (updated[agentId]) delete updated[agentId][sid]
    setSessions(updated)
    await window.api?.saveAgentSessions(updated)
  }

  const useTemplate = (tpl: any) => {
    setNewAgent({ ...newAgent, name: tpl.name, systemPrompt: tpl.systemPrompt })
  }

  const runAgent = async () => {
    if (!selectedAgent || !agentPrompt.trim()) return
    setAgentLoading(true)
    setAgentResponse('')
    const res = await window.api?.runAgent({
      agentId: selectedAgent.id,
      prompt: agentPrompt,
      provider: selectedAgent.provider,
      model: selectedAgent.model,
      sessionId: currentSession,
    })
    setAgentLoading(false)
    if (res?.success) {
      setAgentResponse(res.response)
      const updatedSessions = await window.api?.getAgentSessions() || {}
      setSessions(updatedSessions)
      const c = await window.api?.getAgentCosts?.() || {}
      setAgentCosts(c)
    } else {
      setAgentResponse('Fehler: ' + (res?.error || 'Unbekannt'))
    }
    setAgentPrompt('')
  }

  const deleteAgent = async (id: string) => {
    const updated = agents.filter(a => a.id !== id)
    setAgents(updated)
    await window.api?.saveAgents(updated)
    if (selectedAgent?.id === id) setSelectedAgent(null)
    if (editingAgent?.id === id) setEditingAgent(null)
  }

  const totalSpent = useMemo(() => usage.reduce((s, u) => s + (u.spent || 0), 0), [usage])
  const filteredAgents = agents.filter(a => !filterTag || (a.tags || []).some((t: string) => t.toLowerCase().includes(filterTag.toLowerCase())))

  if (locked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-950 text-white">
        <div className="glass p-10 rounded-3xl text-center max-w-md w-full">
          <Lock className="w-12 h-12 mx-auto mb-4 text-indigo-400" />
          <h1 className="text-2xl font-bold mb-2">AI Usage Hub gesperrt</h1>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && unlock()} className="w-full px-4 py-3 bg-slate-800 rounded-2xl mb-4 outline-none" placeholder="Passwort" autoFocus />
          <button onClick={unlock} className="w-full py-3 bg-indigo-500 rounded-2xl">Entsperren</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-slate-50 via-white to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-slate-100">
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-2xl bg-indigo-500/10"><Activity className="w-8 h-8 text-indigo-500" /></div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">AI Usage Hub</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setDark(!dark)} className="p-2.5 glass rounded-2xl">{dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}</button>
          <button onClick={() => refreshAll()} className="flex items-center gap-2 px-4 py-2.5 glass rounded-2xl"><RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Aktualisieren</button>
          <button onClick={() => setShowSettings(!showSettings)} className="p-2.5 glass rounded-2xl"><Settings className="w-5 h-5" /></button>
        </div>
      </header>

      <div className="flex gap-2 mb-8 flex-wrap">
        <button onClick={() => setTab('dashboard')} className={`px-5 py-2.5 rounded-2xl font-medium ${tab === 'dashboard' ? 'bg-indigo-500 text-white' : 'glass'}`}>Dashboard</button>
        <button onClick={() => setTab('agents')} className={`px-5 py-2.5 rounded-2xl font-medium flex items-center gap-2 ${tab === 'agents' ? 'bg-indigo-500 text-white' : 'glass'}`}><Bot className="w-4 h-4" /> Agenten</button>
        <button onClick={() => { setTab('remote'); refreshRemote() }} className={`px-5 py-2.5 rounded-2xl font-medium ${tab === 'remote' ? 'bg-indigo-500 text-white' : 'glass'}`}>Remote</button>
        <button onClick={() => setTab('team')} className={`px-5 py-2.5 rounded-2xl font-medium ${tab === 'team' ? 'bg-indigo-500 text-white' : 'glass'}`}>Team</button>
        <button onClick={() => setTab('security')} className={`px-5 py-2.5 rounded-2xl font-medium ${tab === 'security' ? 'bg-indigo-500 text-white' : 'glass'}`}>Sicherheit</button>
      </div>

      {tab === 'dashboard' && (
        <div>
          <div className="grid gap-4 md:grid-cols-3 mb-8">
            <div className="glass rounded-2xl p-6 text-center">
              <p className="text-sm text-slate-500 mb-1">Gesamt verbraucht</p>
              <p className="text-3xl font-bold text-indigo-500">${totalSpent.toFixed(2)}</p>
            </div>
            <div className="glass rounded-2xl p-6 text-center">
              <p className="text-sm text-slate-500 mb-1">Agenten-Kosten</p>
              <p className="text-3xl font-bold text-emerald-500">${Object.values(agentCosts).reduce((a: any, b: any) => a + b, 0).toFixed(4)}</p>
            </div>
            <div className="glass rounded-2xl p-6 text-center">
              <p className="text-sm text-slate-500 mb-1">Aktive Anbieter</p>
              <p className="text-3xl font-bold text-purple-500">{usage.filter(u => u.spent > 0).length}</p>
            </div>
          </div>

          {chartData.length > 0 && (
            <div className="glass rounded-3xl p-6 mb-8">
              <h2 className="text-lg font-semibold mb-4">Verbrauch der letzten Tage</h2>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 12 }} />
                  {allProviders.slice(0, 5).map(p => (
                    <Line key={p.id} type="monotone" dataKey={p.id} stroke={p.color} strokeWidth={2} dot={false} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {showSettings && (
            <div className="mb-8 p-6 glass rounded-3xl">
              <h2 className="text-xl font-semibold mb-4">Einstellungen & Budgets</h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {allProviders.map(p => (
                  <div key={p.id} className="space-y-2">
                    <h3 className="font-medium text-sm">{p.name}</h3>
                    <input type="password" value={keys[p.id] || ''} onChange={e => { const n = { ...keys, [p.id]: e.target.value }; setKeys(n); window.api?.saveKeys(n) }} placeholder="API Key" className="w-full px-3 py-2 text-sm bg-white/50 dark:bg-slate-800/50 rounded-xl" />
                    <input type="number" value={budgets[p.id] || ''} onChange={e => { const n = { ...budgets, [p.id]: parseFloat(e.target.value) || 0 }; setBudgets(n); window.api?.saveBudgets(n) }} placeholder="Monatsbudget ($)" className="w-full px-3 py-2 text-sm bg-white/50 dark:bg-slate-800/50 rounded-xl" />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {usage.map(u => {
              const budget = budgets[u.id] || 0
              const pct = budget > 0 ? Math.min((u.spent / budget) * 100, 100) : 0
              return (
                <div key={u.id} className="glass rounded-3xl p-5">
                  <h3 className="font-semibold text-sm mb-2">{u.name}</h3>
                  <p className="text-2xl font-bold">${u.spent?.toFixed(2) || '0.00'}</p>
                  {budget > 0 && (
                    <div className="mt-3">
                      <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className={`h-full ${pct > 90 ? 'bg-red-500' : pct > 70 ? 'bg-orange-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{pct.toFixed(0)}% von ${budget}</p>
                    </div>
                  )}
                  {errors[u.id] && <p className="text-xs text-red-500 mt-1">{errors[u.id]}</p>}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'remote' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold flex items-center gap-2"><Server className="w-6 h-6" /> Remote AI-Server</h2>
            <button onClick={refreshRemote} className="px-4 py-2 glass rounded-2xl flex items-center gap-2"><RefreshCw className="w-4 h-4" /> Status aktualisieren</button>
          </div>

          <div className="glass rounded-3xl p-6 mb-6">
            <h3 className="font-medium mb-3">Server hinzufügen</h3>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <input value={newServer.name} onChange={e => setNewServer({ ...newServer, name: e.target.value })} placeholder="Name" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
              <select value={newServer.type} onChange={e => setNewServer({ ...newServer, type: e.target.value })} className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl">
                <option value="ollama">Ollama</option>
                <option value="ssh">SSH (nvidia-smi)</option>
              </select>
              {newServer.type === 'ollama' ? (
                <input value={newServer.url} onChange={e => setNewServer({ ...newServer, url: e.target.value })} placeholder="URL" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
              ) : (
                <>
                  <input value={newServer.host} onChange={e => setNewServer({ ...newServer, host: e.target.value })} placeholder="Host" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                  <input value={newServer.user} onChange={e => setNewServer({ ...newServer, user: e.target.value })} placeholder="User" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                  <input type="password" value={newServer.password} onChange={e => setNewServer({ ...newServer, password: e.target.value })} placeholder="Passwort" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                </>
              )}
              <button onClick={addServer} className="px-5 py-2.5 bg-indigo-500 text-white rounded-2xl flex items-center justify-center gap-2"><Plus className="w-4 h-4" /> Hinzufügen</button>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {servers.map(srv => {
              const id = srv.id || srv.host || srv.url
              const status = serverStatus[id] || {}
              const hist = remoteHistory[id] || []
              return (
                <div key={id} className="glass rounded-3xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold">{srv.name}</h3>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${status.online ? 'bg-emerald-500' : 'bg-red-500'}`} />
                      <button onClick={() => removeServer(srv.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mb-3">{srv.type} · {srv.url || srv.host}</p>

                  {status.gpus?.length > 0 && (
                    <div className="mb-3 space-y-1">
                      {status.gpus.map((g: any, i: number) => (
                        <div key={i} className="text-xs">
                          <div className="flex justify-between"><span>GPU {g.index}: {g.name}</span><span>{g.utilization}%</span></div>
                          <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mt-0.5"><div className="h-full bg-indigo-500 rounded-full" style={{ width: `${g.utilization}%` }} /></div>
                          <span className="text-slate-400">{g.memoryUsed}/{g.memoryTotal} MB</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {status.models?.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs font-medium mb-1">Laufende Modelle</p>
                      {status.models.map((m: any, i: number) => (
                        <div key={i} className="flex items-center justify-between text-xs py-1">
                          <span>{m.name || m.model}</span>
                          <button onClick={() => quickAction(srv, 'stop', m.name || m.model)} className="text-red-500 flex items-center gap-1"><Square className="w-3 h-3" /> Stop</button>
                        </div>
                      ))}
                    </div>
                  )}

                  {hist.length > 2 && (
                    <div className="h-20">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={hist.slice(-24)}>
                          <Line type="monotone" dataKey="gpu" stroke="#6366f1" strokeWidth={2} dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {!status.online && status.error && <p className="text-xs text-red-500 mt-2">{status.error}</p>}
                </div>
              )
            })}
            {servers.length === 0 && <p className="text-slate-500 col-span-full text-center py-10">Noch keine Remote-Server hinterlegt.</p>}
          </div>
        </div>
      )}

      {tab === 'agents' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="glass rounded-3xl p-6 lg:col-span-1">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Bot className="w-5 h-5" /> Agenten</h2>

            <input value={filterTag} onChange={e => setFilterTag(e.target.value)} placeholder="Nach Tag filtern..." className="w-full px-4 py-2 mb-4 bg-white/50 dark:bg-slate-800/50 rounded-2xl text-sm" />

            {!editingAgent ? (
              <div className="space-y-3 mb-6">
                <input value={newAgent.name} onChange={e => setNewAgent({ ...newAgent, name: e.target.value })} placeholder="Name" className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                <textarea value={newAgent.systemPrompt} onChange={e => setNewAgent({ ...newAgent, systemPrompt: e.target.value })} placeholder="System-Prompt ({{variable}} möglich)" rows={4} className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                <input value={newAgent.tags} onChange={e => setNewAgent({ ...newAgent, tags: e.target.value })} placeholder="Tags (kommagetrennt)" className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                <select value={newAgent.provider} onChange={e => setNewAgent({ ...newAgent, provider: e.target.value })} className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl">
                  {allProviders.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <input value={newAgent.model} onChange={e => setNewAgent({ ...newAgent, model: e.target.value })} placeholder="Modell" className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                <button onClick={saveAgent} className="w-full py-2.5 bg-indigo-500 text-white rounded-2xl flex items-center justify-center gap-2"><Plus className="w-4 h-4" /> Agent erstellen</button>
              </div>
            ) : (
              <div className="space-y-3 mb-6 p-4 bg-indigo-500/10 rounded-2xl">
                <div className="flex justify-between items-center">
                  <h3 className="font-medium">Bearbeiten</h3>
                  <button onClick={() => setEditingAgent(null)} className="text-slate-500"><X className="w-4 h-4" /></button>
                </div>
                <input value={editingAgent.name} onChange={e => setEditingAgent({ ...editingAgent, name: e.target.value })} className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                <textarea value={editingAgent.systemPrompt} onChange={e => setEditingAgent({ ...editingAgent, systemPrompt: e.target.value })} rows={4} className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                <input value={Array.isArray(editingAgent.tags) ? editingAgent.tags.join(', ') : editingAgent.tags || ''} onChange={e => setEditingAgent({ ...editingAgent, tags: e.target.value })} placeholder="Tags" className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                <select value={editingAgent.provider} onChange={e => setEditingAgent({ ...editingAgent, provider: e.target.value })} className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl">
                  {allProviders.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <input value={editingAgent.model} onChange={e => setEditingAgent({ ...editingAgent, model: e.target.value })} className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                <button onClick={updateAgent} className="w-full py-2.5 bg-emerald-500 text-white rounded-2xl">Speichern</button>
              </div>
            )}

            <div className="mb-4">
              <p className="text-sm font-medium mb-2">Vorlagen</p>
              <div className="flex flex-wrap gap-2">
                {agentTemplates.map(t => (
                  <button key={t.name} onClick={() => useTemplate(t)} className="px-3 py-1 text-xs glass rounded-xl">{t.name}</button>
                ))}
              </div>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredAgents.map(a => (
                <div key={a.id} className={`p-3 rounded-2xl flex justify-between items-center ${selectedAgent?.id === a.id ? 'bg-indigo-500/20' : 'bg-white/20 dark:bg-slate-800/30'}`}>
                  <div onClick={() => { setSelectedAgent(a); setCurrentSession('default') }} className="flex-1 cursor-pointer">
                    <p className="font-medium text-sm">{a.name}</p>
                    <p className="text-xs text-slate-500">{a.provider} · ${(agentCosts[a.id] || 0).toFixed(4)}</p>
                    {(a.tags || []).length > 0 && (
                      <div className="flex gap-1 mt-1">
                        {a.tags.slice(0, 3).map((t: string) => <span key={t} className="text-[10px] px-1.5 py-0.5 bg-indigo-500/20 rounded">{t}</span>)}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => setEditingAgent(a)} className="p-1.5 text-indigo-500 hover:bg-indigo-500/10 rounded"><Edit3 className="w-4 h-4" /></button>
                    <button onClick={() => duplicateAgent(a)} className="p-1.5 text-slate-500 hover:bg-slate-500/10 rounded"><Copy className="w-4 h-4" /></button>
                    <button onClick={() => deleteAgent(a.id)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
              {filteredAgents.length === 0 && <p className="text-sm text-slate-500 text-center py-4">Keine Agenten.</p>}
            </div>
          </div>

          <div className="glass rounded-3xl p-6 lg:col-span-2">
            {selectedAgent ? (
              <>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold flex items-center gap-2"><MessageSquare className="w-5 h-5" /> {selectedAgent.name}</h2>
                  <div className="flex items-center gap-2">
                    <select value={currentSession} onChange={e => setCurrentSession(e.target.value)} className="text-xs px-2 py-1 glass rounded-lg">
                      {Object.keys(sessions[selectedAgent.id] || { default: [] }).map(s => <option key={s} value={s}>{s === 'default' ? 'Standard' : s}</option>)}
                    </select>
                    <button onClick={() => clearSession(selectedAgent.id, currentSession)} className="text-xs text-red-500 hover:underline">Verlauf löschen</button>
                  </div>
                </div>
                <div className="mb-4 p-3 bg-white/30 dark:bg-slate-800/40 rounded-2xl text-sm max-h-64 overflow-y-auto">
                  {(sessions[selectedAgent.id]?.[currentSession] || []).slice(-12).map((m: any, i: number) => (
                    <div key={i} className={`mb-2 ${m.role === 'user' ? 'text-right' : ''}`}>
                      <span className={`inline-block px-3 py-1.5 rounded-2xl max-w-[80%] ${m.role === 'user' ? 'bg-indigo-500 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}>{m.content.slice(0, 300)}{m.content.length > 300 ? '...' : ''}</span>
                      {m.cost > 0 && <span className="text-[10px] text-slate-400 ml-1">${m.cost.toFixed(4)}</span>}
                    </div>
                  ))}
                  {!(sessions[selectedAgent.id]?.[currentSession]?.length) && <p className="text-slate-500 text-center py-4 text-xs">Noch keine Nachrichten.</p>}
                </div>
                <div className="flex gap-2">
                  <input value={agentPrompt} onChange={e => setAgentPrompt(e.target.value)} onKeyDown={e => e.key === 'Enter' && runAgent()} placeholder="Nachricht..." className="flex-1 px-4 py-3 bg-white/50 dark:bg-slate-800/50 rounded-2xl outline-none" />
                  <button onClick={runAgent} disabled={agentLoading} className="px-5 py-3 bg-indigo-500 text-white rounded-2xl flex items-center gap-2 disabled:opacity-50"><Send className="w-4 h-4" /> Senden</button>
                </div>
                {agentLoading && <p className="text-sm text-slate-500 mt-2">Agent denkt nach...</p>}
                {agentResponse && (
                  <div className="mt-4 p-4 bg-emerald-500/10 rounded-2xl">
                    <p className="text-sm whitespace-pre-wrap">{agentResponse}</p>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20 text-slate-500">
                <Bot className="w-12 h-12 mx-auto mb-3 opacity-40" />
                <p>Wähle einen Agenten oder erstelle einen neuen.</p>
              </div>
            )}
          </div>
        </div>
      )}

      <footer className="mt-10 text-center text-sm text-slate-500">AI Usage Hub · Agenten + Remote + Charts · Lokal-first</footer>
    </div>
  )
}
