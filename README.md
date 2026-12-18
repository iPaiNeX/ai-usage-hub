# AI Usage Hub

Einheitliches, lokal laufendes Desktop-Dashboard für den Verbrauch und die Restkontingente deiner KI-Anbieter und Tools – mit Remote-Server-Monitoring, Team-Verwaltung, Multi-Keys, Projekten und optionaler Synchronisation.

## Features

- Alle gängigen Anbieter in einem modernen Glassmorphism-Dashboard
- Echte API-Abfragen wo möglich + Key-Validierung + automatische Retries
- **Multi-Keys**: Persönlicher Key + Org-/Admin-Key getrennt
- **Projekte / Tags** zur internen Verbrauchszuordnung
- **Remote AI-Server** (Ollama + SSH):
  - Laufende Modelle, VRAM, GPU-Auslastung (nvidia-smi), CPU-Load, RAM, KI-Prozesse
  - Funktioniert über lokale IPs, **Tailscale** oder **Cloudflare Tunnel**
- **Team & Enterprise**:
  - Teams erstellen, Mitglieder hinzufügen / entfernen
  - Rollen: Owner, Admin, Member, Viewer
  - Invite-Codes
  - **Sync-Buttons** (Pull / Push) direkt in der Team-Ansicht
  - Optionale Synchronisation über Cloudflare Worker **oder Self-Hosted Server**
- **Sicherheit**:
  - Optionaler Master-Passwort-Schutz mit lokaler Verschlüsselung
  - Auto-Lock, App-Sperrbildschirm
  - **Always-on-top** Toggle
- **Kosten-Alarme** per Desktop-Notification
- Kosten-Prognose, Budgets, Charts, System-Tray, Export/Import
- Light/Dark Theme, lokal-first

## Installation

```bash
git clone https://github.com/iPaiNeX/ai-usage-hub.git
cd ai-usage-hub
npm install
npm run electron:dev
```

## Team-Synchronisation (optional)

### Cloudflare Worker
Im Ordner `cloudflare/` liegt ein fertiger Worker. Details in `cloudflare/README.md`.

### Self-Hosted
Im Ordner `self-hosted/` liegt ein einfacher Node.js-Server:

```bash
cd self-hosted
npm install
node server.js
```

URL `http://localhost:8787` + beliebiger Token in der App unter Team → Sync eintragen.

## Empfohlene Absicherung

- Tailscale oder Cloudflare Tunnel für Remote-Server
- Master-Passwort in der App
- Optional Cloudflare Access vor dem Worker
