# AI Usage Hub

Einheitliches, lokal laufendes Desktop-Dashboard für den Verbrauch und die Restkontingente deiner KI-Anbieter.

## Unterstützte Anbieter

| Anbieter | Status | Hinweis |
|----------|--------|---------|
| OpenAI | Echt | Admin Key |
| Anthropic / Claude | Echt | Admin Key |
| xAI / Grok | Echt | Management Key + Team-ID |
| Google Gemini | Platzhalter | Cloud Billing |
| Mistral AI | Teilweise | Admin API (Enterprise) |
| OpenRouter | Echt | Key-Info Endpoint |
| Groq | Platzhalter | Dashboard |
| Together AI | Platzhalter | Dashboard |
| Cohere | Platzhalter | Dashboard |
| Perplexity | Platzhalter | Dashboard |

## Features

- Viele Anbieter in einem Dashboard
- Echte API-Abfragen wo möglich
- Historische Daten + Trend-Charts
- Budgets + Fortschrittsbalken (rot bei ≥80 %)
- „Noch übrig“ als große Hauptzahl mit Glow
- Glassmorphism UI + Light/Dark Theme
- System-Tray
- Auto-Refresh (einstellbar)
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

Installierbare Version:
```bash
npm run electron:build
```

## API Keys

Siehe jeweilige Anbieter-Dashboards. Keys bleiben lokal.
