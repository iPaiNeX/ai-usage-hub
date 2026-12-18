import { fetchOpenAI } from './openai'
import { fetchAnthropic } from './anthropic'
import { fetchXAI } from './xai'
import { fetchGemini } from './gemini'

export const providers = {
  openai: { name: 'OpenAI', fetch: fetchOpenAI, needsExtra: false },
  anthropic: { name: 'Anthropic / Claude', fetch: fetchAnthropic, needsExtra: false },
  xai: { name: 'xAI / Grok', fetch: fetchXAI, needsExtra: true },
  gemini: { name: 'Google Gemini', fetch: fetchGemini, needsExtra: false },
}

export type ProviderId = keyof typeof providers
