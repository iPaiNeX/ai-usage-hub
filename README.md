# AI Usage Hub

Einheitliches, lokal laufendes Desktop-Dashboard für den Verbrauch und die Restkontingente deiner KI-Anbieter und Tools – mit Remote-Server-Monitoring, Team-Verwaltung, Multi-Keys, Projekten, **KI-Agenten (inkl. Kosten-Tracking, Tags und mehreren Sessions)** und optionaler Synchronisation.

## Features

- Alle gängigen Anbieter in einem modernen Glassmorphism-Dashboard
- Echte API-Abfragen wo möglich + Key-Validierung + automatische Retries
- **Multi-Keys**: Persönlicher Key + Org-/Admin-Key getrennt
- **KI-Agenten**:
  - Anlegen, Bearbeiten, Duplizieren, Löschen
  - Tags und Filterung
  - Vorlagen (Researcher, Coder, Analyst, Writer)
  - Variablen im System-Prompt (`{{variable}}`)
  - Mehrere Chat-Sessions pro Agent
  - Ungefähre Kosten pro Lauf und Gesamt pro Agent
  - Direkter Chat mit OpenAI, Anthropic, Groq, OpenRouter, xAI und Ollama
- **Dashboard**:
  - Verbrauchscharts der letzten Tage
  - Budget-Fortschrittsbalken mit Farbwarnung
  - Gesamt- und Agenten-Kosten
- **Remote AI-Server**:
  - Ollama und SSH (nvidia-smi)
  - Multi-GPU-Anzeige mit Auslastung und VRAM
  - Auslastungs-Historie (Mini-Chart)
  - Schnellaktion: Modell stoppen
- **Projekte / Tags** zur internen Verbrauchszuordnung
- **Team & Enterprise** mit Rollen und Sync
- **Sicherheit**: Master-Passwort, Auto-Lock, Always-on-top
- Kosten-Alarme, Prognose, Budgets, System-Tray, Export/Import
- Light/Dark Theme, lokal-first

## Installation

```bash
git clone https://github.com/iPaiNeX/ai-usage-hub.git
cd ai-usage-hub
npm install
npm run electron:dev
```

## Agenten nutzen

1. Reiter **Agenten** öffnen
2. Agenten anlegen (mit Tags), bearbeiten oder eine Vorlage wählen
3. Anbieter und Modell wählen (API-Key in den Einstellungen hinterlegen)
4. Im Chat-Bereich mit dem Agenten sprechen (mehrere Sessions möglich)
5. Kosten und Verlauf pro Session sehen

## Remote-Server

1. Reiter **Remote** öffnen
2. Ollama-URL oder SSH-Zugangsdaten hinterlegen
3. Status aktualisieren – GPUs, Modelle und Historie werden angezeigt

## Team-Synchronisation (optional)

### Cloudflare Worker
Im Ordner `cloudflare/` liegt ein fertiger Worker.

### Self-Hosted
Im Ordner `self-hosted/` liegt ein einfacher Node.js-Server.

## Empfohlene Absicherung

- Tailscale oder Cloudflare Tunnel für Remote-Server
- Master-Passwort in der App
