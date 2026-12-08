# OneDev – Dagen i felt

Klikkbar prototype laget av team **IT-DEFEND** i Design Sprint-emnet ved Høyskolen Kristiania.
Prosjektet har tre deler som kjører sammen på din egen PC:

| Del | Hva det er | Mappe |
| --- | --- | --- |
| Feltappen | Mobilapp for håndverkere i felt: dagsplan, oppdrag, tale, vakt og kart | roten (`src/`) |
| Kontorwebben | Nettside for kontoret og leder: dagens oppdrag, hva som haster, kart og lederinnsyn | `onedev-kontor/` |
| Serveren (API) | Liten Node-server med demooppdragene som kontorwebben henter | `onedev-kontor/server/` |

Bygget med **React + TypeScript + Vite**. All data er demodata. Ingen ekte personer, posisjoner, SMS eller innlogging sendes noe sted.

## Krav

- **Node.js 22.14 eller nyere.** Last ned LTS-versjonen fra [nodejs.org](https://nodejs.org). npm følger med.
- **Internett** for:
  - første oppstart (pakkene installeres med `npm ci`)
  - kart (OpenStreetMap)
  - adresseoppslag (Kartverket)
  - talegjenkjenning i feltappen. Den bruker nettleserens tale-tjeneste, og den fungerer best i Chrome eller Edge.

## Oppstart

Pakk ut zip-filen, åpne en terminal i mappa og kjør:

```bash
node start.mjs
```

(`npm start` gjør det samme.)

Dette skjer da:

1. Skriptet sjekker at Node er 22.14 eller nyere. Hvis ikke, sier det hva du må installere, og stopper.
2. Det sjekker at portene **3001**, **5173** og **5174** er ledige.
3. Det kjører `npm ci` i roten og i `onedev-kontor/` hvis pakkene mangler. Første gang tar dette et par minutter.
4. Det starter serveren (port 3001), feltappen (port 5173) og kontorwebben (port 5174). Alt lytter bare på `127.0.0.1`, så ingenting er åpent for andre på nettverket.
5. Når alle tre svarer, åpnes feltappen og kontorwebben av seg selv i **hver sin fane i standard nettleser**. Kontorwebben åpnes sist, så det er den du ser først. Skriptet venter i opptil 120 sekunder på at alt svarer.
6. Terminalen viser adressene og demokontoene.

Du trenger ikke åpne noe for hånd. Fanene er:

- Kontorwebben: <http://127.0.0.1:5174>
- Feltappen: <http://127.0.0.1:5174/felt/>

Feltappen vises gjennom kontorwebbens adresse. Da kan kontoret lese det som lagres i feltappen. Prøv for eksempel å trykke **Fullført** på et oppdrag i feltappen og se det på kontoret. Lukker du en fane, åpner du adressen igjen i **samme nettleser**.

**Stopp alt med Ctrl+C** i terminalen. Skriptet stopper alle tre delene og sjekker at portene er ledige igjen. Krasjer én av delene, stopper skriptet de andre også.

## Hvis en port er opptatt

Da skriver skriptet for eksempel `Port 5173 (brukes av feltappen) er opptatt.` og stopper uten å starte noe.

Slik løser du det:

1. Kjører prosjektet allerede i et annet terminalvindu? Trykk Ctrl+C der, eller lukk vinduet.
2. Ellers: finn programmet som bruker porten og lukk det.
   - Windows (PowerShell): `Get-NetTCPConnection -LocalPort 5173 -State Listen | Select-Object OwningProcess`, og deretter `Get-Process -Id <nummeret>` for å se navnet.
   - Mac/Linux: `lsof -i :5173`
3. Hjelper ikke det, start PC-en på nytt og kjør `node start.mjs` igjen.

Portene er faste fordi kontorwebben er satt opp til å finne feltappen på 5173 og serveren på 3001.

## Logge inn med demokonto

Alle kontoene er fiktive. **Passordet sjekkes ikke** i demoen, fordi ekte innlogging krever en server med brukerdatabase.

| App | E-post | Rolle |
| --- | --- | --- |
| Kontorwebben | `kontor@onedev.example` | Kontormedarbeider |
| Kontorwebben | `leder@onedev.example` | Leder (ser også Lederinnsyn) |
| Feltappen | `ansatt@example.com` | Ansatt i felt |

- **Kontorwebben:** trykk på en av demoknappene, eller skriv e-posten.
- **Feltappen:** trykk **Demo: ansatt**. SMS-koden (`482915`) fylles inn av seg selv etter noen sekunder. Passnøkkel kan hoppes over med **Ikke nå**.

Feltappen er bare for ansatte i felt. Kontor og leder bruker kontorwebben.

## Hva zip-filen ikke inneholder

| Mappe | Hvorfor den ikke er med |
| --- | --- |
| `node_modules/` | Pakkene er store og laget for hvert operativsystem. `start.mjs` installerer dem med `npm ci` fra `package-lock.json`, så du får nøyaktig de samme versjonene som vi brukte. |
| `dist/` | Ferdigbygget versjon. Den lages med `npm run build` og trengs ikke for å kjøre prototypen lokalt. |
| `onedev-kontor/.data/` | Endringer serveren har lagret under testing. Uten den starter serveren med rene demodata. Mappa lages på nytt første gang noe lagres. |

## Hva appen kan

| Funksjon | Hvor i koden |
| --- | --- |
| Språkvalg (norsk, engelsk, polsk, litauisk, latvisk, rumensk) – hele appen bytter språk | `src/i18n/translations.ts` |
| Innlogging med jobbkonto + SMS-kode + passnøkkel | `src/screens/Onboarding.tsx` |
| Hjem med dagsplan, neste oppdrag og fast bunnmeny | `src/screens/Home.tsx`, `src/components/ui.tsx` |
| Kart med OpenStreetMap (Leaflet) + adresseoppslag via Kartverket/Geonorge | `src/geo/`, `src/screens/MapScreens.tsx` |
| Snakk inn jobben (ekte talegjenkjenning i Chrome/Edge/Safari), talekommandoer, tidtaking | `src/screens/Voice.tsx`, `src/voice/` |
| Vakt med tidtaker, statistikk og logg | `src/screens/ShiftProfile.tsx` |
| Tilstand (lagres i nettleseren) og navigasjon | `src/state/AppContext.tsx` |
| Demodata (oppdrag, kunder) | `src/data/jobs.ts` |
| Kontorwebben og serveren | `onedev-kontor/` (se `onedev-kontor/README.md`) |

## For utviklere i teamet

`node start.mjs` er laget for eksaminator. Når du utvikler, kan du starte delene hver for seg. Se `onedev-kontor/README.md` og `docs/dokumentasjon-mlkias.md`.

```bash
npm ci           # første gang
npm run dev      # bare feltappen, på http://localhost:5173
npm run build    # lager ferdig versjon i dist/ (sjekker også TypeScript-feil)
```

### Slik jobber vi sammen

1. Hent siste versjon: `git pull`
2. Lag din egen gren: `git checkout -b navn/kort-beskrivelse` (f.eks. `faisal/kamera`)
3. Gjør endringer, test med `npm run dev`, og sjekk at `npm run build` går uten feil
4. `git add .` → `git commit -m "Kort beskrivelse"` → `git push -u origin navn/kort-beskrivelse`
5. Lag en **Pull Request** på GitHub og be en annen i teamet se over før den merges til `main`

Knytt gjerne PR-en til saken i Scrumwise-backloggen (skriv navnet på saken i beskrivelsen).

### Legge til eller endre tekst

All tekst ligger i `src/i18n/translations.ts`. Legg nøkkelen inn i `no` først, så i de andre språkene.
TypeScript gir feil hvis et språk mangler en nøkkel. Bruk teksten i en komponent med `t('nøkkel')`.

> Oversettelsene til polsk, litauisk, latvisk og rumensk bør sjekkes av noen som snakker språket før appen brukes på ekte.

### Publisere på nett (GitHub Pages)

Repoet har en ferdig workflow i `.github/workflows/deploy.yml`.
Slå den på under **Settings → Pages → Source: GitHub Actions**. Etter neste push til `main` får feltappen en lenke som kan åpnes på mobil.
Bare feltappen publiseres. Kontorwebben og serveren må kjøres lokalt med `node start.mjs`.
