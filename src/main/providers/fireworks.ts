export async function fetchFireworks(key: string) {
  if (!key) throw new Error('Kein Key')
  return {
    spent: 0,
    remaining: null,
    unit: 'USD',
    note: 'Fireworks: Usage im Dashboard prüfen',
  }
}
