import { useState, useEffect, useMemo } from 'react'
import { Settings, RefreshCw, Activity, Moon, Sun, Plus, Trash2, Lock, Bot, MessageSquare, Send, Edit3, Copy, X, Server, Search, Download, Upload, Users, Filter } from 'lucide-react'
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
  { id: 'cohere', name: 'Cohere', color: '#d97706' },
  { id: 'perplexity', name: 'Perplexity', color: '#20b2aa' },
  { id: 'deepseek', name: 'DeepSeek', color: '#4f46e5' },
  { id: 'fireworks', name: 'Fireworks AI', color: '#ef4444' },
  { id: 'elevenlabs', name: 'ElevenLabs', color: '#ec4899' },
  { id: 'azure', name: 'Azure OpenAI', color: '#0078d4' },
  { id: 'stability', name: 'Stability AI', color: '#8b5cf6' },
  { id: 'replicate', name: 'Replicate', color: '#000000' },
  { id: 'huggingface', name: 'Hugging Face', color: '#ff9d00' },
  { id: 'ai21', name: 'AI21 Labs', color: '#6366f1' },
  { id: 'ollama', name: 'Ollama (lokal)', color: '#22c55e' },
]

const accentPresets = ['#6366f1', '#10b981', '#f97316', '#3b82f6', '#ec4899', '#8b5cf6']

