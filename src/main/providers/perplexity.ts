export async function fetchPerplexity(key: string) {
  if (!key) throw new Error('Kein Key')
  return {
    spent: 0,
    remaining: null,
    unit: 'USD',
    note: 'Perplexity: Usage im Console-Dashboard',
  }
}
