# AI Usage Hub

Einheitliches, lokal laufendes Desktop-Dashboard für den Verbrauch und die Restkontingente deiner KI-Anbieter.

## Features

- **Anbieter**: OpenAI, Anthropic/Claude, xAI/Grok, Google Gemini
- **Echte API-Abfragen** (Admin-/Management-Keys)
- **Historische Daten** + Trend-Charts
- **Budgets** + Fortschrittsbalken (rot bei ≥80 %)
- **„Noch übrig“** als große Hauptzahl mit Glow
- **Glassmorphism UI** + Light/Dark Theme
- **System-Tray**
- **Auto-Refresh** (einstellbar, Standard 15 Min)
- **Desktop-Benachrichtigungen**
- **CSV-Export**
- Lokal-first, Keys bleiben auf deinem Gerät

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

- **OpenAI**: Admin Key → platform.openai.com → Organization → Admin Keys
- **Anthropic**: Admin Key (`sk-ant-admin…`) → console.anthropic.com → Settings → Admin Keys
- **xAI**: Management Key + Team-ID → console.x.ai
- **Gemini**: Aktuell Platzhalter (Cloud Billing API möglich)

## Hinweise

Bei Fehlern (falscher Key etc.) wird die Meldung direkt auf der Karte angezeigt.
