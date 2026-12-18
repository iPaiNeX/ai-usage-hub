import { useState, useEffect, useMemo } from 'react'
import { Settings, RefreshCw, Activity, Moon, Sun, Download, AlertCircle, Zap, TrendingUp, Server, Plus, Trash2, Cpu, HardDrive, Terminal } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const allProviders = [
  { id: 'openai', name: 'OpenAI', color: '#10b981', bg: 'bg-green-500', glow: 'shadow-green-500/20' },
  { id: 'anthropic', name: 'Anthropic / Claude', color: '#f97316', bg: 'bg-orange-500', glow: 'shadow-orange-500/20' },
  { id: 'xai', name: 'xAI / Grok', color: '#3b82f6', bg: 'bg-blue-500', glow: 'shadow-blue-500/20' },
  { id: 'gemini', name: 'Google Gemini', color: '#4285f4', bg: 'bg-blue-400', glow: 'shadow-blue-400/20' },
  { id: 'mistral', name: 'Mistral AI', color: '#ff7000', bg: 'bg-orange-600', glow: 'shadow-orange-600/20' },
  { id: 'openrouter', name: 'OpenRouter', color: '#8b5cf6', bg: 'bg-purple-500', glow: 'shadow-purple-500/20' },
  { id: 'groq', name: 'Groq', color: '#f55036', bg: 'bg-red-500', glow: 'shadow-red-500/20' },
  { id: 'together', name: 'Together AI', color: '#06b6d4', bg: 'bg-cyan-500', glow: 'shadow-cyan-500/20' },
  { id: 'cohere', name: 'Cohere', color: '#d946ef', bg: 'bg-fuchsia-500', glow: 'shadow-fuchsia-500/20' },
  { id: 'perplexity', name: 'Perplexity', color: '#20b2aa', bg: 'bg-teal-500', glow: 'shadow-teal-500/20' },
  { id: 'deepseek', name: 'DeepSeek', color: '#1e40af', bg: 'bg-blue-700', glow: 'shadow-blue-700/20' },
  { id: 'fireworks', name: 'Fireworks AI', color: '#f59e0b', bg: 'bg-amber-500', glow: 'shadow-amber-500/20' },
  { id: 'elevenlabs', name: 'ElevenLabs', color: '#ec4899', bg: 'bg-pink-500', glow: 'shadow-pink-500/20' },
  { id: 'azure', name: 'Azure OpenAI', color: '#0078d4', bg: 'bg-blue-600', glow: 'shadow-blue-600/20' },
  { id: 'stability', name: 'Stability AI', color: '#7c3aed', bg: 'bg-violet-600', glow: 'shadow-violet-600/20' },
  { id: 'replicate', name: 'Replicate', color: '#000000', bg: 'bg-gray-800', glow: 'shadow-gray-800/20' },
  { id: 'huggingface', name: 'Hugging Face', color: '#ff9d00', bg: 'bg-yellow-500', glow: 'shadow-yellow-500/20' },
  { id: 'ai21', name: 'AI21 Labs', color: '#6366f1', bg: 'bg-indigo-500', glow: 'shadow-indigo-500/20' },
  { id: 'ollama', name: 'Ollama (lokal)', color: '#22c55e', bg: 'bg-green-600', glow: 'shadow-green-600/20' },
]

type RemoteServer = { id: string; name: string; host: string; port: number; type: string; sshUser?: string; sshPassword?: string; sshKey?: string }

