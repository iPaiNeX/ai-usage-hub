# AI Usage Hub

Einheitliches, lokal laufendes Desktop-Dashboard für den Verbrauch und die Restkontingente deiner KI-Anbieter und Tools – mit Remote-Server-Monitoring, Team-Verwaltung, Multi-Keys, Projekten, KI-Agenten und optionaler Synchronisation.

## Features

- **19 Anbieter** in einem modernen Glassmorphism-Dashboard
- Echte API-Abfragen wo möglich + Key-Validierung + automatische Retries
- **Multi-Keys**: Persönlicher Key + Org-/Admin-Key getrennt
- **KI-Agenten** mit Tags, Kosten-Tracking, mehreren Sessions, Variablen (`{{name}}`) und Vorlagen
- **Dashboard** mit Verbrauchscharts, Budget-Balken, Filter und Kosten nach Agent
- **Remote AI-Server** mit detaillierten Verlaufsdiagrammen (GPU/CPU/RAM)
- **Team & Enterprise**:
  - Teams erstellen, Mitglieder hinzufügen / entfernen / Rollen ändern
  - **Strengere Rollenprüfung** (Owner/Admin erforderlich für Änderungen)
  - Aktivitäts-Log pro Team
  - Invite-Codes
- **Globale Suche** über Agenten
- **Backup Export & Import** (JSON)
- **Akzentfarbe** wählbar
- **Sicherheit**: Master-Passwort, Auto-Lock, Always-on-top
- Light/Dark Theme, lokal-first

## Installation

```bash
git clone https://github.com/iPaiNeX/ai-usage-hub.git
cd ai-usage-hub
npm install
npm run electron:dev
```

## Neu in dieser Version

- Team-Rollen werden strenger geprüft (nur Owner/Admin dürfen Mitglieder verwalten)
- Remote-Server zeigen Verlaufsdiagramme für GPU-, CPU- und RAM-Auslastung

## Empfohlene Absicherung

- Tailscale oder Cloudflare Tunnel für Remote-Server
- Master-Passwort in der App
