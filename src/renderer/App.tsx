import { useState, useEffect } from 'react'
import { Settings, RefreshCw, Plus, Activity } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const providers = [
  { id: 'openai', name: 'OpenAI / ChatGPT', color: 'bg-green-500' },
  { id: 'anthropic', name: 'Anthropic / Claude', color: 'bg-orange-500' },
  { id: 'xai', name: 'xAI / Grok', color: 'bg-blue-500' },
]

const demoChartData = [
  { day: 'Mon', openai: 12, anthropic: 8, xai: 5 },
  { day: 'Tue', openai: 15, anthropic: 10, xai: 7 },
  { day: 'Wed', openai: 9, anthropic: 14, xai: 6 },
  { day: 'Thu', openai: 18, anthropic: 11, xai: 9 },
  { day: 'Fri', openai: 14, anthropic: 13, xai: 8 },
  { day: 'Sat', openai: 7, anthropic: 5, xai: 4 },
  { day: 'Sun', openai: 11, anthropic: 9, xai: 6 },
]

export default function App() {
  const [keys, setKeys] = useState<Record<string, string>>({})
  const [usage, setUsage] = useState<any[]>([])
  const [showSettings, setShowSettings] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Load keys
    window.api?.getKeys().then(setKeys)
    refreshAll()
  }, [])

  const refreshAll = async () => {
    setLoading(true)
    const results = await Promise.all(
      providers.map(async (p) => {
        const key = keys[p.id] || ''
        const data = await window.api?.fetchUsage(p.id, key)
        return { ...p, ...data }
      })
    )
    setUsage(results)
    setLoading(false)
  }

  const saveKey = (provider: string, value: string) => {
    const newKeys = { ...keys, [provider]: value }
    setKeys(newKeys)
    window.api?.saveKeys(newKeys)
  }

  return (
    <div className="min-h-screen p-6">
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Activity className="w-8 h-8 text-indigo-500" />
          <h1 className="text-3xl font-bold tracking-tight">AI Usage Hub</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={refreshAll}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 rounded-xl shadow hover:shadow-md transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Aktualisieren
          </button>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 bg-white dark:bg-slate-800 rounded-xl shadow hover:shadow-md"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {showSettings && (
        <div className="mb-8 p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-semibold mb-4">API Keys (Admin / Management Keys)</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {providers.map((p) => (
              <div key={p.id}>
                <label className="block text-sm font-medium mb-1">{p.name}</label>
                <input
                  type="password"
                  value={keys[p.id] || ''}
                  onChange={(e) => saveKey(p.id, e.target.value)}
                  placeholder="Admin Key einfügen"
                  className="w-full px-3 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-600"
                />
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Nur Admin- oder Management-Keys speichern. Die Keys bleiben lokal auf deinem Gerät.
          </p>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-3 mb-8">
        {usage.map((u) => (
          <div key={u.id} className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-3 h-3 rounded-full ${u.color}`} />
              <h3 className="font-semibold text-lg">{u.name}</h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Verbraucht</span>
                <span className="font-medium">${u.spent?.toFixed(2) || '–'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Noch übrig</span>
                <span className="font-medium text-green-600">${u.remaining?.toFixed(2) || '–'}</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 mt-3">
                <div
                  className="bg-indigo-500 h-2.5 rounded-full"
                  style={{ width: `${Math.min(100, ((u.spent || 0) / ((u.spent || 0) + (u.remaining || 100))) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-6 border border-slate-200 dark:border-slate-700">
        <h2 className="text-xl font-semibold mb-4">Verbrauch der letzten 7 Tage</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={demoChartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="openai" stroke="#10b981" strokeWidth={2} />
            <Line type="monotone" dataKey="anthropic" stroke="#f97316" strokeWidth={2} />
            <Line type="monotone" dataKey="xai" stroke="#3b82f6" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <footer className="mt-8 text-center text-sm text-slate-500">
        AI Usage Hub · Lokal · Erweiterbar für zukünftige Anbieter · Inspiriert von Tokenmeter, ModelMeter & mehr
      </footer>
    </div>
  )
}
