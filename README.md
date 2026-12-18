# AI Usage Hub

Einheitliches, lokal laufendes Desktop-Dashboard für den Verbrauch und die Restkontingente deiner KI-Anbieter und Tools.

## Unterstützte Anbieter & Tools

| Anbieter | Status | Hinweis |
|----------|--------|---------|
| OpenAI | Echt | Admin Key → Kosten |
| Anthropic / Claude | Echt | Admin Key → Kosten |
| xAI / Grok | Echt | Management Key + Team-ID |
| Google Gemini | Hinweis | Cloud Billing |
| Mistral AI | Echt | Admin API |
| OpenRouter | Echt | Key-Info / Credits |
| Groq | Key-Check | Key gültig, Usage im Dashboard |
| Together AI | Echt | Org-Billing (Org-Key) |
| Cohere | Key-Check | Key gültig |
| Perplexity | Key-Check | Key gültig, Credits im Dashboard |
| DeepSeek | Echt | Balance API |
| Fireworks AI | Key-Check | Key gültig |
| ElevenLabs | Echt | User API (Characters) |
| Azure OpenAI | Hinweis | Resource + Deployment nötig |
| **Stability AI** | **Echt** | Balance API (Credits) |
| **Replicate** | Account-Info | Account + Key gültig |
| **Hugging Face** | Key-Check | Whoami + Inference-Hinweis |
| **AI21 Labs** | Key-Check | Key gültig |

## Features

- Viele Anbieter & Tools in einem Dashboard
- Echte API-Abfragen wo möglich (Balance, Usage, Key-Validierung)
- Historische Daten + Trend-Charts
- Budgets + Fortschrittsbalken
- Glassmorphism UI + Light/Dark Theme
- System-Tray + Auto-Refresh
- Desktop-Benachrichtigungen
- CSV-Export
- Lokal-first

## Installation

```bash
git clone https://github.com/iPaiNeX/ai-usage-hub.git
cd ai-usage-hub
npm install
npm run electron:dev
```
