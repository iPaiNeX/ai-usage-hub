export async function fetchAzureOpenAI(key: string) {
  if (!key) throw new Error('Kein Key')
  return {
    spent: 0,
    remaining: null,
    unit: 'USD',
    note: 'Azure OpenAI benötigt Resource-Name + Deployment – bitte in Settings ergänzen',
  }
}
