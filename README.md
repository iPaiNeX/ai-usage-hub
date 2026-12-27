# AI Usage Hub

Einheitliches, lokal laufendes Desktop-Dashboard für den Verbrauch und die Restkontingente deiner KI-Anbieter und Tools – mit Remote-Server-Monitoring, Team-Verwaltung, Multi-Keys, Projekten, KI-Agenten und optionaler Synchronisation.

## Features

- **19 Anbieter** in einem modernen Glassmorphism-Dashboard:
  OpenAI, Anthropic, xAI/Grok, Gemini, Mistral, OpenRouter, Groq, Together, Cohere, Perplexity, DeepSeek, Fireworks, ElevenLabs, Azure OpenAI, Stability AI, Replicate, Hugging Face, AI21, Ollama
- Echte API-Abfragen wo möglich + Key-Validierung + automatische Retries
- **Multi-Keys**: Persönlicher Key + Org-/Admin-Key getrennt
- **KI-Agenten** mit Tags, Kosten-Tracking, mehreren Sessions und Vorlagen
- **Dashboard** mit Verbrauchscharts und Budget-Balken
- **Remote AI-Server** (Ollama + SSH, Multi-GPU, Historie, Schnellaktionen)
- **Team & Enterprise**:
  - Teams erstellen, Mitglieder hinzufügen / entfernen / Rollen ändern
  - Rollen: Owner, Admin, Member, Viewer
  - Aktivitäts-Log pro Team
  - Invite-Codes
- **Globale Suche** über Agenten
- **Backup-Export** (JSON) mit einem Klick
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

## Team nutzen

1. Reiter **Team** öffnen
2. Team erstellen
3. Mitglieder hinzufügen und Rollen vergeben
4. Aktivitäts-Log einsehen

## Backup

Oben rechts auf das Download-Symbol klicken – es wird eine JSON-Datei mit Schlüsseln, Agenten und Teams heruntergeladen.

## Empfohlene Absicherung

- Tailscale oder Cloudflare Tunnel für Remote-Server
- Master-Passwort in der App
