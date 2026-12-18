# AI Usage Hub

Einheitliches, lokal laufendes Desktop-Dashboard für den Verbrauch und die Restkontingente deiner KI-Anbieter und Tools – mit Remote-Server-Monitoring und starker Absicherung.

## Features

- Alle gängigen Anbieter in einem modernen Glassmorphism-Dashboard
- Echte API-Abfragen wo möglich + Key-Validierung
- **Remote AI-Server** (Ollama + SSH):
  - Laufende Modelle, VRAM, GPU-Auslastung (nvidia-smi), CPU-Load, RAM, KI-Prozesse
  - Funktioniert über lokale IPs, **Tailscale** oder **Cloudflare Tunnel**
- **Sicherheit**:
  - Optionaler Master-Passwort-Schutz mit lokaler Verschlüsselung aller Keys und SSH-Daten
  - Auto-Lock nach Inaktivität
  - App-Sperrbildschirm
- **Netzwerk-Status**: Erkennung von Tailscale, Cloudflare WARP und VPN-Interfaces
- Kosten-Prognose, Budgets mit Alerts, historische Charts
- System-Tray, Auto-Refresh, CSV-Export, Einstellungen-Export/Import
- Light/Dark Theme
- Lokal-first (electron-store)

## Installation

```bash
git clone https://github.com/iPaiNeX/ai-usage-hub.git
cd ai-usage-hub
npm install
npm run electron:dev
```

## Empfohlene Absicherung für Remote-Server

1. **Tailscale** (am einfachsten): Installieren, Server im Tailscale-Netz erreichen, Host als Tailscale-IP oder MagicDNS eintragen.
2. **Cloudflare Tunnel / Zero Trust**: Ollama hinter Cloudflare Tunnel legen und den Cloudflare-Hostnamen verwenden.
3. Master-Passwort in der App setzen → alle sensiblen Daten werden lokal verschlüsselt.

Im Reiter **Sicherheit & Netzwerk** siehst du den aktuellen Status von Tailscale und Cloudflare WARP.
