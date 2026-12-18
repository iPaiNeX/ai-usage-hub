# AI Usage Hub

Ein einheitliches, lokal laufendes Desktop-Dashboard für den Verbrauch und die Restkontingente deiner KI-Anbieter (OpenAI / ChatGPT, Anthropic / Claude, xAI / Grok und erweiterbar).

## Was enthalten ist (Best of)

- **Übersichtliche Karten** mit Verbrauch und „noch übrig“ (inspiriert von Tokenmeter)
- **Spend-Trends und Charts** (inspiriert von ModelMeter)
- **Lokale Speicherung** der Admin-/Management-Keys
- **Schöne, moderne Oberfläche** mit Tailwind CSS, Dark Mode Unterstützung und klarer Struktur
- **Erweiterbar** für zukünftige Anbieter

## Installation & Start

```bash
cd ai-usage-hub
npm install
npm run electron:dev
```

Für eine installierbare Version (Windows / Linux):

```bash
npm run electron:build
```

Die fertigen Installer landen im Ordner `release/`.

## API Keys

Du brauchst **Admin- oder Management-Keys** (nicht die normalen Inference-Keys):

- **OpenAI**: Admin Key von platform.openai.com → Organization → Admin Keys
- **Anthropic**: Admin Key von console.anthropic.com → Settings → Admin Keys
- **xAI**: Management Key von console.x.ai

Die Keys bleiben lokal auf deinem Rechner.

## Hinweise

Die aktuelle Version enthält die vollständige UI und die Struktur für echte API-Abfragen. Die Demo-Daten können durch echte Aufrufe der Provider-Usage-Endpunkte ersetzt werden (siehe `src/main/index.ts`).

Das Projekt ist Open Source (MIT) und lokal-first.
