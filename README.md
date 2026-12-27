# AI Usage Hub

Einheitliches, lokal laufendes Desktop-Dashboard für den Verbrauch und die Restkontingente deiner KI-Anbieter und Tools – mit Remote-Server-Monitoring, Team-Verwaltung, Multi-Keys, Projekten, **KI-Agenten (inkl. vollständiger Verwaltung)** und optionaler Synchronisation.

## Features

- Alle gängigen Anbieter in einem modernen Glassmorphism-Dashboard
- Echte API-Abfragen wo möglich + Key-Validierung + automatische Retries
- **Multi-Keys**: Persönlicher Key + Org-/Admin-Key getrennt
- **KI-Agenten mit vollständiger Verwaltung**:
  - Agenten anlegen, bearbeiten, duplizieren und löschen
  - Vorlagen (Researcher, Coder, Analyst, Writer)
  - Direkter Chat-Runner mit OpenAI, Anthropic, Groq, OpenRouter, xAI und Ollama
  - Session-Verlauf pro Agent (löschbar)
- **Projekte / Tags** zur internen Verbrauchszuordnung
- **Remote AI-Server** (Ollama + SSH)
- **Team & Enterprise** mit Rollen und Sync
- **Sicherheit**: Master-Passwort, Auto-Lock, Always-on-top
- Kosten-Alarme, Prognose, Budgets, Charts, System-Tray, Export/Import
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
2. Agenten anlegen, bearbeiten oder eine Vorlage wählen
3. Anbieter und Modell wählen (API-Key muss in den Einstellungen hinterlegt sein)
4. Im Chat-Bereich mit dem Agenten sprechen
5. Verlauf pro Agent löschen oder Agenten duplizieren

## Team-Synchronisation (optional)

### Cloudflare Worker
Im Ordner `cloudflare/` liegt ein fertiger Worker.

### Self-Hosted
Im Ordner `self-hosted/` liegt ein einfacher Node.js-Server.

## Empfohlene Absicherung

- Tailscale oder Cloudflare Tunnel für Remote-Server
- Master-Passwort in der App
