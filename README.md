# OneDev – Feltlogg

Klikkbar prototype laget av team **IT-DEFEND** i Design Sprint-emnet ved Høyskolen Kristiania.
Prosjektet har tre deler som kjører sammen på din egen PC:

| Del | Hva det er | Mappe |
| --- | --- | --- |
| Feltappen | Mobilapp for håndverkere i felt: dagsplan, oppdrag, tale, vakt og kart | `apps/felt/` |
| Kontorwebben | Nettside for kontoret og leder: dagens oppdrag, hva som haster, kart og lederinnsyn | `apps/kontor/` |
| Serveren (API) | Liten Node-server med demooppdragene som kontorwebben henter | `apps/kontor/server/` |

Bygget med **React + TypeScript + Vite**, som npm workspaces i ett repo. Oppdrag og innlogging bruker demodata. Feltappen kan bruke GPS på vakt hvis posisjon er slått på og brukeren gir nettleseren tilgang. Kontoret bruker et simulert punkt og får bare vite om posisjon er slått av.

## Mappestruktur

| Mappe | Innhold |
| --- | --- |
| `apps/felt/` | Feltappen |
| `apps/kontor/` | Kontorwebben, og serveren i `apps/kontor/server/` |
| `packages/shared/` | Kode som begge appene bruker: roller og tilgang, API-klient, datakontrakt og CSP |
| `start.mjs` | Startskriptet som starter alt med en kommando |
| `docs/` | Dokumentasjon av oppgavene til hver i teamet |

## Krav