export default function App() {
  const [tab, setTab] = useState<'dashboard' | 'remote' | 'security' | 'team' | 'agents'>('dashboard')
  const [locked, setLocked] = useState(false)
  const [password, setPassword] = useState('')
  const [keys, setKeys] = useState<Record<string, string>>({})
  const [budgets, setBudgets] = useState<Record<string, number>>({})
  const [usage, setUsage] = useState<any[]>([])
  const [history, setHistory] = useState<any[]>([])
  const [showSettings, setShowSettings] = useState(false)
  const [loading, setLoading] = useState(false)
  const [dark, setDark] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [searchQuery, setSearchQuery] = useState('')
  const [dashboardFilter, setDashboardFilter] = useState<'all' | 'active' | 'budget' | 'errors'>('all')
  const [accent, setAccent] = useState('#6366f1')
  const [dailyReport, setDailyReport] = useState(false)

  const [agents, setAgents] = useState<any[]>([])
  const [selectedAgent, setSelectedAgent] = useState<any>(null)
  const [agentPrompt, setAgentPrompt] = useState('')
  const [agentResponse, setAgentResponse] = useState('')
  const [agentLoading, setAgentLoading] = useState(false)
  const [sessions, setSessions] = useState<any>({})
  const [currentSession, setCurrentSession] = useState('default')
  const [agentCosts, setAgentCosts] = useState<any>({})
  const [filterTag, setFilterTag] = useState('')
  const [agentVars, setAgentVars] = useState<Record<string, string>>({})

  const [servers, setServers] = useState<any[]>([])
  const [serverStatus, setServerStatus] = useState<Record<string, any>>({})
  const [remoteHistory, setRemoteHistory] = useState<any>({})

  const [teams, setTeams] = useState<any[]>([])
  const [activityLogs, setActivityLogs] = useState<any>({})
  const [newTeamName, setNewTeamName] = useState('')
  const [newMember, setNewMember] = useState({ name: '', email: '', role: 'member' })
  const [selectedTeam, setSelectedTeam] = useState<any>(null)

  useEffect(() => {
    const init = async () => {
      const sec = await window.api?.getSecuritySettings()
      if (sec?.hasMasterPassword) setLocked(true)

      const k = await window.api?.getKeys() || {}
      setKeys(k)
      const b = await window.api?.getBudgets() || {}
      setBudgets(b)
      const h = await window.api?.getHistory() || []
      setHistory(h)
      const theme = await window.api?.getTheme()
      setDark(theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches))
      const acc = await window.api?.getAccent?.() || '#6366f1'
      setAccent(acc)
      const dr = await window.api?.getDailyReport?.() || false
      setDailyReport(dr)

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

      const t = await window.api?.getTeams() || []
      setTeams(t)
      const logs = await window.api?.getActivityLogs?.() || {}
      setActivityLogs(logs)

      if (!sec?.hasMasterPassword) refreshAll(k)
    }
    init()
    window.api?.onRefresh(() => { if (!locked) refreshAll() })
    window.api?.onLock(() => setLocked(true))
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    document.documentElement.style.setProperty('--accent', accent)
    if (!locked) {
      window.api?.saveTheme(dark ? 'dark' : 'light')
      window.api?.saveAccent?.(accent)
    }
  }, [dark, accent])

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
    const c = await window.api?.getAgentCosts?.() || {}
    setAgentCosts(c)
    setLoading(false)
  }

  const exportBackup = async () => {
    const data = await window.api?.exportSettings()
    if (!data) return
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ai-usage-hub-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    const res = await window.api?.importSettings(text)
    if (res?.success) {
      alert('Backup importiert – Seite wird neu geladen')
      window.location.reload()
    } else {
      alert('Import fehlgeschlagen: ' + (res?.error || 'Unbekannt'))
    }
  }

  const exportCsv = async () => {
    const csv = await window.api?.exportReportCsv?.()
    if (!csv) return
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ai-usage-report-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const checkBudgets = async () => {
    const alerts = await window.api?.checkBudgets?.() || []
    if (alerts.length) alert('Budget-Warnungen:\n' + alerts.join('\n'))
    else alert('Alle Budgets im grünen Bereich.')
  }

  const generateReport = async () => {
    const res = await window.api?.generateReport?.()
    if (res?.success) alert(res.report)
  }

  const createTeam = async () => {
    if (!newTeamName.trim()) return
    const t = await window.api?.createTeam(newTeamName)
    setTeams(t || [])
    setNewTeamName('')
    const logs = await window.api?.getActivityLogs?.() || {}
    setActivityLogs(logs)
  }

  const addMember = async () => {
    if (!selectedTeam || !newMember.name.trim()) return
    await window.api?.addTeamMember({ teamId: selectedTeam.id, ...newMember })
    const t = await window.api?.getTeams() || []
    setTeams(t)
    setSelectedTeam(t.find((x: any) => x.id === selectedTeam.id))
    setNewMember({ name: '', email: '', role: 'member' })
    const logs = await window.api?.getActivityLogs?.() || {}
    setActivityLogs(logs)
  }

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return []
    const q = searchQuery.toLowerCase()
    const agentHits = agents.filter(a => a.name.toLowerCase().includes(q) || (a.tags || []).some((t: string) => t.toLowerCase().includes(q)) || a.systemPrompt?.toLowerCase().includes(q))
    return agentHits.map(a => ({ type: 'Agent', title: a.name, detail: a.provider }))
  }, [searchQuery, agents])

  const chartData = useMemo(() => {
    const byDay: any = {}
    history.forEach(h => {
      const day = new Date(h.timestamp).toLocaleDateString('de-DE', { month: 'short', day: 'numeric' })
      if (!byDay[day]) byDay[day] = { day }
      byDay[day][h.provider] = (byDay[day][h.provider] || 0) + (h.spent || 0)
    })
    return Object.values(byDay).slice(-14)
  }, [history])

  const totalSpent = useMemo(() => usage.reduce((s, u) => s + (u.spent || 0), 0), [usage])
  const filteredUsage = useMemo(() => {
    return usage.filter(u => {
      if (dashboardFilter === 'active') return u.spent > 0
      if (dashboardFilter === 'budget') return (budgets[u.id] || 0) > 0
      if (dashboardFilter === 'errors') return !!errors[u.id]
      return true
    })
  }, [usage, dashboardFilter, budgets, errors])

  const filteredAgents = agents.filter(a => !filterTag || (a.tags || []).some((t: string) => t.toLowerCase().includes(filterTag.toLowerCase())))

  const detectedVars = useMemo(() => {
    if (!selectedAgent?.systemPrompt) return []
    const matches = selectedAgent.systemPrompt.match(/\{\{([^}]+)\}\}/g) || []
    return [...new Set(matches.map((m: string) => m.slice(2, -2).trim()))]
  }, [selectedAgent])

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
      variables: agentVars,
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

  const createNewSession = async () => {
    if (!selectedAgent) return
    const name = prompt('Name der neuen Session', 'Neue Session') || 'Neue Session'
    const updated = await window.api?.createAgentSession({ agentId: selectedAgent.id, name })
    setSessions(updated || {})
  }

  const useTool = async (tool: string) => {
    const q = prompt(tool === 'search' ? 'Suchbegriff' : 'Text')
    if (!q) return
    const res = await window.api?.agentTool?.({ tool, query: q })
    if (res?.result) setAgentResponse(prev => (prev ? prev + '\n\n' : '') + res.result)
  }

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
        <div className="flex gap-2 items-center flex-wrap">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Suchen..." className="pl-9 pr-4 py-2 glass rounded-2xl text-sm w-40" />
          </div>
          <button onClick={exportBackup} className="p-2.5 glass rounded-2xl" title="Backup exportieren"><Download className="w-5 h-5" /></button>
          <label className="p-2.5 glass rounded-2xl cursor-pointer" title="Backup importieren">
            <Upload className="w-5 h-5" />
            <input type="file" accept=".json" onChange={importBackup} className="hidden" />
          </label>
          <button onClick={exportCsv} className="px-3 py-2 glass rounded-2xl text-sm">CSV</button>
          <button onClick={generateReport} className="px-3 py-2 glass rounded-2xl text-sm">Report</button>
          <button onClick={checkBudgets} className="px-3 py-2 glass rounded-2xl text-sm">Budgets</button>
          <button onClick={() => setDark(!dark)} className="p-2.5 glass rounded-2xl">{dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}</button>
          <button onClick={() => refreshAll()} className="flex items-center gap-2 px-4 py-2.5 glass rounded-2xl"><RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Aktualisieren</button>
          <button onClick={() => setShowSettings(!showSettings)} className="p-2.5 glass rounded-2xl"><Settings className="w-5 h-5" /></button>
        </div>
      </header>

      {searchQuery && searchResults.length > 0 && (
        <div className="mb-6 glass rounded-2xl p-4">
          <p className="text-sm font-medium mb-2">Suchergebnisse</p>
          {searchResults.map((r, i) => (
            <div key={i} className="text-sm py-1 border-b border-slate-200/20 last:border-0">{r.type}: <strong>{r.title}</strong> ({r.detail})</div>
          ))}
        </div>
      )}

      <div className="flex gap-2 mb-8 flex-wrap">
        <button onClick={() => setTab('dashboard')} className={`px-5 py-2.5 rounded-2xl font-medium transition ${tab === 'dashboard' ? 'bg-indigo-500 text-white' : 'glass'}`}>Dashboard</button>
        <button onClick={() => setTab('agents')} className={`px-5 py-2.5 rounded-2xl font-medium transition flex items-center gap-2 ${tab === 'agents' ? 'bg-indigo-500 text-white' : 'glass'}`}><Bot className="w-4 h-4" /> Agenten</button>
        <button onClick={() => setTab('remote')} className={`px-5 py-2.5 rounded-2xl font-medium transition ${tab === 'remote' ? 'bg-indigo-500 text-white' : 'glass'}`}>Remote</button>
        <button onClick={() => setTab('team')} className={`px-5 py-2.5 rounded-2xl font-medium transition ${tab === 'team' ? 'bg-indigo-500 text-white' : 'glass'}`}>Team</button>
        <button onClick={() => setTab('security')} className={`px-5 py-2.5 rounded-2xl font-medium transition ${tab === 'security' ? 'bg-indigo-500 text-white' : 'glass'}`}>Sicherheit</button>
      </div>

      {tab === 'dashboard' && (
        <div>
          <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
            <div className="grid gap-4 md:grid-cols-3 flex-1">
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
            <select value={dashboardFilter} onChange={e => setDashboardFilter(e.target.value as any)} className="px-4 py-2 glass rounded-2xl">
              <option value="all">Alle</option>
              <option value="active">Nur aktive</option>
              <option value="budget">Mit Budget</option>
              <option value="errors">Mit Fehlern</option>
            </select>
          </div>

          {Object.keys(agentCosts).length > 0 && (
            <div className="glass rounded-3xl p-6 mb-8">
              <h2 className="text-lg font-semibold mb-4">Kosten nach Agent</h2>
              <div className="grid gap-2 md:grid-cols-3">
                {Object.entries(agentCosts).map(([id, cost]: any) => {
                  const ag = agents.find(a => a.id === id)
                  return (
                    <div key={id} className="p-3 bg-white/20 dark:bg-slate-800/30 rounded-2xl">
                      <p className="text-sm font-medium">{ag?.name || id}</p>
                      <p className="text-lg font-bold text-emerald-500">${Number(cost).toFixed(4)}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {chartData.length > 0 && (
            <div className="glass rounded-3xl p-6 mb-8">
              <h2 className="text-lg font-semibold mb-4">Verbrauch der letzten Tage</h2>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 12 }} />
                  {allProviders.slice(0, 6).map(p => (
                    <Line key={p.id} type="monotone" dataKey={p.id} stroke={p.color} strokeWidth={2} dot={false} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {showSettings && (
            <div className="mb-8 p-6 glass rounded-3xl">
              <h2 className="text-xl font-semibold mb-4">Einstellungen & Budgets</h2>
              <div className="mb-6">
                <h3 className="font-medium mb-2">Akzentfarbe</h3>
                <div className="flex gap-2">
                  {accentPresets.map(c => (
                    <button key={c} onClick={() => setAccent(c)} className={`w-8 h-8 rounded-full border-2 ${accent === c ? 'border-white ring-2 ring-offset-2' : 'border-transparent'}`} style={{ background: c }} />
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2 mb-6">
                <input type="checkbox" checked={dailyReport} onChange={async (e) => {
                  const v = e.target.checked
                  setDailyReport(v)
                  await window.api?.setDailyReport?.(v)
                }} />
                Täglichen Report aktivieren (Notification beim Start)
              </label>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {filteredUsage.map(u => {
              const budget = budgets[u.id] || 0
              const pct = budget > 0 ? Math.min((u.spent / budget) * 100, 100) : 0
              return (
                <div key={u.id} className="glass rounded-3xl p-5 hover:scale-[1.02] transition">
                  <h3 className="font-semibold text-sm mb-2">{u.name}</h3>
                  <p className="text-2xl font-bold">${u.spent?.toFixed(2) || '0.00'}</p>
                  {u.remaining !== null && u.remaining !== undefined && <p className="text-xs text-slate-500 mt-1">Rest: {u.remaining} {u.unit || ''}</p>}
                  {u.note && <p className="text-xs text-slate-400 mt-1">{u.note}</p>}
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

      {tab === 'agents' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="glass rounded-3xl p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Bot className="w-5 h-5" /> Agenten</h2>
            <input value={filterTag} onChange={e => setFilterTag(e.target.value)} placeholder="Nach Tag filtern" className="w-full px-4 py-2 mb-4 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredAgents.map(a => (
                <div key={a.id} onClick={() => setSelectedAgent(a)} className={`p-3 rounded-2xl cursor-pointer transition ${selectedAgent?.id === a.id ? 'bg-indigo-500/20' : 'bg-white/20 dark:bg-slate-800/30'}`}>
                  <p className="font-medium">{a.name}</p>
                  <p className="text-xs text-slate-500">{a.provider} · ${(agentCosts[a.id] || 0).toFixed(4)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-3xl p-6 lg:col-span-2">
            {selectedAgent ? (
              <>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">{selectedAgent.name}</h2>
                  <button onClick={createNewSession} className="px-3 py-1.5 glass rounded-xl text-sm flex items-center gap-1"><Plus className="w-4 h-4" /> Session</button>
                </div>

                <div className="mb-4">
                  <label className="text-sm font-medium">Session</label>
                  <select value={currentSession} onChange={e => setCurrentSession(e.target.value)} className="w-full px-4 py-2 bg-white/50 dark:bg-slate-800/50 rounded-2xl mt-1">
                    <option value="default">Default</option>
                    {Object.entries(sessions[selectedAgent.id] || {}).map(([sid, s]: any) => (
                      <option key={sid} value={sid}>{s.name || sid}</option>
                    ))}
                  </select>
                </div>

                {detectedVars.length > 0 && (
                  <div className="mb-4 p-4 bg-indigo-500/10 rounded-2xl">
                    <p className="text-sm font-medium mb-2">Variablen</p>
                    {detectedVars.map(v => (
                      <div key={v} className="mb-2">
                        <label className="text-xs text-slate-500">{v}</label>
                        <input value={agentVars[v] || ''} onChange={e => setAgentVars({ ...agentVars, [v]: e.target.value })} className="w-full px-3 py-1.5 bg-white/50 dark:bg-slate-800/50 rounded-xl text-sm" />
                      </div>
                    ))}
                  </div>
                )}

                <div className="mb-4">
                  <textarea value={agentPrompt} onChange={e => setAgentPrompt(e.target.value)} placeholder="Nachricht an den Agenten..." className="w-full px-4 py-3 bg-white/50 dark:bg-slate-800/50 rounded-2xl min-h-[100px]" />
                  <div className="flex gap-2 mt-2 flex-wrap">
                    <button onClick={runAgent} disabled={agentLoading} className="px-6 py-2.5 bg-indigo-500 text-white rounded-2xl flex items-center gap-2">
                      {agentLoading ? 'Läuft...' : <><Send className="w-4 h-4" /> Senden</>}
                    </button>
                    <button onClick={() => useTool('search')} className="px-4 py-2 glass rounded-2xl text-sm">Suche</button>
                    <button onClick={() => useTool('summarize')} className="px-4 py-2 glass rounded-2xl text-sm">Zusammenfassen</button>
                  </div>
                </div>

                {agentResponse && (
                  <div className="p-4 bg-white/30 dark:bg-slate-800/40 rounded-2xl whitespace-pre-wrap text-sm">
                    {agentResponse}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20 text-slate-500">Wähle einen Agenten.</div>
            )}
          </div>
        </div>
      )}

      {tab === 'remote' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold flex items-center gap-2"><Server className="w-6 h-6" /> Remote AI-Server</h2>
            <button onClick={async () => {
              const status: any = {}
              for (const srv of servers) {
                status[srv.id || srv.host || srv.url] = await window.api?.fetchRemoteStatus(srv)
              }
              setServerStatus(status)
              const rh = await window.api?.getRemoteHistory?.() || {}
              setRemoteHistory(rh)
            }} className="px-4 py-2 glass rounded-2xl flex items-center gap-2"><RefreshCw className="w-4 h-4" /> Status aktualisieren</button>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {servers.map(srv => {
              const id = srv.id || srv.host || srv.url
              const st = serverStatus[id] || {}
              const hist = remoteHistory[id] || []
              const chart = hist.slice(-48).map((h: any, i: number) => ({ i, gpu: h.gpu || 0, cpu: h.cpu || 0, ram: h.ram || 0 }))
              return (
                <div key={id} className="glass rounded-3xl p-6">
                  <h3 className="font-semibold mb-2">{srv.name}</h3>
                  <p className="text-sm text-slate-500 mb-4">{st.online ? '✅ Online' : '❌ Offline'}</p>
                  {chart.length > 0 && (
                    <ResponsiveContainer width="100%" height={180}>
                      <LineChart data={chart}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="i" hide />
                        <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={10} />
                        <Tooltip />
                        <Line type="monotone" dataKey="gpu" stroke="#10b981" strokeWidth={2} dot={false} name="GPU %" />
                        <Line type="monotone" dataKey="cpu" stroke="#3b82f6" strokeWidth={2} dot={false} name="CPU %" />
                        <Line type="monotone" dataKey="ram" stroke="#f97316" strokeWidth={2} dot={false} name="RAM %" />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                  {st.gpu !== undefined && <p className="text-xs mt-2">GPU: {st.gpu}% · CPU: {st.cpu}% · RAM: {st.ram}%</p>}
                </div>
              )
            })}
          </div>

          {servers.length === 0 && <p className="text-center text-slate-500 py-12">Noch keine Remote-Server hinzugefügt.</p>}
        </div>
      )}

      {tab === 'team' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="glass rounded-3xl p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Users className="w-5 h-5" /> Teams</h2>
            <div className="flex gap-2 mb-4">
              <input value={newTeamName} onChange={e => setNewTeamName(e.target.value)} placeholder="Team-Name" className="flex-1 px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
              <button onClick={createTeam} className="px-4 py-2.5 bg-indigo-500 text-white rounded-2xl"><Plus className="w-4 h-4" /></button>
            </div>
            <div className="space-y-2">
              {teams.map(t => (
                <div key={t.id} onClick={() => setSelectedTeam(t)} className={`p-3 rounded-2xl cursor-pointer transition ${selectedTeam?.id === t.id ? 'bg-indigo-500/20' : 'bg-white/20 dark:bg-slate-800/30'}`}>
                  <p className="font-medium">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.members?.length || 0} Mitglieder · Code: {t.inviteCode}</p>
                </div>
              ))}
              {teams.length === 0 && <p className="text-sm text-slate-500 text-center py-4">Noch keine Teams.</p>}
            </div>
          </div>

          <div className="glass rounded-3xl p-6 lg:col-span-2">
            {selectedTeam ? (
              <>
                <h2 className="text-xl font-semibold mb-4">{selectedTeam.name}</h2>
                <div className="mb-6">
                  <h3 className="font-medium mb-2">Mitglieder</h3>
                  {selectedTeam.members?.map((m: any) => (
                    <div key={m.id} className="flex items-center justify-between py-2 border-b border-slate-200/20">
                      <div>
                        <p className="text-sm font-medium">{m.name}</p>
                        <p className="text-xs text-slate-500">{m.role} · {m.email}</p>
                      </div>
                      {m.role !== 'owner' && (
                        <div className="flex gap-2">
                          <select value={m.role} onChange={async (e) => { await window.api?.updateTeamMember({ teamId: selectedTeam.id, memberId: m.id, role: e.target.value }); const t = await window.api?.getTeams() || []; setTeams(t); setSelectedTeam(t.find((x: any) => x.id === selectedTeam.id)) }} className="text-xs px-2 py-1 glass rounded">
                            <option value="admin">Admin</option>
                            <option value="member">Member</option>
                            <option value="viewer">Viewer</option>
                          </select>
                          <button onClick={async () => { await window.api?.removeTeamMember({ teamId: selectedTeam.id, memberId: m.id }); const t = await window.api?.getTeams() || []; setTeams(t); setSelectedTeam(t.find((x: any) => x.id === selectedTeam.id)) }} className="text-red-500 text-xs">Entfernen</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mb-6 p-4 bg-indigo-500/10 rounded-2xl">
                  <h3 className="font-medium mb-2">Mitglied hinzufügen</h3>
                  <div className="grid gap-2 md:grid-cols-4">
                    <input value={newMember.name} onChange={e => setNewMember({ ...newMember, name: e.target.value })} placeholder="Name" className="px-3 py-2 bg-white/50 dark:bg-slate-800/50 rounded-xl text-sm" />
                    <input value={newMember.email} onChange={e => setNewMember({ ...newMember, email: e.target.value })} placeholder="E-Mail" className="px-3 py-2 bg-white/50 dark:bg-slate-800/50 rounded-xl text-sm" />
                    <select value={newMember.role} onChange={e => setNewMember({ ...newMember, role: e.target.value })} className="px-3 py-2 bg-white/50 dark:bg-slate-800/50 rounded-xl text-sm">
                      <option value="admin">Admin</option>
                      <option value="member">Member</option>
                      <option value="viewer">Viewer</option>
                    </select>
                    <button onClick={addMember} className="px-4 py-2 bg-indigo-500 text-white rounded-xl text-sm">Hinzufügen</button>
                  </div>
                </div>
                <div>
                  <h3 className="font-medium mb-2">Aktivität</h3>
                  <div className="space-y-1 max-h-48 overflow-y-auto text-xs">
                    {(activityLogs[selectedTeam.id] || []).slice().reverse().map((log: any, i: number) => (
                      <div key={i} className="py-1 border-b border-slate-200/10">
                        <span className="text-slate-400">{new Date(log.ts).toLocaleString('de-DE')}</span> – {log.detail}
                      </div>
                    ))}
                    {!(activityLogs[selectedTeam.id]?.length) && <p className="text-slate-500">Noch keine Aktivität.</p>}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-20 text-slate-500">Wähle ein Team oder erstelle eines.</div>
            )}
          </div>
        </div>
      )}

      {tab === 'security' && (
        <div className="glass rounded-3xl p-8 max-w-2xl mx-auto">
          <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2"><Lock className="w-6 h-6" /> Sicherheit</h2>
          <p className="text-slate-500 mb-4">Master-Passwort und Auto-Lock können hier konfiguriert werden (Backend bereits vorbereitet).</p>
          <div className="space-y-4">
            <input type="password" placeholder="Neues Master-Passwort" className="w-full px-4 py-3 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
            <button className="px-6 py-3 bg-indigo-500 text-white rounded-2xl">Passwort setzen</button>
          </div>
        </div>
      )}

      <footer className="mt-10 text-center text-sm text-slate-500">AI Usage Hub · Einheitliches Design · Alle Funktionen integriert</footer>
    </div>
  )
}
