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
| Groq | Key-Check | Key gültig |
| Together AI | Echt | Org-Billing |
| Cohere | Key-Check | Key gültig |
| Perplexity | Key-Check | Key gültig |
| DeepSeek | Echt | Balance API |
| Fireworks AI | Key-Check | Key gültig |
| ElevenLabs | Echt | Characters |
| Azure OpenAI | Hinweis | Resource + Deployment |
| Stability AI | Echt | Balance API |
| Replicate | Account-Info | Key gültig |
| Hugging Face | Key-Check | Whoami |
| AI21 Labs | Key-Check | Key gültig |
| **Ollama (lokal)** | **Echt** | Modelle + laufende Instanzen |

## Features

- Alle Anbieter in einem modernen Glassmorphism-Dashboard
- Echte API-Abfragen wo möglich + Key-Validierung
- **Remote AI-Server-Tab** mit optionalem SSH:
  - Ollama-Status, laufende Modelle, VRAM
  - **GPU-Auslastung** (nvidia-smi: Util %, VRAM used/total)
  - **CPU-Load** und **RAM-Auslastung**
  - Liste relevanter KI-Prozesse (ollama, vllm, python, llama.cpp …)
- Kosten-Prognose pro Anbieter
- Budgets mit Fortschrittsbalken + mehrstufige Alerts
- Historische Daten + Trend-Charts
- System-Tray + Auto-Refresh
- Desktop-Benachrichtigungen
- CSV-Export
- Light/Dark Theme
- Lokal-first (electron-store)

## Installation

```bash
git clone https://github.com/iPaiNeX/ai-usage-hub.git
cd ai-usage-hub
npm install
npm run electron:dev
```

Im Reiter **Remote AI / Server** Name + Host + Port eintragen.  
Optional SSH-User + Passwort oder Key-Pfad für GPU-/System-Infos.
