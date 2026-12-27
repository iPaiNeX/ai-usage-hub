# AI Usage Hub

Einheitliches, lokal laufendes Desktop-Dashboard für den Verbrauch und die Restkontingente deiner KI-Anbieter und Tools – mit Remote-Server-Monitoring, Team-Verwaltung, Multi-Keys, Projekten, KI-Agenten und optionaler Synchronisation.

## Features

- **19 Anbieter** in einem modernen Glassmorphism-Dashboard (einheitliches Design)
- Echte API-Abfragen wo möglich + Key-Validierung + automatische Retries
- **Multi-Keys**: Persönlicher Key + Org-/Admin-Key getrennt
- **KI-Agenten** mit Tags, Kosten-Tracking, mehreren Sessions, Variablen und Tools (Suche, Zusammenfassung)
- **Dashboard** mit Verbrauchscharts, Budget-Balken, Filter, Kosten nach Agent und Hover-Effekten
- **Remote AI-Server** mit detaillierten Verlaufsdiagrammen (GPU/CPU/RAM)
- **Team & Enterprise** mit Rollenprüfungen und Aktivitäts-Log
- **Globale Suche** über Agenten
- **Backup Export & Import** (JSON) + **CSV-Report**
- **Akzentfarbe** wählbar + Light/Dark Theme
- **Reports**: Zusammenfassung + CSV-Export + optionale tägliche Notification
- **Budget-Warnungen**
- **Bessere Kosten-Schätzung** mit Modell-Preisen
- **Sicherheit**: Master-Passwort, Auto-Lock, Always-on-top
- Lokal-first, glassmorphism UI mit konsistenten rounded-2xl/3xl, backdrop-blur und Übergängen

## Installation

```bash
git clone https://github.com/iPaiNeX/ai-usage-hub.git
cd ai-usage-hub
npm install
npm run electron:dev
```

## Design

Alle Tabs (Dashboard, Agenten, Remote, Team, Sicherheit) nutzen dasselbe Glassmorphism-Design mit:
- `glass` Klassen (backdrop-blur + transparente Hintergründe)
- Einheitliche Rundungen (`rounded-2xl` / `rounded-3xl`)
- Hover-Effekte und sanfte Transitions
- Light/Dark Theme + wählbare Akzentfarbe

## Empfohlene Absicherung

- Tailscale oder Cloudflare Tunnel für Remote-Server
- Master-Passwort in der App
