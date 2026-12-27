# AI Usage Hub

Einheitliches, lokal laufendes Desktop-Dashboard für den Verbrauch und die Restkontingente deiner KI-Anbieter und Tools – mit Remote-Server-Monitoring, Team-Verwaltung, Multi-Keys, Projekten, KI-Agenten und optionaler Synchronisation.

## Features

- **19 Anbieter** in einem modernen Glassmorphism-Dashboard:
  OpenAI, Anthropic, xAI/Grok, Gemini, Mistral, OpenRouter, Groq, Together, Cohere, Perplexity, DeepSeek, Fireworks, ElevenLabs, Azure OpenAI, Stability AI, Replicate, Hugging Face, AI21, Ollama
- Echte API-Abfragen wo möglich + Key-Validierung + automatische Retries
- **Multi-Keys**: Persönlicher Key + Org-/Admin-Key getrennt
- **KI-Agenten** mit Tags, Kosten-Tracking, mehreren Sessions, Variablen (`{{name}}`) und Vorlagen
- **Dashboard** mit Verbrauchscharts, Budget-Balken, Filter (aktiv / Budget / Fehler) und Kosten nach Agent
- **Remote AI-Server** (Ollama + SSH, Multi-GPU, Historie, Schnellaktionen)
- **Team & Enterprise**:
  - Teams erstellen, Mitglieder hinzufügen / entfernen / Rollen ändern
  - Rollen: Owner, Admin, Member, Viewer
  - Aktivitäts-Log pro Team
  - Invite-Codes
- **Globale Suche** über Agenten
- **Backup Export & Import** (JSON) mit einem Klick
- **Akzentfarbe** wählbar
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

## Neue Funktionen

- **Backup importieren**: Upload-Symbol oben rechts (JSON-Datei)
- **Dashboard-Filter**: Dropdown rechts neben den Summen-Karten
- **Agenten-Sessions**: Im Agenten-Tab „Session“-Button + Dropdown
- **Variablen**: Werden automatisch erkannt (`{{variable}}` im System-Prompt) und als Formular angezeigt
- **Kosten nach Agent**: Eigene Karte im Dashboard
- **Akzentfarbe**: In den Einstellungen wählbar

## Team nutzen

1. Reiter **Team** öffnen
2. Team erstellen
3. Mitglieder hinzufügen und Rollen vergeben
4. Aktivitäts-Log einsehen

## Empfohlene Absicherung

- Tailscale oder Cloudflare Tunnel für Remote-Server
- Master-Passwort in der App
