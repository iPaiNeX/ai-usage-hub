// Ollama local models provider
export async function fetchOllama(_key?: string) {
  try {
    // Check if Ollama is running
    const tagsRes = await fetch('http://localhost:11434/api/tags', { signal: AbortSignal.timeout(3000) })
    if (!tagsRes.ok) throw new Error('Ollama nicht erreichbar')

    const tags = await tagsRes.json()
    const models = (tags.models || []).map((m: any) => m.name)

    // Running models
    let running: string[] = []
    try {
      const psRes = await fetch('http://localhost:11434/api/ps', { signal: AbortSignal.timeout(2000) })
      if (psRes.ok) {
        const ps = await psRes.json()
        running = (ps.models || []).map((m: any) => m.name)
      }
    } catch {}

    return {
      spent: 0,
      remaining: null,
      unit: 'local',
      models: models.length,
      running: running.length,
      modelList: models.slice(0, 10),
      runningList: running,
      status: 'online',
      raw: { models: models.length, running: running.length }
    }
  } catch (err: any) {
    return {
      spent: 0,
      remaining: null,
      unit: 'local',
      status: 'offline',
      error: err.message || 'Ollama nicht gestartet (localhost:11434)'
    }
  }
}
