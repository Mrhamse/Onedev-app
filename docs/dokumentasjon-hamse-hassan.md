# Dokumentasjon – Hamse Hassans oppgaver

Denne fila samler hva jeg har gjort, hvorfor, og hvordan det testes.
Stiene viser til strukturen etter flyttingen til `apps/` og `packages/` (se oppgave 4).

---

## Oppgave 1: Fast bunnmeny med hjem-fane (3 poeng, sprint 1)

**Brukerhistorie:** Som håndverker vil jeg alltid ha menyen nederst på skjermen, så jeg kommer til Hjem, Kart, Snakk, Vakt og Meg med tommelen, uten å lete.

**Kobling til sprintspørsmålet:** Kan en håndverker registrere en jobb på under 30 sekunder med én hånd?
Menyen ligger der tommelen når, og viser det viktigste uten at man må åpne noe: hvor mange oppdrag som gjenstår, og om vakta går.

**Bakgrunn:** I brukertesten syntes testerne at bunnmenyen var vanskelig å se. Det var utgangspunktet for endringene.

**Gren og PR:** `hamse/bunnmeny`, merget som PR #1.

### Hva som er endret

| Fil | Endring | Hvorfor |
|---|---|---|
| `apps/felt/src/components/ui.tsx` (`BottomNav`) | Merke med antall oppdrag som gjenstår på Hjem-fanen, bare når vakta er startet. | Håndverkeren ser hvor mye som er igjen uten å åpne Hjem. |
| `apps/felt/src/components/ui.tsx` (`BottomNav`) | Prikk på Vakt-fanen: grønn når vakta går, oransje i pause. | Viser om vakta (og dermed posisjonsdelingen) er på, fra alle skjermer. |
| `apps/felt/src/components/ui.tsx` (`BottomNav`) | Trykk på fanen du allerede står på, ruller til toppen. Ellers går du til fanen. Kort vibrasjon ved trykk. | Vanlig mønster fra kjente apper, og en bekreftelse på at trykket ble registrert. |
| `apps/felt/src/components/ui.tsx` (`BottomNav`) | `aria-label` på menyen, merket og prikken, og `aria-current` på aktiv fane. | Skjermlesere leser opp menyen, antall oppdrag og vaktstatus. |
| `apps/felt/src/styles.css` (blokken «Bunnmeny») | Grå farge på inaktive faner, fet farge og en strek over aktiv fane, stiler for merket og prikken, og tydelig fokusramme. | Bedre kontrast og tydeligere hvilken fane man står på. Fokusrammen gjør menyen brukbar med tastatur. |

Merket og prikken bruker tekster fra `translations.ts`, så de følger språkvalget.

### Slik tester du (hvor i appen)

1. Start appen: `npm run dev` i roten, og åpne http://localhost:5173. Logg inn med **Demo: ansatt**.
2. **Aktiv fane:** Hjem er markert med farge og en strek over ikonet. Trykk på Kart: markeringen flytter seg.
3. **Antall oppdrag:** Start vakt. Hjem-fanen får et tall med oppdragene som gjenstår. Fullfør et oppdrag: tallet går ned.
4. **Vaktstatus:** Med vakt i gang har Vakt-fanen en grønn prikk. Ta pause: prikken blir oransje. Avslutt vakt: prikken forsvinner.
5. **Rull til toppen:** Rull ned på Hjem, og trykk på Hjem igjen: siden ruller til toppen.
6. **Tastatur:** Bruk Tab-tasten. Fanene får en tydelig ramme når de har fokus.

### Åpne punkter

- Vibrasjon virker bare på Android. iPhone støtter ikke `navigator.vibrate`.

---

## Oppgave 2: Testing av hovedgrenen (sprint 1)

**Hvorfor:** Da flere grener var slått sammen, testet jeg hele feltappen på `main` for å se at endringene fungerte sammen.

**Funn:** Innloggingen sa «Demo: alle e-poster og passord fungerer», men etter endringen i «Sikker innlogging» virket bare én demobruker.
Testere ville trodd at appen var ødelagt. Feilmeldingen ved feil innlogging sto i tillegg fast på norsk, og fulgte ikke språkvalget.

**Oppfølging:** Begge deler er rettet i sprint 2: `demoNote` er skrevet om, og feilmeldingen ligger nå i nøkkelen `loginWrong`, oversatt til alle seks språk (se `docs/dokumentasjon-mlkias.md`).

**Læring:** Endringer som er riktige hver for seg, kan motsi hverandre når de slås sammen. Det er derfor vi tester `main` samlet før sprint review.

---

## Oppgave 3: Sikkerhetsfiks, hindre at .env-filer kommer med i git (1 poeng, sprint 2)

**Scrumwise:** #64288

**Brukerhistorie:** Som team vil vi unngå at nøkler eller passord havner i git ved et uhell.

**Problem:** `.gitignore` ignorerte bare `*.local`. En `.env`-fil med nøkler eller passord kunne blitt pushet ved et uhell. Ligger en hemmelighet først i git-historikken, må den byttes, fordi andre kan ha kopiert den.

**Gren:** `hamse/gitignore-env`

### Hva som er endret

| Fil | Endring | Hvorfor |
|---|---|---|
| `.gitignore` (roten) | Lagt til `.env` og `.env.*` | Stopper alle miljøfiler, også varianter som `.env.production`. |
| `.gitignore` (roten) | Unntak: `!.env.example` | En eksempelfil uten ekte verdier skal kunne deles, så andre ser hvilke variabler som trengs. |

Reglene i `.gitignore` i roten gjelder også i undermappene, så de dekker kontorwebben.

### Ferdig når (fra Scrumwise)

`git check-ignore .env` svarer med `.env`. Sjekket:

| Kommando | Resultat |
|---|---|
| `git check-ignore .env` | `.env` (ignoreres) |
| `git check-ignore onedev-kontor/.env` | `onedev-kontor/.env` (ignoreres, også i undermappe) |
| `git check-ignore .env.example` | Ingen treff (tillatt, som planlagt) |
| `git ls-files` | Ingen `.env`-filer lå i repoet fra før |

### Slik tester du

Kjør de tre `git check-ignore`-kommandoene over i roten av prosjektet. Lag gjerne en tom `.env`-fil og kjør `git status`: den skal ikke vises.

---

## Oppgave 4: Gjennomgang av repoet og ny mappestruktur (sprint 2)

### Gjennomgang

**Hvorfor:** Løsningen skal vises til OneDev. Jeg gikk gjennom hele repoet for å finne hva som skiller det fra et profesjonelt produkt.

**Resultat:** Koden var i god stand. Begge appene bygget, alle 15 tester besto (10 i feltappen, 5 i kontorwebben), og `npm audit` fant 0 sårbarheter.
Funnene gjaldt det rundt koden:

- README-en i roten beskrev bare feltappen.
- Den automatiske sjekken på GitHub feiler, fordi GitHub Pages ikke er slått på, og den kjører verken tester eller lint.
- Feltappen manglet `npm test`, og kommandoen i testfila virket ikke.
- Feltappen hentet felles kode fra kontorwebbens mappe.
- Appene brukte ulike versjoner av TypeScript og Vite.
- Synken mellom appene virker bare i samme nettleser.

Funnene er skrevet om til forslag til backlog-saker med «ferdig når» og estimat.

### Ny mappestruktur med npm workspaces

**Problem:** Feltappen lå i roten og kontorwebben i en undermappe, men feltappen importerte roller fra kontorwebbens mappe (`../../onedev-kontor/shared/roles`).
Det gjorde feltappen avhengig av kontorwebben, og hver app måtte installeres for seg.

**Løsning:** De to appene ligger nå likt, og den felles koden har sin egen pakke:

```
apps/felt/        feltappen for ansatte
apps/kontor/      kontorwebben og serveren for ledere og kontor
packages/shared/  roller, oppdragstyper og API-klient (@onedev/shared)
```

**Gren:** `hamse/workspaces`

| Fil | Endring | Hvorfor |
|---|---|---|
| Hele feltappen | Flyttet fra roten til `apps/felt/` med `git mv` | Historikken for hver fil beholdes. |
| `onedev-kontor/` | Flyttet til `apps/kontor/` | Samme nivå som feltappen. |
| `onedev-kontor/shared/` | Flyttet til `packages/shared/`, med egen `package.json` (`@onedev/shared`) | Felles kode tilhører ingen av appene. |
| 13 importlinjer i begge appene | Byttet til `@onedev/shared/roles`, `/jobContract` og `/jobsApi` | Begge appene henter felles kode på samme måte. |
| `package.json` (roten) | Ny, med `workspaces` og felles kommandoer: `npm start`, `npm run dev`, `dev:api`, `dev:kontor`, `build`, `test` og `lint` | Alt installeres og startes fra roten. |
| `apps/felt/package.json` | Ny kommando `npm test` | Testene kjøres likt i begge appene. |
| `package-lock.json` | Én felles i roten i stedet for to | Én `npm install` for hele prosjektet. |
| `.nvmrc` | Ny, med Node 22.18 | Viser hvilken Node-versjon prosjektet trenger. Testene i feltappen krever 22.18. |
| `start.mjs` | Tilpasset den nye strukturen: mappene `apps/felt` og `apps/kontor`, én `npm ci` i roten, og Vite finnes både i appens mappe og i roten. Vite slås opp først etter at pakkene er installert. | Startskriptet for eksaminator må virke likt etter flyttingen. Uten den siste endringen krasjet første oppstart. |
| `.github/workflows/deploy.yml` | Publiserer fra `apps/felt/dist` | Ny plassering av feltappens bygg. |

Ingen kode i appene er endret, bare mapper, importlinjer og oppsett.

### Sjekket

| Sjekk | Resultat |
|---|---|
| `npm run build` | Begge appene bygger uten feil |
| `npm test` | 15 av 15 bestått (10 + 3 + 2) |
| `npm audit` | 0 sårbarheter |
| `node start.mjs` fra ren installasjon | Én `npm ci` i roten. Serveren, feltappen, kontorwebben og feltappen via kontoret svarer. Kontorwebben er koblet til feltappen. |
| Ctrl+C | Alt stopper, og portene 3001, 5173 og 5174 er ledige igjen |
| `node start.mjs` andre gang | Hopper over installasjonen og starter som før |

### Slik tester du

1. Hent siste versjon: `git checkout main`, `git pull` og `npm install` i roten.
2. Kjør `npm start`. Feltappen og kontorwebben åpnes i hver sin fane.
3. Logg inn med **Demo: ansatt** i feltappen, fullfør et oppdrag, og se at det vises som fullført på kontorwebben.
4. Trykk Ctrl+C. Det skal stå «Alt er stoppet».
5. Kjør `npm test` og `npm run build` i roten: begge appene testes og bygges.

### Åpne punkter

- Appene bruker fortsatt ulike versjoner av TypeScript (7.0 og 5.7) og Vite (8.4 og 6.4). Det virker med workspaces, men bør samkjøres.
- Logoen ligger i fire like kopier. Den kan flyttes til `packages/shared`.
- `docs/dokumentasjon-mlkias.md` og README-en til kontorwebben viser til den gamle mappen `onedev-kontor` noen steder.

**Læring:** En stor flytting bør gjøres når ingen andre har åpne grener, og i én samlet PR. Avtal det med teamet først, ellers får alle konflikter.
