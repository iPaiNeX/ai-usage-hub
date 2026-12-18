export async function fetchCohere(key: string) {
  if (!key) throw new Error('Kein Key')
  return {
    spent: 0,
    remaining: null,
    unit: 'USD',
    note: 'Cohere: Usage im Dashboard',
  }
}
