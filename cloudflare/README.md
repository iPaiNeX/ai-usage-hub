# AI Usage Hub – Sync Backend (Cloudflare Worker)

Optionaler Server für echte Multi-User-Synchronisation von Teams.

## Setup

1. Cloudflare Account erstellen (kostenloser Plan reicht)
2. Wrangler installieren: `npm install -g wrangler`
3. Login: `wrangler login`
4. KV Namespace erstellen:
   ```bash
   wrangler kv:namespace create TEAM_KV
   ```
5. Die IDs in `wrangler.toml` eintragen
6. Deployen:
   ```bash
   cd cloudflare
   npm install
   wrangler deploy
   ```
7. Die Worker-URL (z.B. `https://ai-usage-hub-sync.your-subdomain.workers.dev`) in der App unter Team → Sync eintragen.

## Auth

Jeder Team-Token (Invite-Code) ist gleichzeitig der Zugriffsschlüssel (`X-Team-Token` Header).

## Sicherheit

- Alle Daten liegen in deinem eigenen Cloudflare-Account
- Kein zentrales Backend von uns
- Optional mit Cloudflare Access absichern
