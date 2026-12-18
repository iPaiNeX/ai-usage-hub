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
import { fetchOllama } from './ollama'

export const providers = {
  openai: { name: 'OpenAI', fetch: fetchOpenAI, needsExtra: false, needsKey: true },
  anthropic: { name: 'Anthropic / Claude', fetch: fetchAnthropic, needsExtra: false, needsKey: true },
  xai: { name: 'xAI / Grok', fetch: fetchXAI, needsExtra: true, needsKey: true },
  gemini: { name: 'Google Gemini', fetch: fetchGemini, needsExtra: false, needsKey: true },
  mistral: { name: 'Mistral AI', fetch: fetchMistral, needsExtra: false, needsKey: true },
  openrouter: { name: 'OpenRouter', fetch: fetchOpenRouter, needsExtra: false, needsKey: true },
  groq: { name: 'Groq', fetch: fetchGroq, needsExtra: false, needsKey: true },
  together: { name: 'Together AI', fetch: fetchTogether, needsExtra: false, needsKey: true },
  cohere: { name: 'Cohere', fetch: fetchCohere, needsExtra: false, needsKey: true },
  perplexity: { name: 'Perplexity', fetch: fetchPerplexity, needsExtra: false, needsKey: true },
  deepseek: { name: 'DeepSeek', fetch: fetchDeepSeek, needsExtra: false, needsKey: true },
  fireworks: { name: 'Fireworks AI', fetch: fetchFireworks, needsExtra: false, needsKey: true },
  elevenlabs: { name: 'ElevenLabs', fetch: fetchElevenLabs, needsExtra: false, needsKey: true },
  azure: { name: 'Azure OpenAI', fetch: fetchAzureOpenAI, needsExtra: false, needsKey: true },
  stability: { name: 'Stability AI', fetch: fetchStability, needsExtra: false, needsKey: true },
  replicate: { name: 'Replicate', fetch: fetchReplicate, needsExtra: false, needsKey: true },
  huggingface: { name: 'Hugging Face', fetch: fetchHuggingFace, needsExtra: false, needsKey: true },
  ai21: { name: 'AI21 Labs', fetch: fetchAI21, needsExtra: false, needsKey: true },
  ollama: { name: 'Ollama (lokal)', fetch: fetchOllama, needsExtra: false, needsKey: false },
}

export type ProviderId = keyof typeof providers
