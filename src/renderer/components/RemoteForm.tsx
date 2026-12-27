import { useState } from 'react'
import { X } from 'lucide-react'

export function RemoteForm({ onSave, onCancel }: { onSave: (s: any) => void; onCancel: () => void }) {
  const [name, setName] = useState('')
  const [type, setType] = useState<'ollama' | 'ssh'>('ollama')
  const [url, setUrl] = useState('http://localhost:11434')
  const [host, setHost] = useState('')
  const [user, setUser] = useState('')

  const save = () => {
    if (!name.trim()) return
    onSave({
      id: Date.now().toString(),
      name: name.trim(),
      type,
      url: type === 'ollama' ? url : '',
      host: type === 'ssh' ? host : '',
      user: type === 'ssh' ? user : '',
    })
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="glass p-6 rounded-3xl max-w-lg w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Remote-Server hinzufügen</h2>
          <button onClick={onCancel}><X /></button>
        </div>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Name" className="w-full mb-3 px-4 py-2 glass rounded-2xl" />
        <select value={type} onChange={e => setType(e.target.value as any)} className="w-full mb-3 px-4 py-2 glass rounded-2xl">
          <option value="ollama">Ollama</option>
          <option value="ssh">SSH</option>
        </select>
        {type === 'ollama' ? (
          <input value={url} onChange={e => setUrl(e.target.value)} placeholder="URL" className="w-full mb-4 px-4 py-2 glass rounded-2xl" />
        ) : (
          <>
            <input value={host} onChange={e => setHost(e.target.value)} placeholder="Host" className="w-full mb-3 px-4 py-2 glass rounded-2xl" />
            <input value={user} onChange={e => setUser(e.target.value)} placeholder="User" className="w-full mb-4 px-4 py-2 glass rounded-2xl" />
          </>
        )}
        <div className="flex gap-2">
          <button onClick={save} className="flex-1 py-2 bg-indigo-500 text-white rounded-2xl">Speichern</button>
          <button onClick={onCancel} className="flex-1 py-2 glass rounded-2xl">Abbrechen</button>
        </div>
      </div>
    </div>
  )
}
