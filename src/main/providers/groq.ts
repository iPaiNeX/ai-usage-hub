export async function fetchGroq(key: string) {
  if (!key) throw new Error('Kein Key')
  return {
    spent: 0,
    remaining: null,
    unit: 'USD',
    note: 'Groq: Verbrauch im Dashboard prüfen (console.groq.com)',
  }
}
