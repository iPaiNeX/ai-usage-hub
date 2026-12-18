# AI Usage Hub

Einheitliches, lokal laufendes Desktop-Dashboard für den Verbrauch und die Restkontingente deiner KI-Anbieter und Tools – mit Remote-Server-Monitoring, Team-Verwaltung und optionaler Multi-User-Synchronisation.

## Features

- Alle gängigen Anbieter in einem modernen Glassmorphism-Dashboard
- Echte API-Abfragen wo möglich + Key-Validierung
- **Remote AI-Server** (Ollama + SSH):
  - Laufende Modelle, VRAM, GPU-Auslastung (nvidia-smi), CPU-Load, RAM, KI-Prozesse
  - Funktioniert über lokale IPs, **Tailscale** oder **Cloudflare Tunnel**
- **Team & Enterprise**:
  - Teams erstellen, Mitglieder hinzufügen / entfernen
  - Rollen: Owner, Admin, Member, Viewer
  - Invite-Codes
  - **Optionale echte Synchronisation** über eigenen Cloudflare Worker
- **Sicherheit**:
  - Optionaler Master-Passwort-Schutz mit lokaler Verschlüsselung
  - Auto-Lock, App-Sperrbildschirm
- **Netzwerk-Status**: Tailscale, Cloudflare WARP, VPN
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

Im Ordner `cloudflare/` liegt ein fertiger Worker.

1. Cloudflare Account (kostenlos)
2. `cd cloudflare && npm install && wrangler login`
3. KV Namespace erstellen und in `wrangler.toml` eintragen
4. `wrangler deploy`
5. Die Worker-URL und den Team-Invite-Code in der App unter Team als Sync-URL / Token eintragen
6. Pull / Push nutzen, um Teams zwischen Geräten zu synchronisieren

Details stehen in `cloudflare/README.md`.

## Empfohlene Absicherung

- Tailscale oder Cloudflare Tunnel für Remote-Server
- Master-Passwort in der App
- Optional Cloudflare Access vor dem Worker
