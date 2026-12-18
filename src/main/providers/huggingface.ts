export async function fetchHuggingFace(key: string) {
  if (!key) throw new Error('Kein Key')
  try {
    const res = await fetch('https://huggingface.co/api/whoami-v2', {
      headers: { Authorization: `Bearer ${key}` },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    return {
      spent: 0,
      remaining: null,
      unit: 'USD',
      note: `HF User: ${data.name || data.fullname || 'OK'} – Inference-Usage im Dashboard`,
      valid: true,
    }
  } catch (e: any) {
    return { spent: 0, remaining: null, unit: 'USD', note: 'Hugging Face Key-Prüfung', error: e.message }
  }
}
