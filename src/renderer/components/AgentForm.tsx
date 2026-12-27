import { useState } from 'react'
import { X } from 'lucide-react'

const providers = ['openai', 'anthropic', 'xai', 'gemini', 'groq', 'together', 'openrouter', 'fireworks']

export function AgentForm({ onSave, onCancel, initial }: { onSave: (a: any) => void; onCancel: () => void; initial?: any }) {
  const [name, setName] = useState(initial?.name || '')
  const [systemPrompt, setSystemPrompt] = useState(initial?.systemPrompt || '')
  const [provider, setProvider] = useState(initial?.provider || 'openai')
  const [model, setModel] = useState(initial?.model || 'gpt-4o-mini')
  const [tags, setTags] = useState((initial?.tags || []).join(', '))

  const save = () => {
    if (!name.trim()) return
    onSave({
      id: initial?.id || Date.now().toString(),
      name: name.trim(),
      systemPrompt,
      provider,
      model,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
    })
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="glass p-6 rounded-3xl max-w-lg w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{initial ? 'Agent bearbeiten' : 'Neuer Agent'}</h2>
          <button onClick={onCancel}><X /></button>
        </div>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Name" className="w-full mb-3 px-4 py-2 glass rounded-2xl" />
        <textarea value={systemPrompt} onChange={e => setSystemPrompt(e.target.value)} placeholder="System-Prompt ({{variable}} möglich)" className="w-full mb-3 px-4 py-2 glass rounded-2xl h-32" />
        <select value={provider} onChange={e => setProvider(e.target.value)} className="w-full mb-3 px-4 py-2 glass rounded-2xl">
          {providers.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <input value={model} onChange={e => setModel(e.target.value)} placeholder="Modell" className="w-full mb-3 px-4 py-2 glass rounded-2xl" />
        <input value={tags} onChange={e => setTags(e.target.value)} placeholder="Tags (kommagetrennt)" className="w-full mb-4 px-4 py-2 glass rounded-2xl" />
        <div className="flex gap-2">
          <button onClick={save} className="flex-1 py-2 bg-indigo-500 text-white rounded-2xl">Speichern</button>
          <button onClick={onCancel} className="flex-1 py-2 glass rounded-2xl">Abbrechen</button>
        </div>
      </div>
    </div>
  )
}
