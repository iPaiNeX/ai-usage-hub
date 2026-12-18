# AI Usage Hub

Einheitliches, lokal laufendes Desktop-Dashboard für den Verbrauch und die Restkontingente deiner KI-Anbieter (OpenAI, Anthropic/Claude, xAI/Grok).

## Neu in dieser Version

- **Echte API-Abfragen** für OpenAI (Costs), Anthropic (Cost Report) und xAI (Management Usage)
- **Historische Daten** werden lokal gespeichert → echte Trend-Charts
- **Budgets** pro Anbieter + Fortschrittsbalken (wird rot bei ≥80 %)
- **„Noch übrig“** als große Hauptzahl
- **System-Tray** (Fenster minimieren lässt App laufen)
- **Desktop-Benachrichtigungen** bei 80 % Budget
- **Dark-Mode-Toggle**
- **CSV-Export** der Historie
- Sortierung nach „am nächsten am Limit“
- Bessere Fehleranzeige

## Installation & Start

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

Du brauchst **Admin- oder Management-Keys**:

- **OpenAI**: Admin Key → platform.openai.com → Organization → Admin Keys
- **Anthropic**: Admin Key (`sk-ant-admin…`) → console.anthropic.com → Settings → Admin Keys
- **xAI**: Management Key + **Team-ID** → console.x.ai → Settings → Management Keys

Keys bleiben lokal auf deinem Gerät.

## Hinweise

Die API-Aufrufe nutzen die offiziellen Admin-/Management-Endpunkte. Bei Fehlern (falscher Key, fehlende Berechtigung) wird die Meldung direkt auf der Karte angezeigt.

Das Projekt ist Open Source (MIT) und lokal-first.
