import { useState, useEffect, useMemo } from 'react'
import { Settings, RefreshCw, Activity, Moon, Sun, Download, AlertCircle, Zap, TrendingUp, Server, Plus, Trash2, Cpu, HardDrive, Terminal, Lock, Shield, Network, Upload, Users, UserPlus, Crown, Eye, User, FolderOpen, Pin, Bot, MessageSquare, Send, Edit3, Copy, X } from 'lucide-react'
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
  { id: 'ollama', name: 'Ollama (lokal)', color: '#22c55e', bg: 'bg-green-600', glow: 'shadow-green-600/20' },
]

const agentTemplates = [
  { name: 'Researcher', systemPrompt: 'Du bist ein gründlicher Recherche-Assistent. Antworte präzise, mit Quellenangaben wo möglich und strukturiere die Antwort klar.' },
  { name: 'Coder', systemPrompt: 'Du bist ein erfahrener Software-Entwickler. Schreibe sauberen, kommentierten Code und erkläre deine Entscheidungen.' },
  { name: 'Analyst', systemPrompt: 'Du bist ein Daten- und Business-Analyst. Analysiere Informationen kritisch und gib klare Handlungsempfehlungen.' },
  { name: 'Writer', systemPrompt: 'Du bist ein kreativer Schreibassistent. Schreibe klar, überzeugend und passend zum gewünschten Stil.' },
]

