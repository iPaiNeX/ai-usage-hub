import { useState, useEffect, useMemo } from 'react'
import { Settings, RefreshCw, Activity, Moon, Sun, Download, AlertCircle } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const providers = [
  { id: 'openai', name: 'OpenAI', color: '#10b981', bg: 'bg-green-500', glow: 'shadow-green-500/30' },
  { id: 'anthropic', name: 'Anthropic / Claude', color: '#f97316', bg: 'bg-orange-500', glow: 'shadow-orange-500/30' },
  { id: 'xai', name: 'xAI / Grok', color: '#3b82f6', bg: 'bg-blue-500', glow: 'shadow-blue-500/30' },
]

export default function App() {
  const [keys, setKeys] = useState<Record<string, string>>({})
  const [teamIds, setTeamIds] = useState<Record<string, string>>({})
  const [budgets, setBudgets] = useState<Record<string, number>>({})
  const [usage, setUsage] = useState<any[]>([])
  const [history, setHistory] = useState<any[]>([])
  const [showSettings, setShowSettings] = useState(false)
  const [loading, setLoading] = useState(false)
  const [dark, setDark] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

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
      refreshAll(k)
    }
    init()
    window.api?.onRefresh(() => refreshAll())
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    window.api?.saveTheme(dark ? 'dark' : 'light')
  }, [dark])

  const refreshAll = async (currentKeys = keys) => {
    setLoading(true)
    setErrors({})
    const results = await Promise.all(
      providers.map(async (p) => {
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
    setLoading(false)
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

  const sortedUsage = useMemo(() => {
    return [...usage].sort((a, b) => {
      const aPct = a.spent && budgets[a.id] ? a.spent / budgets[a.id] : 0
      const bPct = b.spent && budgets[b.id] ? b.spent / budgets[b.id] : 0
      return bPct - aPct
    })
  }, [usage, budgets])

  const chartData = useMemo(() => {
    const byDay: Record<string, any> = {}
    history.slice(-30).forEach((h: any) => {
      const day = new Date(h.timestamp).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric' })
      if (!byDay[day]) byDay[day] = { day }
      byDay[day][h.provider] = (byDay[day][h.provider] || 0) + (h.spent || 0)
    })
    return Object.values(byDay)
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

  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-slate-50 via-white to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-500">
      <header className="flex items-center justify-between mb-10">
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
          <button onClick={exportCSV} className="p-2.5 glass rounded-2xl shadow-lg hover:shadow-xl transition-all" title="CSV exportieren">
            <Download className="w-5 h-5" />
          </button>
          <button
            onClick={() => refreshAll()}
            className="flex items-center gap-2 px-4 py-2.5 glass rounded-2xl shadow-lg hover:shadow-xl transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Aktualisieren
          </button>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2.5 glass rounded-2xl shadow-lg hover:shadow-xl transition-all"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {showSettings && (
        <div className="mb-10 p-8 glass rounded-3xl shadow-2xl border border-white/30 dark:border-slate-700/50">
          <h2 className="text-xl font-semibold mb-6">Einstellungen</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {providers.map((p) => (
              <div key={p.id} className="space-y-4">
                <h3 className="font-medium flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${p.bg}`} />
                  {p.name}
                </h3>
                <div>
                  <label className="block text-sm mb-1.5 text-slate-500">Admin / Management Key</label>
                  <input
                    type="password"
                    value={keys[p.id] || ''}
                    onChange={(e) => saveKey(p.id, e.target.value)}
                    placeholder="Key einfügen"
                    className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 border border-white/30 dark:border-slate-600/50 rounded-2xl focus:ring-2 focus:ring-indigo-500/50 outline-none transition"
                  />
                </div>
                {p.id === 'xai' && (
                  <div>
                    <label className="block text-sm mb-1.5 text-slate-500">Team-ID</label>
                    <input
                      value={teamIds[p.id] || ''}
                      onChange={(e) => setTeamIds({ ...teamIds, [p.id]: e.target.value })}
                      placeholder="team_..."
                      className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 border border-white/30 dark:border-slate-600/50 rounded-2xl focus:ring-2 focus:ring-indigo-500/50 outline-none transition"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm mb-1.5 text-slate-500">Monatliches Budget ($)</label>
                  <input
                    type="number"
                    value={budgets[p.id] || ''}
                    onChange={(e) => saveBudget(p.id, e.target.value)}
                    placeholder="z.B. 100"
                    className="w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/50 border border-white/30 dark:border-slate-600/50 rounded-2xl focus:ring-2 focus:ring-indigo-500/50 outline-none transition"
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-slate-500">Keys bleiben lokal. Bei 80 % Budget wird eine Benachrichtigung gezeigt.</p>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-3 mb-10">
        {sortedUsage.map((u) => {
          const budget = budgets[u.id] || 0
          const pct = budget > 0 && u.spent ? Math.min(100, (u.spent / budget) * 100) : 0
          const remaining = budget > 0 ? Math.max(0, budget - (u.spent || 0)) : null
          const isHigh = pct >= 80
          return (
            <div
              key={u.id}
              className={`glass rounded-3xl shadow-xl p-7 card-hover border border-white/20 dark:border-slate-700/50 ${u.glow}`}
            >
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${u.bg} shadow-lg`} />
                  <h3 className="font-semibold text-lg">{u.name}</h3>
                </div>
                {errors[u.id] && <AlertCircle className="w-5 h-5 text-red-500" title={errors[u.id]} />}
              </div>
              {errors[u.id] && <p className="text-xs text-red-500 mb-3">{errors[u.id]}</p>}
              <div className="space-y-1.5 mb-5">
                <div className="flex justify-between items-end">
                  <span className="text-sm text-slate-500">Noch übrig</span>
                  <span className={`text-3xl font-bold tracking-tight ${isHigh ? 'text-red-500 glow-text' : 'text-emerald-500 glow-text'}`}>
                    {remaining !== null ? `$${remaining.toFixed(2)}` : '–'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Verbraucht</span>
                  <span className="font-medium">${u.spent?.toFixed(2) || '0.00'}</span>
                </div>
                {budget > 0 && (
                  <div className="flex justify-between text-sm text-slate-500">
                    <span>Budget</span>
                    <span>${budget}</span>
                  </div>
                )}
              </div>
              <div className="w-full bg-slate-200/70 dark:bg-slate-700/50 rounded-full h-3.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${isHigh ? 'bg-gradient-to-r from-red-500 to-rose-600 progress-glow' : 'bg-gradient-to-r from-indigo-500 to-purple-600 progress-glow'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="text-xs text-slate-400 mt-3">Aktualisiert: {u.lastUpdated ? new Date(u.lastUpdated).toLocaleTimeString() : '–'}</p>
            </div>
          )
        })}
      </div>

      <div className="glass rounded-3xl shadow-2xl p-8 border border-white/20 dark:border-slate-700/50">
        <h2 className="text-xl font-semibold mb-6">Verbrauchstrend (letzte Einträge)</h2>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={340}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.1} />
              <XAxis dataKey="day" stroke="currentColor" strokeOpacity={0.5} />
              <YAxis stroke="currentColor" strokeOpacity={0.5} />
              <Tooltip
                contentStyle={{
                  background: 'rgba(15, 23, 42, 0.9)',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#fff',
                }}
              />
              <Legend />
              {providers.map(p => (
                <Line key={p.id} type="monotone" dataKey={p.id} stroke={p.color} strokeWidth={3} name={p.name} dot={false} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-center text-slate-500 py-16">Noch keine historischen Daten. Aktualisiere mehrmals, um den Trend zu sehen.</p>
        )}
      </div>

      <footer className="mt-10 text-center text-sm text-slate-500">
        AI Usage Hub · Lokal-first · System-Tray · Alerts bei 80 % · CSV-Export · Erweiterbar
      </footer>
    </div>
  )
}
