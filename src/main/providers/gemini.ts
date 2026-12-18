// Gemini provider adapter (placeholder – Google nutzt Cloud Billing / AI Studio)
// Echte Integration erfordert oft OAuth + Cloud Billing API
export async function fetchGemini(key: string) {
  if (!key) throw new Error('Kein Key')
  // Gemini hat keinen einfachen öffentlichen Admin-Usage-Endpoint wie OpenAI/Anthropic.
  // Hier könnte später die Cloud Billing API oder AI Studio Scraping eingebaut werden.
  return {
    spent: 0,
    remaining: null,
    unit: 'USD',
    note: 'Gemini: Bitte Verbrauch manuell prüfen oder Cloud Billing API einbinden',
    raw: null,
  }
}