- **Node.js 22.18 eller nyere.** `start.mjs` godtar 22.14, men testene trenger 22.18. Last ned LTS-versjonen fra [nodejs.org](https://nodejs.org). npm følger med.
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
3. Det kjører `npm ci` i roten hvis pakkene mangler (npm workspaces installerer pakkene til begge appene). Første gang tar dette et par minutter.
4. Det starter serveren (port 3001), feltappen (port 5173) og kontorwebben (port 5174). Alt lytter bare på `127.0.0.1`, så ingenting er åpent for andre på nettverket.
5. Når alle tre svarer, åpnes feltappen og kontorwebben av seg selv i **hver sin fane i standard nettleser**. Kontorwebben åpnes sist, så det er den du ser først. Skriptet venter i opptil 120 sekunder på at alt svarer.
6. Terminalen viser adressene og demokontoene.

Du trenger ikke åpne noe for hånd. Fanene er:

- Kontorwebben: <http://127.0.0.1:5174>
- Feltappen: <http://127.0.0.1:5174/felt/>

Feltappen vises gjennom kontorwebbens adresse. Da kan kontoret lese det som lagres i feltappen. Prøv for eksempel å trykke **Fullført** på et oppdrag i feltappen og se det på kontoret. Lukker du en fane, åpner du adressen igjen i **samme nettleser**.

Under **Meg** i feltappen kan du endre tekststørrelse, tema og varsler. Varslene vises i den åpne feltappen når oppdrag endres i API-et.

Vil du sjekke posisjon: start vakt i feltappen, og logg inn som **Leder** på kontorwebben i den andre fanen. Slår du av **Posisjon følger vakta** under Meg, viser kontoret «Posisjon er slått av» under **Ansatte**.

**Stopp alt med Ctrl+C** i terminalen. Skriptet stopper alle tre delene og sjekker at portene er ledige igjen. Krasjer en av delene, stopper skriptet de andre også.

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
- **Feltappen:** trykk **Demo: ansatt**. SMS-koden er tilfeldig hver gang og fylles inn av seg selv etter noen sekunder (eller trykk på SMS-varselet øverst). Passnøkkel kan hoppes over med **Ikke nå**.

Feltappen er bare for ansatte i felt. Kontor og leder bruker kontorwebben.

## Hva zip-filen ikke inneholder

| Mappe | Hvorfor den ikke er med |
| --- | --- |
| `node_modules/` | Pakkene er store og laget for hvert operativsystem. `start.mjs` installerer dem med `npm ci` fra `package-lock.json`, så du får nøyaktig de samme versjonene som vi brukte. |
| `apps/felt/dist/`, `apps/kontor/dist/` | Ferdigbygget versjon. Den lages med `npm run build` og trengs ikke for å kjøre prototypen lokalt. |
| `apps/kontor/.data/` | Endringer serveren har lagret under testing. Uten den starter serveren med rene demodata. Mappa lages på nytt første gang noe lagres. |

## Hva appen kan

| Funksjon | Hvor i koden |
| --- | --- |
| Språkvalg (norsk, engelsk, polsk, litauisk, latvisk, rumensk) – hele appen bytter språk | `apps/felt/src/i18n/translations.ts` |
| Innlogging med jobbkonto + SMS-kode + passnøkkel | `apps/felt/src/screens/Onboarding.tsx` |
| Hjem med dagsplan, neste oppdrag og fast bunnmeny | `apps/felt/src/screens/Home.tsx`, `apps/felt/src/components/ui.tsx` |
| Kart med OpenStreetMap (Leaflet) + adresseoppslag via Kartverket/Geonorge | `apps/felt/src/geo/`, `apps/felt/src/screens/MapScreens.tsx` |
| Snakk inn jobben (ekte talegjenkjenning i Chrome/Edge/Safari), talekommandoer, tidtaking | `apps/felt/src/screens/Voice.tsx`, `apps/felt/src/voice/` |
| Vakt med tidtaker, statistikk og logg | `apps/felt/src/screens/ShiftProfile.tsx` |
| Tilstand (lagres i nettleseren) og navigasjon | `apps/felt/src/state/AppContext.tsx` |
| Demodata (oppdrag, kunder) | `apps/felt/src/data/jobs.ts` |
| Meg: tekststørrelse, tema, varsler og posisjon | `apps/felt/src/screens/ProfileScreen.tsx`, `apps/felt/src/state/Preferences.tsx` |
| Roller og tilgang (felles for begge appene) | `packages/shared/roles.ts` |
| Automatisk utlogging etter 15 minutter uten aktivitet | `apps/felt/src/state/session.ts` |
| Content Security Policy i det ferdige bygget | `packages/shared/csp.ts` |
| Kontorwebben og serveren | `apps/kontor/` (se `apps/kontor/README.md`) |

## For utviklere i teamet

`node start.mjs` er laget for eksaminator. Når du utvikler, kan du starte delene hver for seg. Se `apps/kontor/README.md` og `docs/dokumentasjon-mlkias.md`.

```bash
npm ci               # første gang
npm run dev          # bare feltappen, på http://localhost:5173 (samme som dev:felt)
npm run dev:api      # bare serveren, på http://127.0.0.1:3001
npm run dev:kontor   # bare kontorwebben, på http://127.0.0.1:5174 (trenger serveren)
npm run build        # bygger begge appene til apps/felt/dist og apps/kontor/dist (sjekker også TypeScript-feil)
npm test             # tester begge appene
npm run lint         # sjekker koden med oxlint
```

For å teste layouten på en ekte telefon, kjør `npm run dev -w apps/felt -- --host` og åpne Vites **Network**-adresse på telefonen. Telefonen og datamaskinen må være på samme Wi-Fi. Prøv både stående og liggende, og sjekk at du kan rulle til siste rad i **Meg**.

### Slik jobber vi sammen

1. Hent siste versjon: `git pull`
2. Lag din egen gren: `git checkout -b navn/kort-beskrivelse` (f.eks. `faisal/kamera`)
3. Gjør endringer, test med `npm run dev`, og sjekk at `npm run build` går uten feil
4. `git add .` → `git commit -m "Kort beskrivelse"` → `git push -u origin navn/kort-beskrivelse`
5. Lag en **Pull Request** på GitHub og be en annen i teamet se over før den merges til `main`

Knytt gjerne PR-en til saken i Scrumwise-backloggen (skriv navnet på saken i beskrivelsen).

### Legge til eller endre tekst

All tekst ligger i `apps/felt/src/i18n/translations.ts`. Legg nøkkelen inn i `no` først, så i de andre språkene.
TypeScript gir feil hvis et språk mangler en nøkkel. Bruk teksten i en komponent med `t('nøkkel')`.

> Oversettelsene til polsk, litauisk, latvisk og rumensk bør sjekkes av noen som snakker språket før appen brukes på ekte.

### Publisere på nett (GitHub Pages)

Repoet har en ferdig workflow i `.github/workflows/deploy.yml`.
Slå den på under **Settings → Pages → Source: GitHub Actions**. Etter neste push til `main` får feltappen en lenke som kan åpnes på mobil.
Bare feltappen publiseres. Kontorwebben og serveren må kjøres lokalt med `node start.mjs`.
