# OneDev Kontor

Kontorwebben lar kontoret og leder se dagens oppdrag, hva som er gjort i felt og hva som haster. Mappa inneholder også serveren (API-et) med demooppdragene.

## Start

Det enkleste er å starte hele prosjektet fra roten:

```bash
node start.mjs
```

Det starter serveren, feltappen og kontorwebben og kobler dem sammen. Se `README.md` i roten.

### Starte delene hver for seg

Kjør `npm ci` i roten første gang. Bruk en egen terminal for hver kommando, og kjør alt fra roten.

| Del | Kommando (fra roten) | Adresse |
| --- | --- | --- |
| Serveren (API) | `npm run dev:api` | http://127.0.0.1:3001/api/jobs |
| Kontorwebben | `npm run dev:kontor` | http://127.0.0.1:5174 |

Kontorwebben henter oppdragene fra serveren, så serveren må kjøre først.

### Koble til feltappen

Kontoret ser feltappens data bare når begge vises på samme adresse i samme nettleser. Feltappen startes da under `/felt/`, og kontorwebben får vite porten med `FIELD_APP_PORT`.

1. Serveren: `npm run dev:api`
2. Feltappen: `npm run dev -w apps/felt -- --host 127.0.0.1 --port 5173 --base /felt/ --strictPort`
3. Kontorwebben:
   - PowerShell: `$env:FIELD_APP_PORT = "5173"; npm.cmd run dev:kontor`
   - Mac/Linux: `FIELD_APP_PORT=5173 npm run dev:kontor`

Åpne http://127.0.0.1:5174 og http://127.0.0.1:5174/felt/ i hver sin fane i samme nettleser. `node start.mjs` gjør alt dette for deg.

## Logge inn

Trykk **Kontormedarbeider** eller **Leder**, eller skriv e-posten. Passordet sjekkes ikke i demoen, og ingen passord står i koden. Ekte innlogging krever en server.

| E-post | Rolle |
| --- | --- |
| `kontor@onedev.example` | Kontormedarbeider |
| `leder@onedev.example` | Leder (ser også **Lederinnsyn**) |

## Hva kontorwebben kan

- Bla mellom dager og se oppdragene i en liste og på kart.
- Se registreringer fra feltappen, og merke saker som håndtert under **Haster**.
- Se hvem som er på vakt under **Ansatte**. Når feltappen er koblet til, følger statusen det den ansatte gjør i feltappen.
- Som leder: åpne **Lederinnsyn** og se hvordan et posisjonsoppslag fungerer med et demopunkt. Posisjon vises bare mens den ansatte er på vakt.

## Prøv sammen med feltappen

Logg inn i feltappen med **Demo: ansatt**. Åpne **Befaring kjøkken**, trykk **Skriv** og lagre et resultat, eller trykk **Fullført**. Sjekk samme oppdrag på kontoret. Trykk **Angre** i feltappen, så går endringen tilbake.

Feltappen lagrer i nettleseren. Derfor virker koblingen bare i samme nettleser på samme PC. Synk mellom ulike enheter krever at feltappen sender registreringene til et felles API.

## Hvor ligger koden?

| Mappe | Innhold |
| --- | --- |
| `src/app/` | Hovedsiden og sidemenyen |
| `src/features/` | Sidene: `overview` (oversikt), `jobs` (oppdrag), `map` (kart), `team` (ansatte og vakter), `access` (lederinnsyn), `login` (innlogging) |
| `src/lib/` | Henting av oppdrag og koblingen til feltappen |
| `src/styles/` | Farger og stiler |
| `server/` | Serveren (API-et) |
| `../../packages/shared/` | Kode som begge appene bruker: roller, API-klient og CSP |

Serveren starter med demodataene i `server/demoJobs.mjs`. Første gang noe lagres, lages `.data/jobs.json`, og serveren bruker den etter det. Slett mappa `.data/` for å starte med rene demodata.

## Bygg og test

Fra roten:

```bash
npm run build -w apps/kontor   # sjekker at kontorwebben bygger
npm test -w apps/kontor        # lagring (test:sync) og fargekontrast (test:contrast)
```
