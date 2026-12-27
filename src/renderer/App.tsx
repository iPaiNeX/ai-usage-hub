import { useState, useEffect, useMemo } from 'react'
import { Settings, RefreshCw, Activity, Moon, Sun, Plus, Trash2, Lock, Bot, Send, Edit3, Server, Search, Download, Upload, Users } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { AgentForm } from './components/AgentForm'
import { RemoteForm } from './components/RemoteForm'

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

export default function App() {
  const [tab, setTab] = useState<'dashboard' | 'remote' | 'security' | 'team' | 'agents'>('dashboard')
  const [locked, setLocked] = useState(false)
  const [password, setPassword] = useState('')
  const [keys, setKeys] = useState<Record<string, string>>({})
  const [budgets, setBudgets] = useState<Record<string, number>>({})
  const [usage, setUsage] = useState<any[]>([])
  const [history, setHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [dark, setDark] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [accent, setAccent] = useState('#6366f1')

  const [agents, setAgents] = useState<any[]>([])
  const [selectedAgent, setSelectedAgent] = useState<any>(null)
  const [agentPrompt, setAgentPrompt] = useState('')
  const [agentResponse, setAgentResponse] = useState('')
  const [agentLoading, setAgentLoading] = useState(false)
  const [sessions, setSessions] = useState<any>({})
  const [currentSession, setCurrentSession] = useState('default')
  const [agentCosts, setAgentCosts] = useState<any>({})
  const [showAgentForm, setShowAgentForm] = useState(false)
  const [editingAgent, setEditingAgent] = useState<any>(null)

  const [servers, setServers] = useState<any[]>([])
  const [showRemoteForm, setShowRemoteForm] = useState(false)

  const [teams, setTeams] = useState<any[]>([])
  const [newTeamName, setNewTeamName] = useState('')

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

      const a = await window.api?.getAgents() || []
      setAgents(a)
      const s = await window.api?.getAgentSessions() || {}
      setSessions(s)
      const c = await window.api?.getAgentCosts?.() || {}
      setAgentCosts(c)

      const remote = await window.api?.getRemoteServers() || []
      setServers(remote)

      const t = await window.api?.getTeams() || []
      setTeams(t)

      if (!sec?.hasMasterPassword) refreshAll(k)
    }
    init()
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

  const saveAgent = async (agent: any) => {
    const list = editingAgent
      ? agents.map(a => a.id === agent.id ? agent : a)
      : [...agents, agent]
    await window.api?.saveAgents(list)
    setAgents(list)
    setShowAgentForm(false)
    setEditingAgent(null)
  }

  const deleteAgent = async (id: string) => {
    if (!confirm('Agent wirklich löschen?')) return
    const list = agents.filter(a => a.id !== id)
    await window.api?.saveAgents(list)
    setAgents(list)
    if (selectedAgent?.id === id) setSelectedAgent(null)
  }

  const saveRemote = async (server: any) => {
    const list = [...servers, server]
    await window.api?.saveRemoteServers(list)
    setServers(list)
    setShowRemoteForm(false)
  }

  const deleteRemote = async (id: string) => {
    if (!confirm('Server wirklich löschen?')) return
    const list = servers.filter(s => s.id !== id)
    await window.api?.saveRemoteServers(list)
    setServers(list)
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
      variables: {},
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

  const createTeam = async () => {
    if (!newTeamName.trim()) return
    const t = await window.api?.createTeam(newTeamName)
    setTeams(t || [])
    setNewTeamName('')
  }

  const totalSpent = useMemo(() => usage.reduce((s, u) => s + (u.spent || 0), 0), [usage])
  const currentMessages = sessions[selectedAgent?.id]?.[currentSession]?.messages || []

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
        <div className="flex gap-2 items-center">
          <button onClick={() => setDark(!dark)} className="p-2.5 glass rounded-2xl">{dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}</button>
          <button onClick={() => refreshAll()} className="flex items-center gap-2 px-4 py-2.5 glass rounded-2xl"><RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Aktualisieren</button>
        </div>
      </header>

      <div className="flex gap-2 mb-8 flex-wrap">
        <button onClick={() => setTab('dashboard')} className={`px-5 py-2.5 rounded-2xl font-medium transition ${tab === 'dashboard' ? 'bg-indigo-500 text-white' : 'glass'}`}>Dashboard</button>
        <button onClick={() => setTab('agents')} className={`px-5 py-2.5 rounded-2xl font-medium transition flex items-center gap-2 ${tab === 'agents' ? 'bg-indigo-500 text-white' : 'glass'}`}><Bot className="w-4 h-4" /> Agenten</button>
        <button onClick={() => setTab('remote')} className={`px-5 py-2.5 rounded-2xl font-medium transition ${tab === 'remote' ? 'bg-indigo-500 text-white' : 'glass'}`}>Remote</button>
        <button onClick={() => setTab('team')} className={`px-5 py-2.5 rounded-2xl font-medium transition ${tab === 'team' ? 'bg-indigo-500 text-white' : 'glass'}`}>Team</button>
        <button onClick={() => setTab('security')} className={`px-5 py-2.5 rounded-2xl font-medium transition ${tab === 'security' ? 'bg-indigo-500 text-white' : 'glass'}`}>Sicherheit</button>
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

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {usage.map(u => (
              <div key={u.id} className="glass rounded-2xl p-5">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold">{u.name}</h3>
                  <span className="text-sm font-bold" style={{ color: u.color }}>${(u.spent || 0).toFixed(2)}</span>
                </div>
                {errors[u.id] && <p className="text-xs text-red-400">{errors[u.id]}</p>}
                {budgets[u.id] > 0 && (
                  <div className="mt-2">
                    <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500" style={{ width: `${Math.min(100, ((u.spent || 0) / budgets[u.id]) * 100)}%` }} />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">Budget: ${budgets[u.id]}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'agents' && (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="glass rounded-3xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Agenten</h2>
              <button onClick={() => { setEditingAgent(null); setShowAgentForm(true) }} className="p-2 glass rounded-2xl"><Plus className="w-4 h-4" /></button>
            </div>
            {agents.map(a => (
              <div key={a.id} className={`p-3 mb-2 rounded-2xl cursor-pointer flex justify-between ${selectedAgent?.id === a.id ? 'bg-indigo-500/20' : 'bg-white/10'}`} onClick={() => setSelectedAgent(a)}>
                <div>
                  <p className="font-medium">{a.name}</p>
                  <p className="text-xs text-slate-500">{a.provider}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={e => { e.stopPropagation(); setEditingAgent(a); setShowAgentForm(true) }}><Edit3 className="w-4 h-4" /></button>
                  <button onClick={e => { e.stopPropagation(); deleteAgent(a.id) }}><Trash2 className="w-4 h-4 text-red-400" /></button>
                </div>
              </div>
            ))}
          </div>

          <div className="md:col-span-2 glass rounded-3xl p-6">
            {selectedAgent ? (
              <>
                <h2 className="text-lg font-semibold mb-4">{selectedAgent.name}</h2>
                <div className="h-64 overflow-y-auto mb-4 space-y-3">
                  {currentMessages.map((m: any, i: number) => (
                    <div key={i} className={`p-3 rounded-2xl ${m.role === 'user' ? 'bg-indigo-500/20 ml-8' : 'bg-slate-500/10 mr-8'}`}>
                      <p className="text-xs text-slate-500 mb-1">{m.role}</p>
                      <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                    </div>
                  ))}
                  {agentResponse && <div className="p-3 rounded-2xl bg-emerald-500/10 mr-8"><p className="text-sm whitespace-pre-wrap">{agentResponse}</p></div>}
                </div>
                <div className="flex gap-2">
                  <input value={agentPrompt} onChange={e => setAgentPrompt(e.target.value)} onKeyDown={e => e.key === 'Enter' && runAgent()} placeholder="Nachricht..." className="flex-1 px-4 py-2 glass rounded-2xl" />
                  <button onClick={runAgent} disabled={agentLoading} className="px-4 py-2 bg-indigo-500 text-white rounded-2xl"><Send className="w-4 h-4" /></button>
                </div>
              </>
            ) : (
              <p className="text-slate-500 text-center py-12">Agent auswählen oder neuen anlegen</p>
            )}
          </div>
        </div>
      )}

      {tab === 'remote' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">Remote-Server</h2>
            <button onClick={() => setShowRemoteForm(true)} className="flex items-center gap-2 px-4 py-2 glass rounded-2xl"><Plus className="w-4 h-4" /> Server hinzufügen</button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {servers.map(s => (
              <div key={s.id} className="glass rounded-2xl p-6">
                <div className="flex justify-between">
                  <div>
                    <p className="font-semibold">{s.name}</p>
                    <p className="text-sm text-slate-500">{s.type} – {s.url || s.host}</p>
                  </div>
                  <button onClick={() => deleteRemote(s.id)}><Trash2 className="w-4 h-4 text-red-400" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'team' && (
        <div className="glass rounded-3xl p-6 max-w-lg">
          <h2 className="text-xl font-semibold mb-4">Teams</h2>
          <div className="flex gap-2 mb-6">
            <input value={newTeamName} onChange={e => setNewTeamName(e.target.value)} placeholder="Team-Name" className="flex-1 px-4 py-2 glass rounded-2xl" />
            <button onClick={createTeam} className="px-4 py-2 bg-indigo-500 text-white rounded-2xl">Erstellen</button>
          </div>
          {teams.map(t => (
            <div key={t.id} className="p-4 mb-3 bg-white/10 rounded-2xl">
              <p className="font-medium">{t.name}</p>
              <p className="text-sm text-slate-500">{t.members?.length || 0} Mitglieder • Code: {t.inviteCode}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'security' && (
        <div className="glass rounded-3xl p-6 max-w-lg">
          <h2 className="text-xl font-semibold mb-4">Sicherheit</h2>
          <p className="text-slate-500 mb-4">Master-Passwort und Auto-Lock können hier konfiguriert werden.</p>
          <p className="text-sm">Aktuell: {locked ? 'Gesperrt' : 'Entsperrt'}</p>
        </div>
      )}

      {showAgentForm && (
        <AgentForm
          initial={editingAgent}
          onSave={saveAgent}
          onCancel={() => { setShowAgentForm(false); setEditingAgent(null) }}
        />
      )}

      {showRemoteForm && (
        <RemoteForm
          onSave={saveRemote}
          onCancel={() => setShowRemoteForm(false)}
        />
      )}
    </div>
  )
}