export default function App() {
  const [tab, setTab] = useState<'dashboard' | 'remote' | 'security' | 'team' | 'projects' | 'agents'>('dashboard')
  const [locked, setLocked] = useState(false)
  const [password, setPassword] = useState('')
  const [keys, setKeys] = useState<Record<string, string>>({})
  const [orgKeys, setOrgKeys] = useState<Record<string, string>>({})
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
  const [servers, setServers] = useState<any[]>([])
  const [teams, setTeams] = useState<any[]>([])
  const [projects, setProjects] = useState<any[]>([])

  // Agents
  const [agents, setAgents] = useState<any[]>([])
  const [selectedAgent, setSelectedAgent] = useState<any>(null)
  const [editingAgent, setEditingAgent] = useState<any>(null)
  const [newAgent, setNewAgent] = useState({ name: '', systemPrompt: '', provider: 'openai', model: 'gpt-4o-mini' })
  const [agentPrompt, setAgentPrompt] = useState('')
  const [agentResponse, setAgentResponse] = useState('')
  const [agentLoading, setAgentLoading] = useState(false)
  const [sessions, setSessions] = useState<any>({})

  useEffect(() => {
    const init = async () => {
      const sec = await window.api?.getSecuritySettings()
      setSecurity(sec || {})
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

      const remote = await window.api?.getRemoteServers() || []
      setServers(remote)
      const t = await window.api?.getTeams() || []
      setTeams(t)
      const p = await window.api?.getProjects() || []
      setProjects(p)

      const a = await window.api?.getAgents() || []
      setAgents(a)
      const s = await window.api?.getAgentSessions() || {}
      setSessions(s)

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
    setLoading(false)
  }

  const saveAgent = async () => {
    if (!newAgent.name.trim()) return
    const agent = { ...newAgent, id: Date.now().toString() }
    const updated = [...agents, agent]
    setAgents(updated)
    await window.api?.saveAgents(updated)
    setNewAgent({ name: '', systemPrompt: '', provider: 'openai', model: 'gpt-4o-mini' })
    setSelectedAgent(agent)
  }

  const updateAgent = async () => {
    if (!editingAgent) return
    const updated = agents.map(a => a.id === editingAgent.id ? editingAgent : a)
    setAgents(updated)
    await window.api?.saveAgents(updated)
    if (selectedAgent?.id === editingAgent.id) setSelectedAgent(editingAgent)
    setEditingAgent(null)
  }

  const duplicateAgent = async (agent: any) => {
    const copy = { ...agent, id: Date.now().toString(), name: agent.name + ' (Kopie)' }
    const updated = [...agents, copy]
    setAgents(updated)
    await window.api?.saveAgents(updated)
  }

  const clearSession = async (agentId: string) => {
    const updated = { ...sessions }
    delete updated[agentId]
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
    })
    setAgentLoading(false)
    if (res?.success) {
      setAgentResponse(res.response)
      const updatedSessions = await window.api?.getAgentSessions() || {}
      setSessions(updatedSessions)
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
        <button onClick={() => setTab('remote')} className={`px-5 py-2.5 rounded-2xl font-medium ${tab === 'remote' ? 'bg-indigo-500 text-white' : 'glass'}`}>Remote</button>
        <button onClick={() => setTab('team')} className={`px-5 py-2.5 rounded-2xl font-medium ${tab === 'team' ? 'bg-indigo-500 text-white' : 'glass'}`}>Team</button>
        <button onClick={() => setTab('security')} className={`px-5 py-2.5 rounded-2xl font-medium ${tab === 'security' ? 'bg-indigo-500 text-white' : 'glass'}`}>Sicherheit</button>
      </div>

      {tab === 'dashboard' && (
        <div>
          <div className="grid gap-4 md:grid-cols-3 mb-8">
            <div className="glass rounded-2xl p-6 text-center"><p className="text-sm text-slate-500 mb-1">Gesamt verbraucht</p><p className="text-3xl font-bold text-indigo-500">${totalSpent.toFixed(2)}</p></div>
          </div>
          {showSettings && (
            <div className="mb-8 p-6 glass rounded-3xl">
              <h2 className="text-xl font-semibold mb-4">Einstellungen</h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {allProviders.map(p => (
                  <div key={p.id} className="space-y-2">
                    <h3 className="font-medium text-sm">{p.name}</h3>
                    <input type="password" value={keys[p.id] || ''} onChange={e => { const n = { ...keys, [p.id]: e.target.value }; setKeys(n); window.api?.saveKeys(n) }} placeholder="API Key" className="w-full px-3 py-2 text-sm bg-white/50 dark:bg-slate-800/50 rounded-xl" />
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {usage.map(u => (
              <div key={u.id} className="glass rounded-3xl p-5">
                <h3 className="font-semibold text-sm mb-2">{u.name}</h3>
                <p className="text-2xl font-bold">${u.spent?.toFixed(2) || '0.00'}</p>
                {errors[u.id] && <p className="text-xs text-red-500 mt-1">{errors[u.id]}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'agents' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="glass rounded-3xl p-6 lg:col-span-1">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Bot className="w-5 h-5" /> Agenten verwalten</h2>

            {!editingAgent ? (
              <div className="space-y-3 mb-6">
                <input value={newAgent.name} onChange={e => setNewAgent({ ...newAgent, name: e.target.value })} placeholder="Name" className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                <textarea value={newAgent.systemPrompt} onChange={e => setNewAgent({ ...newAgent, systemPrompt: e.target.value })} placeholder="System-Prompt" rows={4} className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                <select value={newAgent.provider} onChange={e => setNewAgent({ ...newAgent, provider: e.target.value })} className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl">
                  {allProviders.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <input value={newAgent.model} onChange={e => setNewAgent({ ...newAgent, model: e.target.value })} placeholder="Modell" className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                <button onClick={saveAgent} className="w-full py-2.5 bg-indigo-500 text-white rounded-2xl flex items-center justify-center gap-2"><Plus className="w-4 h-4" /> Agent erstellen</button>
              </div>
            ) : (
              <div className="space-y-3 mb-6 p-4 bg-indigo-500/10 rounded-2xl">
                <div className="flex justify-between items-center">
                  <h3 className="font-medium">Agent bearbeiten</h3>
                  <button onClick={() => setEditingAgent(null)} className="text-slate-500"><X className="w-4 h-4" /></button>
                </div>
                <input value={editingAgent.name} onChange={e => setEditingAgent({ ...editingAgent, name: e.target.value })} className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
                <textarea value={editingAgent.systemPrompt} onChange={e => setEditingAgent({ ...editingAgent, systemPrompt: e.target.value })} rows={4} className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 rounded-2xl" />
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

            <div className="space-y-2">
              {agents.map(a => (
                <div key={a.id} className={`p-3 rounded-2xl flex justify-between items-center ${selectedAgent?.id === a.id ? 'bg-indigo-500/20' : 'bg-white/20 dark:bg-slate-800/30'}`}>
                  <div onClick={() => setSelectedAgent(a)} className="flex-1 cursor-pointer">
                    <p className="font-medium text-sm">{a.name}</p>
                    <p className="text-xs text-slate-500">{a.provider} · {a.model}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => setEditingAgent(a)} className="p-1.5 text-indigo-500 hover:bg-indigo-500/10 rounded"><Edit3 className="w-4 h-4" /></button>
                    <button onClick={() => duplicateAgent(a)} className="p-1.5 text-slate-500 hover:bg-slate-500/10 rounded"><Copy className="w-4 h-4" /></button>
                    <button onClick={() => deleteAgent(a.id)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
              {agents.length === 0 && <p className="text-sm text-slate-500 text-center py-4">Noch keine Agenten.</p>}
            </div>
          </div>

          <div className="glass rounded-3xl p-6 lg:col-span-2">
            {selectedAgent ? (
              <>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold flex items-center gap-2"><MessageSquare className="w-5 h-5" /> {selectedAgent.name}</h2>
                  <button onClick={() => clearSession(selectedAgent.id)} className="text-xs text-red-500 hover:underline">Verlauf löschen</button>
                </div>
                <div className="mb-4 p-3 bg-white/30 dark:bg-slate-800/40 rounded-2xl text-sm max-h-64 overflow-y-auto">
                  {(sessions[selectedAgent.id] || []).slice(-10).map((m: any, i: number) => (
                    <div key={i} className={`mb-2 ${m.role === 'user' ? 'text-right' : ''}`}>
                      <span className={`inline-block px-3 py-1.5 rounded-2xl max-w-[80%] ${m.role === 'user' ? 'bg-indigo-500 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}>{m.content.slice(0, 300)}{m.content.length > 300 ? '...' : ''}</span>
                    </div>
                  ))}
                  {!(sessions[selectedAgent.id]?.length) && <p className="text-slate-500 text-center py-4 text-xs">Noch keine Nachrichten.</p>}
                </div>
                <div className="flex gap-2">
                  <input value={agentPrompt} onChange={e => setAgentPrompt(e.target.value)} onKeyDown={e => e.key === 'Enter' && runAgent()} placeholder="Nachricht an den Agenten..." className="flex-1 px-4 py-3 bg-white/50 dark:bg-slate-800/50 rounded-2xl outline-none" />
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

      <footer className="mt-10 text-center text-sm text-slate-500">AI Usage Hub · Agenten-Verwaltung · Multi-Provider · Lokal-first</footer>
    </div>
  )
}
