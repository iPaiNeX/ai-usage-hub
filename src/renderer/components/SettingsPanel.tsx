import { useState } from 'react'

const providers = [
  { id: 'openai', name: 'OpenAI' },
  { id: 'anthropic', name: 'Anthropic' },
  { id: 'xai', name: 'xAI / Grok' },
  { id: 'gemini', name: 'Gemini' },
  { id: 'groq', name: 'Groq' },
  { id: 'together', name: 'Together' },
  { id: 'openrouter', name: 'OpenRouter' },
  { id: 'fireworks', name: 'Fireworks' },
  { id: 'mistral', name: 'Mistral' },
  { id: 'cohere', name: 'Cohere' },
  { id: 'perplexity', name: 'Perplexity' },
  { id: 'deepseek', name: 'DeepSeek' },
  { id: 'elevenlabs', name: 'ElevenLabs' },
]

export function SettingsPanel({ keys, budgets, onSaveKeys, onSaveBudgets, onSetPassword }: {
  keys: Record<string, string>
  budgets: Record<string, number>
  onSaveKeys: (k: Record<string, string>) => void
  onSaveBudgets: (b: Record<string, number>) => void
  onSetPassword: (pw: string) => void
}) {
  const [localKeys, setLocalKeys] = useState(keys)
  const [localBudgets, setLocalBudgets] = useState(budgets)
  const [newPw, setNewPw] = useState('')

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-semibold mb-3">API-Keys</h3>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {providers.map(p => (
            <div key={p.id} className="flex gap-2 items-center">
              <label className="w-32 text-sm">{p.name}</label>
              <input
                type="password"
                value={localKeys[p.id] || ''}
                onChange={e => setLocalKeys(prev => ({ ...prev, [p.id]: e.target.value }))}
                placeholder="sk-..."
                className="flex-1 px-3 py-1.5 glass rounded-xl text-sm"
              />
            </div>
          ))}
        </div>
        <button onClick={() => onSaveKeys(localKeys)} className="mt-3 px-4 py-2 bg-indigo-500 text-white rounded-xl text-sm">Keys speichern</button>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-3">Budgets ($)</h3>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {providers.map(p => (
            <div key={p.id} className="flex gap-2 items-center">
              <label className="w-32 text-sm">{p.name}</label>
              <input
                type="number"
                value={localBudgets[p.id] || ''}
                onChange={e => setLocalBudgets(prev => ({ ...prev, [p.id]: Number(e.target.value) || 0 }))}
                placeholder="0"
                className="w-24 px-3 py-1.5 glass rounded-xl text-sm"
              />
            </div>
          ))}
        </div>
        <button onClick={() => onSaveBudgets(localBudgets)} className="mt-3 px-4 py-2 bg-indigo-500 text-white rounded-xl text-sm">Budgets speichern</button>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-3">Master-Passwort</h3>
        <div className="flex gap-2">
          <input
            type="password"
            value={newPw}
            onChange={e => setNewPw(e.target.value)}
            placeholder="Neues Passwort"
            className="flex-1 px-3 py-1.5 glass rounded-xl text-sm"
          />
          <button onClick={() => { if (newPw.trim()) { onSetPassword(newPw); setNewPw(''); alert('Passwort gesetzt') } }} className="px-4 py-2 bg-indigo-500 text-white rounded-xl text-sm">Setzen</button>
        </div>
      </div>
    </div>
  )
}
