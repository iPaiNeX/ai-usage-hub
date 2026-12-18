import { useState, useEffect, useMemo } from 'react'
import { Settings, RefreshCw, Activity, Moon, Sun, Download, AlertCircle, Zap, TrendingUp, Server, Plus, Trash2, Cpu, HardDrive, Terminal, Lock, Shield, Network, Upload, Users, UserPlus, Crown, Eye, User, FolderOpen, Pin } from 'lucide-react'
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
type TeamMember = { id: string; name: string; email: string; role: string; joined: string }
type Team = { id: string; name: string; created: string; inviteCode: string; members: TeamMember[] }

export default function App() {
  const [tab, setTab] = useState<'dashboard' | 'remote' | 'security' | 'team' | 'projects'>('dashboard')
  const [locked, setLocked] = useState(false)
  const [password, setPassword] = useState('')
  const [keys, setKeys] = useState<Record<string, string>>({})
  const [orgKeys, setOrgKeys] = useState<Record<string, string>>({})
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
  const [security, setSecurity] = useState<any>({})
  const [network, setNetwork] = useState<any>({})
  const [servers, setServers] = useState<RemoteServer[]>([])
  const [serverStatus, setServerStatus] = useState<Record<string, any>>({})
  const [newServer, setNewServer] = useState({ name: '', host: '', port: 11434, sshUser: '', sshPassword: '', sshKey: '' })
  const [newPassword, setNewPassword] = useState('')
  const [autoLock, setAutoLock] = useState(5)
  const [alwaysOnTop, setAlwaysOnTop] = useState(false)

  const [teams, setTeams] = useState<Team[]>([])
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null)
  const [newTeamName, setNewTeamName] = useState('')
  const [newMember, setNewMember] = useState({ name: '', email: '', role: 'member' })
  const [syncSettings, setSyncSettings] = useState({ url: '', token: '' })
  const [syncStatus, setSyncStatus] = useState('')

  const [projects, setProjects] = useState<any[]>([])
  const [newProject, setNewProject] = useState('')

  useEffect(() => {
    const init = async () => {
      const sec = await window.api?.getSecuritySettings()
      setSecurity(sec || {})
      setAlwaysOnTop(!!sec?.alwaysOnTop)
      if (sec?.hasMasterPassword) setLocked(true)

      const k = await window.api?.getKeys() || {}
      setKeys(k)
      const ok = await window.api?.getOrgKeys() || {}
      setOrgKeys(ok)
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
      const net = await window.api?.getNetworkStatus()
      setNetwork(net || {})

      const t = await window.api?.getTeams() || []
      setTeams(t)
      if (t.length > 0) setSelectedTeam(t[0].id)

      const ss = await window.api?.getSyncSettings()
      setSyncSettings(ss || { url: '', token: '' })

      const p = await window.api?.getProjects() || []
      setProjects(p)

      if (!sec?.hasMasterPassword) {
        refreshAll(k)
        refreshRemotes(remote)
      }
    }
    init()
    window.api?.onRefresh(() => { if (!locked) { refreshAll(); refreshRemotes() } })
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
      refreshRemotes()
    } else alert('Falsches Passwort')
  }

  const setMaster = async () => {
    if (newPassword.length < 6) return alert('Mindestens 6 Zeichen')
    await window.api?.setMasterPassword(newPassword)
    setSecurity({ ...security, hasMasterPassword: true })
    setNewPassword('')
    alert('Master-Passwort gesetzt. App wird beim nächsten Start gesperrt.')
  }

  const refreshAll = async (currentKeys = keys) => {
    if (locked) return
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
    if (locked) return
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
    const updated = [...servers, { id, name: newServer.name, host: newServer.host, port: newServer.port || 11434, type: 'ollama', sshUser: newServer.sshUser || undefined, sshPassword: newServer.sshPassword || undefined, sshKey: newServer.sshKey || undefined }]
    setServers(updated)
    await window.api?.saveRemoteServers(updated)
    setNewServer({ name: '', host: '', port: 11434, sshUser: '', sshPassword: '', sshKey: '' })
    refreshRemotes(updated)
  }

  const removeServer = async (id: string) => {
    const updated = servers.filter(s => s.id !== id)
    setServers(updated)
    await window.api?.saveRemoteServers(updated)
  }

  const createTeam = async () => {
    if (!newTeamName.trim()) return
    const updated = await window.api?.createTeam(newTeamName.trim())
    setTeams(updated || [])
    setNewTeamName('')
    if (updated?.length) setSelectedTeam(updated[updated.length - 1].id)
  }

  const addMember = async () => {
    if (!selectedTeam || !newMember.name) return
    const updated = await window.api?.addTeamMember({ teamId: selectedTeam, ...newMember })
    setTeams(updated || [])
    setNewMember({ name: '', email: '', role: 'member' })
  }

  const changeRole = async (memberId: string, role: string) => {
    if (!selectedTeam) return
    const updated = await window.api?.updateTeamMember({ teamId: selectedTeam, memberId, role })
    setTeams(updated || [])
  }

  const removeMember = async (memberId: string) => {
    if (!selectedTeam) return
    const updated = await window.api?.removeTeamMember({ teamId: selectedTeam, memberId })
    setTeams(updated || [])
  }

  const saveKey = (provider: string, value: string) => {
    const newKeys = { ...keys, [provider]: value }
    setKeys(newKeys)
    window.api?.saveKeys(newKeys)
  }

  const saveOrgKey = (provider: string, value: string) => {
    const newKeys = { ...orgKeys, [provider]: value }
    setOrgKeys(newKeys)
    window.api?.saveOrgKeys(newKeys)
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

  const saveAutoLock = async (val: number) => {
    setAutoLock(val)
    await window.api?.saveSecuritySettings({ autoLockMinutes: val })
  }

  const toggleAlwaysOnTop = async () => {
    const next = !alwaysOnTop
    setAlwaysOnTop(next)
    await window.api?.saveSecuritySettings({ alwaysOnTop: next })
  }

  const saveSync = async () => {
    await window.api?.saveSyncSettings(syncSettings)
    setSyncStatus('Gespeichert')
  }

  const doSyncPull = async () => {
    setSyncStatus('Pull...')
    const res = await window.api?.syncPull()
    setSyncStatus(res?.success ? 'Pull erfolgreich' : res?.error || 'Fehler')
    if (res?.teams) setTeams(res.teams)
  }

  const doSyncPush = async () => {
    setSyncStatus('Push...')
    const res = await window.api?.syncPush()
    setSyncStatus(res?.success ? 'Push erfolgreich' : res?.error || 'Fehler')
  }

  const addProject = async () => {
    if (!newProject.trim()) return
    const updated = [...projects, { id: Date.now().toString(), name: newProject.trim() }]
    setProjects(updated)
    await window.api?.saveProjects(updated)
    setNewProject('')
  }

  const exportSettings = async () => {
    const json = await window.api?.exportSettings()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'ai-usage-hub-settings.json'
    a.click()
  }

  const importSettings = async () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async (e: any) => {
      const file = e.target.files[0]
      const text = await file.text()
      const res = await window.api?.importSettings(text)
      if (res?.success) { alert('Import erfolgreich. Bitte neu laden.'); location.reload() }
      else alert('Import fehlgeschlagen')
    }
    input.click()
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

  const currentTeam = teams.find(t => t.id === selectedTeam)

  if (locked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-950 text-white">
        <div className="glass p-10 rounded-3xl text-center max-w-md w-full">
          <Lock className="w-12 h-12 mx-auto mb-4 text-indigo-400" />
          <h1 className="text-2xl font-bold mb-2">AI Usage Hub gesperrt</h1>
          <p className="text-slate-400 mb-6">Master-Passwort eingeben</p>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && unlock()} className="w-full px-4 py-3 bg-slate-800 rounded-2xl mb-4 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Passwort" autoFocus />
          <button onClick={unlock} className="w-full py-3 bg-indigo-500 rounded-2xl font-medium hover:bg-indigo-600">Entsperren</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-slate-50 via-white to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-500">
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/20"><Activity className="w-8 h-8 text-indigo-500" /></div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">AI Usage Hub</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setDark(!dark)} className="p-2.5 glass rounded-2xl shadow-lg">{dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}</button>
          <button onClick={exportCSV} className="p-2.5 glass rounded-2xl shadow-lg"><Download className="w-5 h-5" /></button>
          <button onClick={() => { refreshAll(); refreshRemotes() }} className="flex items-center gap-2 px-4 py-2.5 glass rounded-2xl shadow-lg"><RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Aktualisieren</button>
          <button onClick={() => setShowSettings(!showSettings)} className="p-2.5 glass rounded-2xl shadow-lg"><Settings className="w-5 h-5" /></button>
        </div>
      </header>

      <div className="flex gap-2 mb-8 flex-wrap">
        <button onClick={() => setTab('dashboard')} className={`px-5 py-2.5 rounded-2xl font-medium transition ${tab === 'dashboard' ? 'bg-indigo-500 text-white shadow-lg' : 'glass'}`}>Dashboard</button>
        <button onClick={() => setTab('remote')} className={`px-5 py-2.5 rounded-2xl font-medium transition flex items-center gap-2 ${tab === 'remote' ? 'bg-indigo-500 text-white shadow-lg' : 'glass'}`}><Server className="w-4 h-4" /> Remote</button>
        <button onClick={() => setTab('team')} className={`px-5 py-2.5 rounded-2xl font-medium transition flex items-center gap-2 ${tab === 'team' ? 'bg-indigo-500 text-white shadow-lg' : 'glass'}`}><Users className="w-4 h-4" /> Team</button>
        <button onClick={() => setTab('projects')} className={`px-5 py-2.5 rounded-2xl font-medium transition flex items-center gap-2 ${tab === 'projects' ? 'bg-indigo-500 text-white shadow-lg' : 'glass'}`}><FolderOpen className="w-4 h-4" /> Projekte</button>
        <button onClick={() => setTab('security')} className={`px-5 py-2.5 rounded-2xl font-medium transition flex items-center gap-2 ${tab === 'security' ? 'bg-indigo-500 text-white shadow-lg' : 'glass'}`}><Shield className="w-4 h-4" /> Sicherheit</button>
      </div>

      {tab === 'dashboard' && (
        <>
          <div className="grid gap-4 md:grid-cols-3 mb-8">
            <div className="glass rounded-2xl p-6 text-center"><p className="text-sm text-slate-500 mb-1">Gesamt verbraucht</p><p className="text-3xl font-bold text-indigo-500">${totalSpent.toFixed(2)}</p></div>
            <div className="glass rounded-2xl p-6 text-center"><p className="text-sm text-slate-500 mb-1">Gesamt-Budget</p><p className="text-3xl font-bold">${totalBudget.toFixed(2)}</p></div>
            <div className="glass rounded-2xl p-6 text-center"><p className="text-sm text-slate-500 mb-1">Noch übrig</p><p className={`text-3xl font-bold ${totalRemaining !== null && totalRemaining < totalBudget * 0.2 ? 'text-red-500' : 'text-emerald-500'}`}>{totalRemaining !== null ? `$${totalRemaining.toFixed(2)}` : '–'}</p></div>
          </div>
          {showSettings && (
            <div className="mb-8 p-6 glass rounded-3xl shadow-2xl">
              <h2 className="text-xl font-semibold mb-4">Einstellungen</h2>
              <div className="mb-6 flex items-center gap-4">
                <div><label className="block text-sm mb-1">Auto-Refresh (Minuten)</label><input type="number" value={refreshMinutes} onChange={e => saveRefresh(parseInt(e.target.value) || 0)} className="w-32 px-3 py-2 bg-white/50 dark:bg-slate-800/50 rounded-xl" /></div>
                <button onClick={toggleAlwaysOnTop} className={`px-4 py-2 rounded-xl flex items-center gap-2 ${alwaysOnTop ? 'bg-indigo-500 text-white' : 'glass'}`}><Pin className="w-4 h-4" /> Always on Top</button>
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {allProviders.map(p => (
                  <div key={p.id} className="space-y-3">
                    <h3 className="font-medium flex items-center gap-2 text-sm"><div className={`w-2 h-2 rounded-full ${p.bg}`} />{p.name}</h3>
                    {p.id !== 'ollama' && (
                      <>
                        <input type="password" value={keys[p.id] || ''} onChange={e => saveKey(p.id, e.target.value)} placeholder="Persönlicher Key" className="w-full px-3 py-2 text-sm bg-white/50 dark:bg-slate-800/50 border rounded-xl" />
                        <input type="password" value={orgKeys[p.id] || ''} onChange={e => saveOrgKey(p.id, e.target.value)} placeholder="Org-/Admin-Key" className="w-full px-3 py-2 text-sm bg-white/50 dark:bg-slate-800/50 border rounded-xl" />
                      </>
                    )}
                    {p.id === 'xai' && <input value={teamIds[p.id] || ''} onChange={e => setTeamIds({ ...teamIds, [p.id]: e.target.value })} placeholder="Team-ID" className="w-full px-3 py-2 text-sm bg-white/50 dark:bg-slate-800/50 border rounded-xl" />}
                    <input type="number" value={budgets[p.id] || ''} onChange={e => saveBudget(p.id, e.target.value)} placeholder="Budget $" className="w-full px-3 py-2 text-sm bg-white/50 dark:bg-slate-800/50 border rounded-xl" />
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mb-10">
            {usage.map(u => {
              const budget = budgets[u.id] || 0
              const pct = budget > 0 && u.spent ? Math.min(100, (u.spent / budget) * 100) : 0
              const remaining = budget > 0 ? Math.max(0, budget - (u.spent || 0)) : null
              const isHigh = pct >= 80
              const forecast = forecasts[u.id]
              return (
                <div key={u.id} className={`glass rounded-3xl shadow-xl p-5 card-hover border ${u.glow}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2"><div className={`w-2.5 h-2.5 rounded-full ${u.bg}`} /><h3 className="font-semibold text-sm">{u.name}</h3></div>
                    {errors[u.id] && <AlertCircle className="w-4 h-4 text-red-500" />}
                  </div>
                  {errors[u.id] && <p className="text-xs text-red-500 mb-2 line-clamp-2">{errors[u.id]}</p>}
                  {u.isOrganization && u.memberCount > 0 && (
                    <div className="mb-3 text-xs">
                      <p className="flex items-center gap-1 text-indigo-500 font-medium"><Users className="w-3 h-3" /> {u.memberCount} Mitglieder (Org)</p>
                      {u.members && u.members.length > 0 && (
                        <details className="mt-1">
                          <summary className="cursor-pointer text-slate-500">Liste anzeigen</summary>
                          <ul className="mt-1 max-h-32 overflow-y-auto text-[10px] space-y-0.5">
                            {u.members.slice(0, 20).map((m: any, i: number) => (
                              <li key={i} className="truncate">{m.email || m.name} <span className="text-slate-400">({m.role})</span></li>
                            ))}
                            {u.members.length > 20 && <li className="text-slate-400">+ {u.members.length - 20} weitere</li>}
                          </ul>
                        </details>
                      )}
                    </div>
                  )}
                  {u.id === 'ollama' ? (
                    <div className="space-y-2 text-sm"><p className="flex items-center gap-1"><Zap className="w-3 h-3" /> Status: <span className={u.status === 'online' ? 'text-green-500' : 'text-red-500'}>{u.status || 'offline'}</span></p><p>Modelle: {u.models || 0}</p><p>Laufend: {u.running || 0}</p></div>
                  ) : (
                    <>
                      <div className="space-y-1 mb-4">
                        <div className="flex justify-between items-end"><span className="text-xs text-slate-500">Übrig</span><span className={`text-2xl font-bold ${isHigh ? 'text-red-500' : 'text-emerald-500'}`}>{remaining !== null ? `$${remaining.toFixed(2)}` : '–'}</span></div>
                        <div className="flex justify-between text-xs"><span className="text-slate-500">Verbraucht</span><span>${u.spent?.toFixed(2) || '0.00'}</span></div>
                        {budget > 0 && <div className="flex justify-between text-xs text-slate-500"><span>Budget</span><span>${budget}</span></div>}
                        {forecast && <div className="flex justify-between text-xs text-indigo-500"><span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Prognose</span><span>${forecast.projected?.toFixed(0)}</span></div>}
                      </div>
                      <div className="w-full bg-slate-200/70 dark:bg-slate-700/50 rounded-full h-2.5 overflow-hidden"><div className={`h-full rounded-full transition-all duration-700 ${isHigh ? 'bg-gradient-to-r from-red-500 to-rose-600' : 'bg-gradient-to-r from-indigo-500 to-purple-600'}`} style={{ width: `${pct}%` }} /></div>
                    </>
                  )}
                  <p className="text-[10px] text-slate-400 mt-2">Aktualisiert: {u.lastUpdated ? new Date(u.lastUpdated).toLocaleTimeString() : '–'}</p>
                </div>
              )
            })}
          </div>
          <div className="glass rounded-3xl shadow-2xl p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Verbrauchstrend (letzte 14 Tage)</h2>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.1} />
                  <XAxis dataKey="day" stroke="currentColor" strokeOpacity={0.5} fontSize={12} />
                  <YAxis stroke="currentColor" strokeOpacity={0.5} fontSize={12} />
                  <Tooltip contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: 'none', borderRadius: '12px', color: '#fff' }} />
                  <Legend />
                  {allProviders.filter(p => p.id !== 'ollama').slice(0, 8).map(p => <Line key={p.id} type="monotone" dataKey={p.id} stroke={p.color} strokeWidth={2} name={p.name.split(' ')[0]} dot={false} />)}
                </LineChart>
              </ResponsiveContainer>
            ) : <p className="text-center text-slate-500 py-12">Noch keine historischen Daten.</p>}
          </div>
        </>
      )}

      {tab === 'team' && (
        <div>
          <div className="glass rounded-3xl p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Users className="w-5 h-5" /> Team & Enterprise</h2>
            <div className="mb-6 p-4 bg-indigo-500/5 rounded-2xl">
              <h3 className="font-medium mb-2">Cloudflare / Self-Hosted Sync</h3>
              <div className="grid gap-2 md:grid-cols-2 mb-3">
                <input value={syncSettings.url} onChange={e => setSyncSettings({ ...syncSettings, url: e.target.value })} placeholder="Worker-URL (z.B. https://...workers.dev)" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                <input value={syncSettings.token} onChange={e => setSyncSettings({ ...syncSettings, token: e.target.value })} placeholder="Team-Token / Invite-Code" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
              </div>
              <div className="flex gap-2 flex-wrap">
                <button onClick={saveSync} className="px-4 py-2 glass rounded-xl">Speichern</button>
                <button onClick={doSyncPull} className="px-4 py-2 bg-indigo-500 text-white rounded-xl">Pull</button>
                <button onClick={doSyncPush} className="px-4 py-2 bg-emerald-500 text-white rounded-xl">Push</button>
                {syncStatus && <span className="text-sm self-center text-slate-500">{syncStatus}</span>}
              </div>
            </div>
            <div className="flex gap-3 mb-6">
              <input value={newTeamName} onChange={e => setNewTeamName(e.target.value)} placeholder="Team-Name" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl flex-1" />
              <button onClick={createTeam} className="px-5 py-2.5 bg-indigo-500 text-white rounded-2xl flex items-center gap-2"><Plus className="w-4 h-4" /> Team erstellen</button>
            </div>
            {teams.length > 0 && (
              <div className="flex gap-2 mb-4 flex-wrap">
                {teams.map(t => (
                  <button key={t.id} onClick={() => setSelectedTeam(t.id)} className={`px-4 py-2 rounded-2xl text-sm ${selectedTeam === t.id ? 'bg-indigo-500 text-white' : 'glass'}`}>{t.name}</button>
                ))}
              </div>
            )}
          </div>
          {currentTeam && (
            <div className="glass rounded-3xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">{currentTeam.name}</h3>
                <div className="text-sm text-slate-500">Invite-Code: <span className="font-mono font-bold text-indigo-500">{currentTeam.inviteCode}</span></div>
              </div>
              <div className="mb-6">
                <h4 className="font-medium mb-3 flex items-center gap-2"><UserPlus className="w-4 h-4" /> Mitglied hinzufügen</h4>
                <div className="grid gap-3 md:grid-cols-4">
                  <input value={newMember.name} onChange={e => setNewMember({ ...newMember, name: e.target.value })} placeholder="Name" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                  <input value={newMember.email} onChange={e => setNewMember({ ...newMember, email: e.target.value })} placeholder="E-Mail" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                  <select value={newMember.role} onChange={e => setNewMember({ ...newMember, role: e.target.value })} className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl">
                    <option value="admin">Admin</option>
                    <option value="member">Member</option>
                    <option value="viewer">Viewer</option>
                  </select>
                  <button onClick={addMember} className="px-5 py-2.5 bg-indigo-500 text-white rounded-2xl">Hinzufügen</button>
                </div>
              </div>
              <div>
                <h4 className="font-medium mb-3">Mitglieder ({currentTeam.members.length})</h4>
                <div className="space-y-2">
                  {currentTeam.members.map(m => (
                    <div key={m.id} className="flex items-center justify-between bg-white/30 dark:bg-slate-800/40 px-4 py-3 rounded-2xl">
                      <div className="flex items-center gap-3">
                        {m.role === 'owner' && <Crown className="w-4 h-4 text-amber-500" />}
                        {m.role === 'admin' && <Shield className="w-4 h-4 text-indigo-500" />}
                        {m.role === 'member' && <User className="w-4 h-4 text-slate-500" />}
                        {m.role === 'viewer' && <Eye className="w-4 h-4 text-slate-400" />}
                        <div>
                          <p className="font-medium">{m.name}</p>
                          {m.email && <p className="text-xs text-slate-500">{m.email}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {m.role !== 'owner' && (
                          <>
                            <select value={m.role} onChange={e => changeRole(m.id, e.target.value)} className="text-sm px-2 py-1 bg-white/50 dark:bg-slate-800/50 rounded-lg">
                              <option value="admin">Admin</option>
                              <option value="member">Member</option>
                              <option value="viewer">Viewer</option>
                            </select>
                            <button onClick={() => removeMember(m.id)} className="p-1.5 text-red-500"><Trash2 className="w-4 h-4" /></button>
                          </>
                        )}
                        {m.role === 'owner' && <span className="text-xs text-amber-500 font-medium">Owner</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'projects' && (
        <div className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><FolderOpen className="w-5 h-5" /> Projekte & Tags</h2>
          <p className="text-sm text-slate-500 mb-4">Verbrauch kann manuell Projekten zugeordnet werden (in History gespeichert).</p>
          <div className="flex gap-3 mb-6">
            <input value={newProject} onChange={e => setNewProject(e.target.value)} placeholder="Neues Projekt" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl flex-1" />
            <button onClick={addProject} className="px-5 py-2.5 bg-indigo-500 text-white rounded-2xl">Hinzufügen</button>
          </div>
          <div className="space-y-2">
            {projects.map(p => (
              <div key={p.id} className="flex items-center justify-between bg-white/30 dark:bg-slate-800/40 px-4 py-3 rounded-2xl">
                <span>{p.name}</span>
                <button onClick={() => { const u = projects.filter(x => x.id !== p.id); setProjects(u); window.api?.saveProjects(u) }} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
            {projects.length === 0 && <p className="text-slate-500 text-center py-8">Keine Projekte.</p>}
          </div>
        </div>
      )}

      {tab === 'remote' && (
        <div>
          <div className="glass rounded-3xl p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Server className="w-5 h-5" /> Remote AI-Server</h2>
            <p className="text-sm text-slate-500 mb-4">Ollama + optional SSH. Funktioniert auch über Tailscale- oder Cloudflare-Tunnel-Hostnamen.</p>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 mb-3">
              <input value={newServer.name} onChange={e => setNewServer({ ...newServer, name: e.target.value })} placeholder="Name" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
              <input value={newServer.host} onChange={e => setNewServer({ ...newServer, host: e.target.value })} placeholder="Host / IP / Tailscale-Name" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
              <input type="number" value={newServer.port} onChange={e => setNewServer({ ...newServer, port: parseInt(e.target.value) || 11434 })} placeholder="Port" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
              <input value={newServer.sshUser} onChange={e => setNewServer({ ...newServer, sshUser: e.target.value })} placeholder="SSH User" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
              <input type="password" value={newServer.sshPassword} onChange={e => setNewServer({ ...newServer, sshPassword: e.target.value })} placeholder="SSH Passwort" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
              <input value={newServer.sshKey} onChange={e => setNewServer({ ...newServer, sshKey: e.target.value })} placeholder="SSH Key-Pfad" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
            </div>
            <button onClick={addServer} className="px-5 py-2.5 bg-indigo-500 text-white rounded-2xl flex items-center gap-2"><Plus className="w-4 h-4" /> Hinzufügen</button>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {servers.map(srv => {
              const st = serverStatus[srv.id] || {}
              const online = st.online || st.sshOk
              return (
                <div key={srv.id} className="glass rounded-3xl p-6 shadow-xl">
                  <div className="flex items-center justify-between mb-4">
                    <div><h3 className="font-semibold text-lg flex items-center gap-2"><Server className="w-5 h-5" /> {srv.name}</h3><p className="text-sm text-slate-500">{srv.host}:{srv.port}</p></div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${online ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>{online ? 'Online' : 'Offline'}</span>
                      <button onClick={() => removeServer(srv.id)} className="p-1.5 text-red-500"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                  {(st.error || st.sshError) && <p className="text-xs text-red-500 mb-3">{st.error || st.sshError}</p>}
                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div className="flex items-center gap-2"><Cpu className="w-4 h-4" /> Modelle: <strong>{st.models || 0}</strong></div>
                    <div className="flex items-center gap-2"><Zap className="w-4 h-4" /> Laufend: <strong>{st.running || 0}</strong></div>
                    {st.ram && <div className="flex items-center gap-2"><HardDrive className="w-4 h-4" /> RAM: <strong>{st.ram.percent}%</strong></div>}
                    {st.cpu && <div className="flex items-center gap-2"><Activity className="w-4 h-4" /> Load: <strong>{st.cpu.load1}</strong></div>}
                  </div>
                  {st.gpus?.length > 0 && <div className="mb-4"><p className="text-sm font-medium mb-2">GPUs</p>{st.gpus.map((g: any, i: number) => <div key={i} className="bg-white/30 dark:bg-slate-800/40 px-3 py-2 rounded-lg mb-1 text-sm"><div className="flex justify-between"><span>{g.name}</span><span>{g.utilization}%</span></div><div className="text-xs text-slate-500">VRAM {g.memoryUsed}/{g.memoryTotal} MB</div></div>)}</div>}
                  {st.runningList?.length > 0 && <div className="mb-4"><p className="text-sm font-medium mb-2">Laufende Modelle</p><ul className="space-y-1 text-sm">{st.runningList.map((m: any, i: number) => <li key={i} className="flex justify-between bg-white/30 dark:bg-slate-800/40 px-3 py-1.5 rounded-lg"><span>{m.name}</span><span className="text-slate-500">{formatBytes(m.size_vram || m.size || 0)}</span></li>)}</ul></div>}
                  {st.processes?.length > 0 && <div><p className="text-sm font-medium mb-2 flex items-center gap-1"><Terminal className="w-4 h-4" /> Prozesse</p><ul className="space-y-1 text-xs">{st.processes.map((p: any, i: number) => <li key={i} className="bg-white/20 dark:bg-slate-800/30 px-2 py-1 rounded truncate">{p.cmd}</li>)}</ul></div>}
                  <p className="text-[10px] text-slate-400 mt-3">Update: {st.lastUpdated ? new Date(st.lastUpdated).toLocaleTimeString() : '–'}</p>
                </div>
              )
            })}
            {servers.length === 0 && <div className="col-span-full text-center py-16 text-slate-500"><Server className="w-12 h-12 mx-auto mb-3 opacity-40" /><p>Keine Server hinterlegt.</p></div>}
          </div>
        </div>
      )}

      {tab === 'security' && (
        <div className="space-y-8">
          <div className="glass rounded-3xl p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Shield className="w-5 h-5" /> Sicherheit</h2>
            <div className="space-y-4">
              {!security.hasMasterPassword ? (
                <div>
                  <p className="text-sm text-slate-500 mb-2">Master-Passwort setzen (verschlüsselt alle Keys und SSH-Daten lokal)</p>
                  <div className="flex gap-2">
                    <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Neues Passwort" className="px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl flex-1" />
                    <button onClick={setMaster} className="px-5 py-2.5 bg-indigo-500 text-white rounded-2xl">Setzen</button>
                  </div>
                </div>
              ) : (
                <p className="text-green-500 flex items-center gap-2"><Lock className="w-4 h-4" /> Master-Passwort ist aktiv. Alle sensiblen Daten sind verschlüsselt.</p>
              )}
              <div>
                <label className="block text-sm mb-1">Auto-Lock nach Minuten (0 = aus)</label>
                <input type="number" value={autoLock} onChange={e => saveAutoLock(parseInt(e.target.value) || 0)} className="w-32 px-3 py-2 bg-white/50 dark:bg-slate-800/50 rounded-xl" />
              </div>
              <button onClick={toggleAlwaysOnTop} className={`px-4 py-2 rounded-xl flex items-center gap-2 ${alwaysOnTop ? 'bg-indigo-500 text-white' : 'glass'}`}><Pin className="w-4 h-4" /> Always on Top {alwaysOnTop ? 'an' : 'aus'}</button>
            </div>
          </div>
          <div className="glass rounded-3xl p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Network className="w-5 h-5" /> Netzwerk & VPN</h2>
            <div className="grid gap-4 md:grid-cols-3">
              <div className={`p-4 rounded-2xl ${network.tailscale ? 'bg-green-500/10' : 'bg-slate-500/10'}`}><p className="font-medium">Tailscale</p><p className={network.tailscale ? 'text-green-500' : 'text-slate-500'}>{network.tailscale ? 'Aktiv' : 'Nicht erkannt'}</p></div>
              <div className={`p-4 rounded-2xl ${network.cloudflareWarp ? 'bg-orange-500/10' : 'bg-slate-500/10'}`}><p className="font-medium">Cloudflare WARP</p><p className={network.cloudflareWarp ? 'text-orange-500' : 'text-slate-500'}>{network.cloudflareWarp ? 'Verbunden' : 'Nicht aktiv'}</p></div>
              <div className={`p-4 rounded-2xl ${network.vpnActive ? 'bg-blue-500/10' : 'bg-slate-500/10'}`}><p className="font-medium">VPN / Tunnel</p><p className={network.vpnActive ? 'text-blue-500' : 'text-slate-500'}>{network.vpnActive ? 'Erkannt' : 'Kein Interface'}</p></div>
            </div>
          </div>
          <div className="glass rounded-3xl p-6">
            <h2 className="text-xl font-semibold mb-4">Einstellungen exportieren / importieren</h2>
            <div className="flex gap-3">
              <button onClick={exportSettings} className="px-5 py-2.5 glass rounded-2xl flex items-center gap-2"><Download className="w-4 h-4" /> Export</button>
              <button onClick={importSettings} className="px-5 py-2.5 glass rounded-2xl flex items-center gap-2"><Upload className="w-4 h-4" /> Import</button>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-10 text-center text-sm text-slate-500">
        AI Usage Hub · Multi-Keys · Projekte · Sync · Always-on-top · Team · Remote
      </footer>
    </div>
  )
}