export default function App() {
  const [tab, setTab] = useState<'dashboard' | 'remote'>('dashboard')
  const [keys, setKeys] = useState<Record<string, string>>({})
  const [teamIds, setTeamIds] = useState<Record<string, string>>({})
  const [budgets, setBudgets] = useState<Record<string, number>>({})
  const [usage, setUsage] = useState<any[]>([])
  const [history, setHistory] = useState<any[]>([])
  const [forecasts, setForecasts] = useState<Record<string, any>>({})
  const [showSettings, setShowSettings] = useState(false)
  const [loading, setLoading] = useState(false)
  const [dark, setDark] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [refreshMinutes, setRefreshMinutes] = useState(15)

  const [servers, setServers] = useState<RemoteServer[]>([])
  const [serverStatus, setServerStatus] = useState<Record<string, any>>({})
  const [newServer, setNewServer] = useState({ name: '', host: '', port: 11434, sshUser: '', sshPassword: '', sshKey: '' })

  useEffect(() => {
    const init = async () => {
      const k = await window.api?.getKeys() || {}
      setKeys(k)
      const b = await window.api?.getBudgets() || {}
      setBudgets(b)
      const h = await window.api?.getHistory() || []
      setHistory(h)
      const theme = await window.api?.getTheme()
      setDark(theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches))
      const s = await window.api?.getSettings()
      if (s?.refreshMinutes) setRefreshMinutes(s.refreshMinutes)

      const remote = await window.api?.getRemoteServers() || []
      setServers(remote)

      refreshAll(k)
      refreshRemotes(remote)
    }
    init()
    window.api?.onRefresh(() => {
      refreshAll()
      refreshRemotes()
    })
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    window.api?.saveTheme(dark ? 'dark' : 'light')
  }, [dark])

  const refreshAll = async (currentKeys = keys) => {
    setLoading(true)
    setErrors({})
    const results = await Promise.all(
      allProviders.map(async (p) => {
        const key = currentKeys[p.id] || ''
        const extra = p.id === 'xai' ? { teamId: teamIds[p.id] } : undefined
        const data = await window.api?.fetchUsage(p.id, key, extra)
        if (data?.error) setErrors(prev => ({ ...prev, [p.id]: data.error }))
        return { ...p, ...data }
      })
    )
    setUsage(results)
    const h = await window.api?.getHistory() || []
    setHistory(h)
    const f = await window.api?.getForecast() || {}
    setForecasts(f)
    setLoading(false)
  }

  const refreshRemotes = async (list = servers) => {
    const results: Record<string, any> = {}
    for (const srv of list) {
      const status = await window.api?.fetchRemoteStatus(srv)
      results[srv.id] = status
    }
    setServerStatus(results)
  }

  const addServer = async () => {
    if (!newServer.name || !newServer.host) return
    const id = Date.now().toString()
    const updated = [...servers, {
      id,
      name: newServer.name,
      host: newServer.host,
      port: newServer.port || 11434,
      type: 'ollama',
      sshUser: newServer.sshUser || undefined,
      sshPassword: newServer.sshPassword || undefined,
      sshKey: newServer.sshKey || undefined,
    }]
    setServers(updated)
    await window.api?.saveRemoteServers(updated)
    setNewServer({ name: '', host: '', port: 11434, sshUser: '', sshPassword: '', sshKey: '' })
    refreshRemotes(updated)
  }

  const removeServer = async (id: string) => {
    const updated = servers.filter(s => s.id !== id)
    setServers(updated)
    await window.api?.saveRemoteServers(updated)
    const status = { ...serverStatus }
    delete status[id]
    setServerStatus(status)
  }

  const saveKey = (provider: string, value: string) => {
    const newKeys = { ...keys, [provider]: value }
    setKeys(newKeys)
    window.api?.saveKeys(newKeys)
  }

  const saveBudget = (provider: string, value: string) => {
    const num = parseFloat(value) || 0
    const newB = { ...budgets, [provider]: num }
    setBudgets(newB)
    window.api?.saveBudgets(newB)
  }

  const saveRefresh = async (val: number) => {
    setRefreshMinutes(val)
    await window.api?.saveSettings({ refreshMinutes: val })
  }

  const totalSpent = useMemo(() => usage.reduce((s, u) => s + (u.spent || 0), 0), [usage])
  const totalBudget = useMemo(() => Object.values(budgets).reduce((s, b) => s + (b || 0), 0), [budgets])
  const totalRemaining = totalBudget > 0 ? Math.max(0, totalBudget - totalSpent) : null

  const chartData = useMemo(() => {
    const byDay: Record<string, any> = {}
    history.slice(-60).forEach((h: any) => {
      const day = new Date(h.timestamp).toLocaleDateString('de-DE', { month: 'short', day: 'numeric' })
      if (!byDay[day]) byDay[day] = { day }
      byDay[day][h.provider] = (byDay[day][h.provider] || 0) + (h.spent || 0)
    })
    return Object.values(byDay).slice(-14)
  }, [history])

  const exportCSV = async () => {
    const csv = await window.api?.exportCSV()
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'ai-usage-history.csv'
    a.click()
  }

  const formatBytes = (bytes: number) => {
    if (!bytes) return '0 B'
    const gb = bytes / (1024 ** 3)
    return gb >= 1 ? `${gb.toFixed(1)} GB` : `${(bytes / (1024 ** 2)).toFixed(0)} MB`
  }

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-slate-50 via-white to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-500">
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/20">
            <Activity className="w-8 h-8 text-indigo-500" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
            AI Usage Hub
          </h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setDark(!dark)} className="p-2.5 glass rounded-2xl shadow-lg hover:shadow-xl transition-all">
            {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button onClick={exportCSV} className="p-2.5 glass rounded-2xl shadow-lg hover:shadow-xl transition-all">
            <Download className="w-5 h-5" />
          </button>
          <button onClick={() => { refreshAll(); refreshRemotes() }} className="flex items-center gap-2 px-4 py-2.5 glass rounded-2xl shadow-lg hover:shadow-xl transition-all">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Aktualisieren
          </button>
          <button onClick={() => setShowSettings(!showSettings)} className="p-2.5 glass rounded-2xl shadow-lg hover:shadow-xl transition-all">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="flex gap-2 mb-8">
        <button onClick={() => setTab('dashboard')} className={`px-5 py-2.5 rounded-2xl font-medium transition ${tab === 'dashboard' ? 'bg-indigo-500 text-white shadow-lg' : 'glass'}`}>
          Dashboard
        </button>
        <button onClick={() => setTab('remote')} className={`px-5 py-2.5 rounded-2xl font-medium transition flex items-center gap-2 ${tab === 'remote' ? 'bg-indigo-500 text-white shadow-lg' : 'glass'}`}>
          <Server className="w-4 h-4" /> Remote AI / Server
        </button>
      </div>

      {tab === 'dashboard' && (
        <>
          <div className="grid gap-4 md:grid-cols-3 mb-8">
            <div className="glass rounded-2xl p-6 text-center">
              <p className="text-sm text-slate-500 mb-1">Gesamt verbraucht</p>
              <p className="text-3xl font-bold text-indigo-500">${totalSpent.toFixed(2)}</p>
            </div>
            <div className="glass rounded-2xl p-6 text-center">
              <p className="text-sm text-slate-500 mb-1">Gesamt-Budget</p>
              <p className="text-3xl font-bold">${totalBudget.toFixed(2)}</p>
            </div>
            <div className="glass rounded-2xl p-6 text-center">
              <p className="text-sm text-slate-500 mb-1">Noch übrig (gesamt)</p>
              <p className={`text-3xl font-bold ${totalRemaining !== null && totalRemaining < totalBudget * 0.2 ? 'text-red-500' : 'text-emerald-500'}`}>
                {totalRemaining !== null ? `$${totalRemaining.toFixed(2)}` : '–'}
              </p>
            </div>
          </div>

          {showSettings && (
            <div className="mb-8 p-6 glass rounded-3xl shadow-2xl border border-white/30 dark:border-slate-700/50">
              <h2 className="text-xl font-semibold mb-4">Einstellungen</h2>
              <div className="mb-6">
                <label className="block text-sm mb-1">Auto-Refresh (Minuten, 0 = aus)</label>
                <input type="number" value={refreshMinutes} onChange={(e) => saveRefresh(parseInt(e.target.value) || 0)} className="w-32 px-3 py-2 bg-white/50 dark:bg-slate-800/50 rounded-xl" />
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {allProviders.map((p) => (
                  <div key={p.id} className="space-y-3">
                    <h3 className="font-medium flex items-center gap-2 text-sm">
                      <div className={`w-2 h-2 rounded-full ${p.bg}`} />
                      {p.name}
                    </h3>
                    {p.id !== 'ollama' && (
                      <input type="password" value={keys[p.id] || ''} onChange={(e) => saveKey(p.id, e.target.value)} placeholder="API Key" className="w-full px-3 py-2 text-sm bg-white/50 dark:bg-slate-800/50 border border-white/30 dark:border-slate-600/50 rounded-xl" />
                    )}
                    {p.id === 'xai' && (
                      <input value={teamIds[p.id] || ''} onChange={(e) => setTeamIds({ ...teamIds, [p.id]: e.target.value })} placeholder="Team-ID" className="w-full px-3 py-2 text-sm bg-white/50 dark:bg-slate-800/50 border rounded-xl" />
                    )}
                    <input type="number" value={budgets[p.id] || ''} onChange={(e) => saveBudget(p.id, e.target.value)} placeholder="Budget $" className="w-full px-3 py-2 text-sm bg-white/50 dark:bg-slate-800/50 border rounded-xl" />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mb-10">
            {usage.map((u) => {
              const budget = budgets[u.id] || 0
              const pct = budget > 0 && u.spent ? Math.min(100, (u.spent / budget) * 100) : 0
              const remaining = budget > 0 ? Math.max(0, budget - (u.spent || 0)) : null
              const isHigh = pct >= 80
              const forecast = forecasts[u.id]
              return (
                <div key={u.id} className={`glass rounded-3xl shadow-xl p-5 card-hover border border-white/20 dark:border-slate-700/50 ${u.glow}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-2.5 h-2.5 rounded-full ${u.bg} shadow`} />
                      <h3 className="font-semibold text-sm">{u.name}</h3>
                    </div>
                    {errors[u.id] && <AlertCircle className="w-4 h-4 text-red-500" />}
                  </div>
                  {errors[u.id] && <p className="text-xs text-red-500 mb-2 line-clamp-2">{errors[u.id]}</p>}
                  {u.id === 'ollama' ? (
                    <div className="space-y-2 text-sm">
                      <p className="flex items-center gap-1"><Zap className="w-3 h-3" /> Status: <span className={u.status === 'online' ? 'text-green-500' : 'text-red-500'}>{u.status || 'offline'}</span></p>
                      <p>Modelle: {u.models || 0}</p>
                      <p>Laufend: {u.running || 0}</p>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-1 mb-4">
                        <div className="flex justify-between items-end">
                          <span className="text-xs text-slate-500">Übrig</span>
                          <span className={`text-2xl font-bold ${isHigh ? 'text-red-500' : 'text-emerald-500'}`}>{remaining !== null ? `$${remaining.toFixed(2)}` : '–'}</span>
                        </div>
                        <div className="flex justify-between text-xs"><span className="text-slate-500">Verbraucht</span><span>${u.spent?.toFixed(2) || '0.00'}</span></div>
                        {budget > 0 && <div className="flex justify-between text-xs text-slate-500"><span>Budget</span><span>${budget}</span></div>}
                        {forecast && <div className="flex justify-between text-xs text-indigo-500"><span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Prognose</span><span>${forecast.projected?.toFixed(0)}</span></div>}
                      </div>
                      <div className="w-full bg-slate-200/70 dark:bg-slate-700/50 rounded-full h-2.5 overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-700 ${isHigh ? 'bg-gradient-to-r from-red-500 to-rose-600' : 'bg-gradient-to-r from-indigo-500 to-purple-600'}`} style={{ width: `${pct}%` }} />
                      </div>
                    </>
                  )}
                  <p className="text-[10px] text-slate-400 mt-2">Aktualisiert: {u.lastUpdated ? new Date(u.lastUpdated).toLocaleTimeString() : '–'}</p>
                </div>
              )
            })}
          </div>

          <div className="glass rounded-3xl shadow-2xl p-6 border border-white/20 dark:border-slate-700/50 mb-8">
            <h2 className="text-xl font-semibold mb-4">Verbrauchstrend (letzte 14 Tage)</h2>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.1} />
                  <XAxis dataKey="day" stroke="currentColor" strokeOpacity={0.5} fontSize={12} />
                  <YAxis stroke="currentColor" strokeOpacity={0.5} fontSize={12} />
                  <Tooltip contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: 'none', borderRadius: '12px', color: '#fff' }} />
                  <Legend />
                  {allProviders.filter(p => p.id !== 'ollama').slice(0, 8).map(p => (
                    <Line key={p.id} type="monotone" dataKey={p.id} stroke={p.color} strokeWidth={2} name={p.name.split(' ')[0]} dot={false} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-slate-500 py-12">Noch keine historischen Daten.</p>
            )}
          </div>
        </>
      )}

      {tab === 'remote' && (
        <div>
          <div className="glass rounded-3xl p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Server className="w-5 h-5" /> Remote AI-Server hinzufügen</h2>
            <p className="text-sm text-slate-500 mb-4">Ollama-Port (Standard 11434) + optional SSH für GPU/CPU/RAM und Prozesse. Passwort oder Key-Pfad.</p>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 mb-3">
              <input value={newServer.name} onChange={e => setNewServer({ ...newServer, name: e.target.value })} placeholder="Name (z.B. Home-Server)" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
              <input value={newServer.host} onChange={e => setNewServer({ ...newServer, host: e.target.value })} placeholder="Host / IP" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
              <input type="number" value={newServer.port} onChange={e => setNewServer({ ...newServer, port: parseInt(e.target.value) || 11434 })} placeholder="Ollama-Port" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
              <input value={newServer.sshUser} onChange={e => setNewServer({ ...newServer, sshUser: e.target.value })} placeholder="SSH User (optional)" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
              <input type="password" value={newServer.sshPassword} onChange={e => setNewServer({ ...newServer, sshPassword: e.target.value })} placeholder="SSH Passwort (optional)" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
              <input value={newServer.sshKey} onChange={e => setNewServer({ ...newServer, sshKey: e.target.value })} placeholder="SSH Key-Pfad (optional)" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
            </div>
            <button onClick={addServer} className="px-5 py-2.5 bg-indigo-500 text-white rounded-2xl flex items-center gap-2 hover:bg-indigo-600">
              <Plus className="w-4 h-4" /> Hinzufügen
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {servers.map(srv => {
              const st = serverStatus[srv.id] || {}
              const online = st.online || st.sshOk
              return (
                <div key={srv.id} className="glass rounded-3xl p-6 shadow-xl">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg flex items-center gap-2">
                        <Server className="w-5 h-5" /> {srv.name}
                      </h3>
                      <p className="text-sm text-slate-500">{srv.host}:{srv.port} {srv.sshUser && `· SSH: ${srv.sshUser}`}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${online ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                        {online ? 'Online' : 'Offline'}
                      </span>
                      <button onClick={() => removeServer(srv.id)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {(st.error || st.sshError) && <p className="text-xs text-red-500 mb-3">{st.error || st.sshError}</p>}

                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div className="flex items-center gap-2"><Cpu className="w-4 h-4 text-indigo-500" /> Modelle: <strong>{st.models || 0}</strong></div>
                    <div className="flex items-center gap-2"><Zap className="w-4 h-4 text-amber-500" /> Laufend: <strong>{st.running || 0}</strong></div>
                    {st.ram && <div className="flex items-center gap-2"><HardDrive className="w-4 h-4 text-emerald-500" /> RAM: <strong>{st.ram.percent}%</strong> ({st.ram.used}/{st.ram.total} MB)</div>}
                    {st.cpu && <div className="flex items-center gap-2"><Activity className="w-4 h-4 text-blue-500" /> Load: <strong>{st.cpu.load1}</strong></div>}
                  </div>

                  {st.gpus && st.gpus.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-medium mb-2">GPUs (nvidia-smi):</p>
                      {st.gpus.map((g: any, i: number) => (
                        <div key={i} className="bg-white/30 dark:bg-slate-800/40 px-3 py-2 rounded-lg mb-1 text-sm">
                          <div className="flex justify-between"><span>{g.name}</span><span>{g.utilization}% Util</span></div>
                          <div className="text-xs text-slate-500">VRAM: {g.memoryUsed} / {g.memoryTotal} MB</div>
                          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 mt-1"><div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${g.utilization}%` }} /></div>
                        </div>
                      ))}
                    </div>
                  )}

                  {st.runningList && st.runningList.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-medium mb-2">Laufende Modelle (Ollama):</p>
                      <ul className="space-y-1 text-sm">
                        {st.runningList.map((m: any, i: number) => (
                          <li key={i} className="flex justify-between bg-white/30 dark:bg-slate-800/40 px-3 py-1.5 rounded-lg">
                            <span>{m.name}</span>
                            <span className="text-slate-500">{formatBytes(m.size_vram || m.size || 0)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {st.processes && st.processes.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2 flex items-center gap-1"><Terminal className="w-4 h-4" /> KI-Prozesse:</p>
                      <ul className="space-y-1 text-xs">
                        {st.processes.map((p: any, i: number) => (
                          <li key={i} className="bg-white/20 dark:bg-slate-800/30 px-2 py-1 rounded truncate" title={p.cmd}>
                            {p.cmd} <span className="text-slate-500">({p.cpu}% CPU)</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <p className="text-[10px] text-slate-400 mt-3">Letztes Update: {st.lastUpdated ? new Date(st.lastUpdated).toLocaleTimeString() : '–'}</p>
                </div>
              )
            })}

            {servers.length === 0 && (
              <div className="col-span-full text-center py-16 text-slate-500">
                <Server className="w-12 h-12 mx-auto mb-3 opacity-40" />
                <p>Noch keine Remote-Server hinterlegt.</p>
                <p className="text-sm">Füge oben einen Server hinzu. SSH ist optional für GPU-/System-Infos.</p>
              </div>
            )}
          </div>
        </div>
      )}

      <footer className="mt-10 text-center text-sm text-slate-500">
        AI Usage Hub · Lokal-first · Remote + SSH Monitoring · GPU · Ollama · Prognosen
      </footer>
    </div>
  )
}
