# Changelog

## 1.3.0 – 2026-12-27

### Added
- Saubere, vollständige `main/index.ts` mit allen Handlern an einem Ort
- Optionale echte Agenten-Web-Suche (Tavily API-Key)
- **Echte Chat-Completions** für OpenAI, Anthropic, xAI, Gemini, Groq, Together, OpenRouter, Fireworks
- **SSH-Remote-Status** mit nvidia-smi und CPU-Abfrage
- **Vollständiges Preload** mit allen API-Methoden
- **AgentForm** und **RemoteForm** in die UI eingebunden
- **SettingsPanel** vollständig in den Sicherheit-Tab integriert (API-Keys, Budgets, Master-Passwort)
- **Session-Historie** wird im Chat angezeigt
- Chat-Historie wird in Sessions gespeichert
- **Vollständige UI** mit allen Tabs und Funktionen
- Version auf 1.3.0 angehoben

### Improved
- Bessere Kosten-Schätzung für Agenten
- Konsolidierte Team-Rollenprüfung
- Einheitliches Backup-Export/Import

### Fixed
- Fragmentierte Dateien durch Teilstücke bereinigt
- Fehlende Tabs und Buttons in der UI wiederhergestellt
- SettingsPanel war vorhanden, aber nicht eingebunden
