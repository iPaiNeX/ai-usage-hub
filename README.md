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
| **Ollama (lokal)** | **Echt** | Modelle + laufende Instanzen (localhost:11434) |

## Features

- Alle Anbieter in einem modernen Glassmorphism-Dashboard
- Echte API-Abfragen wo möglich + Key-Validierung
- **Ollama-Integration**: lokale Modelle erkennen und Status anzeigen
- Historische Daten + interaktive Trend-Charts
- **Kosten-Prognose**: täglicher Durchschnitt → Monatsende-Schätzung
- Budgets mit Fortschrittsbalken + mehrstufige Alerts (50/80/95 %)
- System-Tray + Auto-Refresh (konfigurierbar)
- Desktop-Benachrichtigungen
- CSV-Export
- Light/Dark/System Theme
- Key-Tester (alle Keys auf einmal prüfen)
- Lokal-first (electron-store)

## Installation

```bash
git clone https://github.com/iPaiNeX/ai-usage-hub.git
cd ai-usage-hub
npm install
npm run electron:dev
```

## Nächste mögliche Erweiterungen

- Multi-Key pro Anbieter
- Weitere Tools (Midjourney, Runway, Luma, Suno…)
- Always-on-top / Mini-Modus
- Autostart
- Excel-Export
