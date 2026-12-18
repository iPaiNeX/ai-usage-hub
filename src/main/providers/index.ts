import { fetchOpenAI } from './openai'
import { fetchAnthropic } from './anthropic'
import { fetchXAI } from './xai'
import { fetchGemini } from './gemini'
import { fetchMistral } from './mistral'
import { fetchOpenRouter } from './openrouter'
import { fetchGroq } from './groq'
import { fetchTogether } from './together'
import { fetchCohere } from './cohere'
import { fetchPerplexity } from './perplexity'
import { fetchDeepSeek } from './deepseek'
import { fetchFireworks } from './fireworks'
import { fetchElevenLabs } from './elevenlabs'
import { fetchAzureOpenAI } from './azure'
import { fetchStability } from './stability'
import { fetchReplicate } from './replicate'
import { fetchHuggingFace } from './huggingface'
import { fetchAI21 } from './ai21'

export const providers = {
  openai: { name: 'OpenAI', fetch: fetchOpenAI, needsExtra: false },
  anthropic: { name: 'Anthropic / Claude', fetch: fetchAnthropic, needsExtra: false },
  xai: { name: 'xAI / Grok', fetch: fetchXAI, needsExtra: true },
  gemini: { name: 'Google Gemini', fetch: fetchGemini, needsExtra: false },
  mistral: { name: 'Mistral AI', fetch: fetchMistral, needsExtra: false },
  openrouter: { name: 'OpenRouter', fetch: fetchOpenRouter, needsExtra: false },
  groq: { name: 'Groq', fetch: fetchGroq, needsExtra: false },
  together: { name: 'Together AI', fetch: fetchTogether, needsExtra: false },
  cohere: { name: 'Cohere', fetch: fetchCohere, needsExtra: false },
  perplexity: { name: 'Perplexity', fetch: fetchPerplexity, needsExtra: false },
  deepseek: { name: 'DeepSeek', fetch: fetchDeepSeek, needsExtra: false },
  fireworks: { name: 'Fireworks AI', fetch: fetchFireworks, needsExtra: false },
  elevenlabs: { name: 'ElevenLabs', fetch: fetchElevenLabs, needsExtra: false },
  azure: { name: 'Azure OpenAI', fetch: fetchAzureOpenAI, needsExtra: false },
  stability: { name: 'Stability AI', fetch: fetchStability, needsExtra: false },
  replicate: { name: 'Replicate', fetch: fetchReplicate, needsExtra: false },
  huggingface: { name: 'Hugging Face', fetch: fetchHuggingFace, needsExtra: false },
  ai21: { name: 'AI21 Labs', fetch: fetchAI21, needsExtra: false },
}

export type ProviderId = keyof typeof providers
