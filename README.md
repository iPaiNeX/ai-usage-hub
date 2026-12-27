# AI Usage Hub

Einheitliches, lokal laufendes Desktop-Dashboard für den Verbrauch und die Restkontingente deiner KI-Anbieter und Tools – mit Remote-Server-Monitoring, Team-Verwaltung, Multi-Keys, Projekten, KI-Agenten und optionaler Synchronisation.

## Features

- **19 Anbieter** in einem modernen Glassmorphism-Dashboard
- Echte API-Abfragen wo möglich + Key-Validierung + automatische Retries
- **Multi-Keys**: Persönlicher Key + Org-/Admin-Key getrennt
- **KI-Agenten** mit Tags, Kosten-Tracking, mehreren Sessions, Variablen und Tools (strukturierte Suche, Zusammenfassung)
- **Dashboard** mit Verbrauchscharts, Budget-Balken, Filter und Kosten nach Agent
- **Remote AI-Server** mit detaillierten Verlaufsdiagrammen (GPU/CPU/RAM)
- **Team & Enterprise** mit strengeren Rollenprüfungen
- **Globale Suche** über Agenten
- **Backup Export & Import** (JSON)
- **Akzentfarbe** wählbar
- **Reports**: Zusammenfassung + CSV-Export + optionale tägliche Notification
- **Budget-Warnungen**: Button prüft, ob Anbieter über 90 % des Budgets sind
- **Bessere Kosten-Schätzung** mit Modell-Preisen
- **Sicherheit**: Master-Passwort, Auto-Lock, Always-on-top
- Light/Dark Theme, lokal-first

## Installation

```bash
git clone https://github.com/iPaiNeX/ai-usage-hub.git
cd ai-usage-hub
npm install
npm run electron:dev
```

## Neu

- Strukturiertere Agenten-Suche mit Übersicht, Entwicklungen und verwandten Themen
- **Budgets-Button**: Zeigt Warnungen, wenn ein Anbieter über 90 % seines Budgets liegt

## Empfohlene Absicherung

- Tailscale oder Cloudflare Tunnel für Remote-Server
- Master-Passwort in der App
