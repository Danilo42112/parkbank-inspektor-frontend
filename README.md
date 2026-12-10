# Parkbank-Inspektor – Frontend

Ionic-/React-/TypeScript-Frontend für den Parkbank-Inspektor. Das Frontend liegt in einem eigenen Repository und kommuniziert mit dem separaten REST-Backend.

## Voraussetzungen

- Node.js **20.19+** oder **22.12+**
- npm (wird mit Node.js installiert)
- Das Backend läuft lokal unter `http://localhost:3000`
- Backend-Dokumentation: <http://localhost:3000/api-docs>

## Installation und Start

Im Ordner des Frontend-Repositories:

```sh
npm ci
```

Lege eine lokale `.env`-Datei auf Basis der Vorlage an.

PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```sh
cp .env.example .env
```

Die Vorlage enthält:

```dotenv
VITE_API_URL=http://localhost:3000/api
VITE_BACKEND_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=
```

Für den lokalen Start sind die API- und Backend-Adressen bereits passend. `VITE_GOOGLE_CLIENT_ID` wird nur benötigt, wenn Google Login konfiguriert und verwendet wird. Ändere `.env` lokal, nicht `.env.example`, und committe keine privaten Zugangsdaten.

Starte den Entwicklungsserver:

```sh
npm run dev -- --host localhost --port 5173 --strictPort
```
oder einfach nur
```sh
npm run dev
```
Öffne anschließend <http://localhost:5173/map>. Die Browser-Origin lautet **`http://localhost:5173`**. Wenn sich Host oder Port ändern, muss bei direkter API-Verbindung auch die erlaubte Origin in der Backend-Konfiguration (`CORS_ORIGINS`) angepasst und das Backend neu gestartet werden.

### CORS und Entwicklungsproxy

Die `.env.example`-Vorlage verbindet den Browser direkt mit `http://localhost:3000/api`. Dafür muss das Backend `http://localhost:5173` in `CORS_ORIGINS` erlauben.

Alternativ kann der Vite-Entwicklungsproxy verwendet werden: Setze in `.env` `VITE_API_URL=/api` und lasse `VITE_BACKEND_URL=http://localhost:3000` gesetzt. Vite leitet dann `/api`- und `/uploads`-Anfragen an das Backend weiter. Nach Änderungen an `.env` den Entwicklungsserver neu starten.

## Nützliche Befehle

```sh
npm run build       # TypeScript-Prüfung und Produktionsbuild
npm run preview     # Produktionsbuild lokal ansehen
npm run test:unit   # Unit-Tests
npm run test:e2e    # Playwright-End-to-End-Tests
npm run test        # Unit- und End-to-End-Tests
npm run lint        # ESLint, E2E-Typecheck und Prettier-Prüfung
```

Beim ersten End-to-End-Test kann es nötig sein, den Playwright-Browser zu installieren:

```sh
npx playwright install chromium
```

## Fehlerbehebung

- **API nicht erreichbar:** Prüfe, ob das Backend unter `http://localhost:3000` läuft und die API-Dokumentation unter `/api-docs` erreichbar ist.
- **CORS-Fehler:** Bei direkter API-Verbindung `http://localhost:5173` in `CORS_ORIGINS` eintragen. Prüfe außerdem, ob der Frontend-Port tatsächlich `5173` ist.
- **Falsche API-/Bildadressen:** `VITE_API_URL` und `VITE_BACKEND_URL` in `.env` prüfen. Danach Vite neu starten.
- **Port 5173 belegt:** Den Prozess auf diesem Port beenden oder einen anderen Port verwenden und die neue Browser-Origin auch in `CORS_ORIGINS` eintragen.
