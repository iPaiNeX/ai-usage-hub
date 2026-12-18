# Self-Hosted Sync Server

Einfacher Node.js-Server als Alternative zu Cloudflare Workers.

```bash
cd self-hosted
npm install
node server.js
```

Dann in der App unter Team → Sync die URL `http://localhost:8787` und einen beliebigen Token eintragen.

Daten werden nur im Speicher gehalten (Neustart löscht sie). Für Produktion persistente Speicherung hinzufügen.
