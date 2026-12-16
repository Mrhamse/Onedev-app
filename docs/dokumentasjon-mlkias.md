# Dokumentasjon – Mlkias' oppgaver (sprint 30.11–4.12)

Denne fila samler hva som er gjort, hvorfor, og hvordan det testes.
Den blir grunnlaget for PDF-dokumentasjonen når sprinten er ferdig.

> **Mappene er flyttet (8.12, PR #17 av Hamse, npm workspaces).** Stiene i loggen under viser hvor filene lå
> da endringen ble gjort. I dag ligger de her:
>
> | Før | Nå |
> |---|---|
> | `src/`, `public/`, `index.html` (feltappen i roten) | `apps/felt/src/`, `apps/felt/public/`, `apps/felt/index.html` |
> | `onedev-kontor/` (kontorwebben og serveren) | `apps/kontor/` |
> | `onedev-kontor/shared/` (felles roller og API) | `packages/shared/`, importeres som `@onedev/shared` |
>
> `start.mjs`, `package.json`, `README.md` og `docs/` ligger fortsatt i roten.
> Hele prosjektet startes med `node start.mjs` fra roten.

---

## Oppgave 1: Fungerende registreringsflyt (5 poeng)

**Brukerhistorie:** Som håndverker vil jeg se dagens oppdrag, åpne et oppdrag, trykke «Fullført» og se at det er lagret.

**Kobling til sprintspørsmålet:** Kan en håndverker registrere en jobb på under 30 sekunder med en hånd?
Før måtte brukeren gjennom Snakk eller Skriv og så trykke Lagre. Nå holder det med ett trykk.

### Hva som er endret

| Fil | Endring | Hvorfor |
|---|---|---|
| `src/screens/Home.tsx` (JobScreen) | Ny stor «Fullført»-knapp. Den måler tiden fra oppdraget ble åpnet, lagrer jobben som ferdig, går til Hjem og viser varsel med «Angre». | Færre trykk = raskere registrering med en hånd. «Angre» gjør at et feiltrykk er lett å rette. |
| `src/screens/Home.tsx` (JobScreen) | Når jobben er lagret, vises «Lagret kl. HH:MM» og en Angre-knapp i stedet for Fullført-knappen. | Brukeren ser tydelig at registreringen er lagret. |
| `src/screens/Home.tsx` (HomeScreen) | Lista er delt i «Åpne oppdrag (n)» og «Fullført (n)». | Brukeren ser hva som gjenstår og hva som er gjort. |
| `src/state/AppContext.tsx` (delt fil) | `undoDone` fjerner nå hendelsen for riktig jobb i vaktloggen. | Feilretting: før ble bare den siste hendelsen fjernet, som kunne være en pause. |
| `src/i18n/translations.ts` (delt fil) | 4 nye tekstnøkler (`markDoneBtn`, `openJobs`, `doneJobs`, `savedAt`) på alle 6 språk. | Språkvalget skal fortsatt virke i hele appen. |

### Lagring

Status lagres i nettleserens `localStorage` (nøkkel `onedev-feltapp-v1`), via `markDone` i `AppContext.tsx`.
Det betyr at statusen er der etter at siden lastes på nytt. Det finnes ingen backend ennå.

**Kjent begrensning:** `localStorage` er ikke kryptert og kan leses/endres i nettleserens DevTools.
Det er greit for en prototype med demodata, men en ekte løsning må lagre på en server med tilgangskontroll.

### Slik tester du (hvor i appen)

1. Start appen: `npm.cmd run dev` og åpne http://localhost:5173
2. Gå gjennom språk → innlogging (trykk «Fyll ut automatisk») → SMS → passnøkkel → «Jeg forstår».
   (Er du allerede innlogget, kommer du rett til Hjem eller passnøkkel-skjermen.)
3. **Hjem:** Du ser «ÅPNE OPPDRAG (3)» og «FULLFØRT (1)». Befaring bad er ferdig fra før (demodata).
4. Trykk på **Befaring kjøkken** → oppdraget åpnes.
5. Under «REGISTRER JOBBEN» ser du den store knappen **Fullført**. Trykk på den.
6. Du kommer tilbake til **Hjem**, ser varselet «Registrert på X sekunder» med **Angre**,
   og Befaring kjøkken har flyttet seg til «FULLFØRT (2)».
7. Last siden på nytt (F5): jobben er fortsatt fullført → lagringen virker.
8. Åpne Befaring kjøkken igjen: nå står det «Lagret kl. HH:MM» og en **Angre**-knapp.
9. Test Angre med vakt: gå til **Vakt**, start vakt, ta pause, fortsett. Fullfør en jobb og trykk Angre.
   Vaktloggen skal fortsatt vise pausen. Bare jobben skal forsvinne fra loggen.
10. Bytt språk under **Meg → Språk** og sjekk at de nye tekstene også er oversatt.

Tips: «Tilbakestill demo» nederst under **Meg** setter alt tilbake til start.

### Åpne punkter

- Oversettelsene til polsk, litauisk, latvisk og rumensk bør sjekkes av noen som snakker språket.
- Tiden måles fra oppdraget åpnes. Den egentlige tidtakingen (backlog: «ta tiden på registrering») er ikke en del av denne oppgaven.

---

## Ny logo «Dagen i felt» i begge appene (6.12)

**Gren:** `mlkias/ny-logo` (laget fra `main`, fordi kontorwebben bare ligger der)

**Hva:** Logo og favicon i feltappen og kontorwebben (`onedev-kontor`) er byttet til `logo-svart-bakgrunn.svg`:
en oransje kartnål med hvit hake på svart bakgrunn.

**Sikkerhet/personvern:** Originalfila hadde et innebygd C2PA-opphavsmerke (omtrent 7 kB metadata).
Det er fjernet, så fila bare inneholder selve logoen. Mindre fil, og ingen ukjent metadata sendes med appen.

### Hva som er endret

| Fil | Endring |
|---|---|
| `public/logo-svart-bakgrunn.svg` (ny) | Favicon i feltappen |
| `src/assets/logo-svart-bakgrunn.svg` (ny) | Logo inne i feltappen (importeres i koden) |
| `index.html` | `rel="icon"` peker til den nye logoen |
| `src/components/ui.tsx` (delt fil) | `Logo` viser den nye logoen i stedet for skjold-ikonet |
| `src/screens/Onboarding.tsx` (delt fil) | «Hei igjen»-skjermen viser den nye logoen (56 px) |
| `onedev-kontor/public/logo-svart-bakgrunn.svg` (ny) | Favicon i kontorwebben |
| `onedev-kontor/src/assets/logo-svart-bakgrunn.svg` (ny) | Logo inne i kontorwebben |
| `onedev-kontor/index.html` | Ny linje med `rel="icon"` (fantes ikke fra før) |
| `onedev-kontor/src/app/Sidebar.tsx` | Logoen øverst i sidemenyen |
| `onedev-kontor/src/features/login/LoginPage.tsx` | Logoen over «OneDev Kontor» på innloggingen |

Alle bildene har `alt="Dagen i felt"`. `npm.cmd run build` går uten feil i begge appene.

### Slik tester du (hvor i appen)

1. **Feltappen:** `npm.cmd run dev` og åpne http://localhost:5173
   - Fanen i nettleseren viser den nye faviconen.
   - Språkvalg og innlogging viser logoen øverst.
   - Logg ut når du har passnøkkel: «Hei igjen»-skjermen viser den store logoen.
2. **Kontorwebben:** i `onedev-kontor`, kjør `npm.cmd run dev:api` i en terminal og
   `npm.cmd run dev -- --port 5174 --strictPort` i en annen. Åpne http://127.0.0.1:5174
   - Fanen viser den nye faviconen.
   - Innloggingssiden viser logoen over «OneDev Kontor».
   - Etter innlogging står logoen øverst i sidemenyen.

### Åpne punkter

- Den gamle `public/favicon.svg` og CSS-klassene `.logo-mark` i `src/styles.css` brukes ikke lenger, men er ikke slettet.
- I feltappen står teksten «Dagen i felt» også ved siden av logoen, så skjermlesere leser det to ganger.
  `alt=""` akkurat der kan vurderes.

---

## Nytt design på personvernskjermen «Hva kontoret ser» (6.12)

**Gren:** `mlkias/ny-logo` (samme gren som logoen, fordi begge endrer `Onboarding.tsx` og logoen ikke var committet)

**Hvorfor:** Personvern er vinkelen vår. Skjermen skal vise tydelig, og live, om posisjonen deles akkurat nå,
og hva kontoret ser og aldri ser. Det gamle kortet «Posisjon følger vakta» var bare tekst; nå følger statusen vakta.

### Designet, ovenfra og ned

1. Overskrift «Hva kontoret ser» (26 px, fet, #111111) og undertekst i grått (#5C5C5C, 15 px).
2. **Svart statuskort** med kartnål og «Posisjon nå». Statusen leses live fra `shiftStart` og `paused` i `useApp()`:

   | Tilstand | Prikk | Status | Tekst under |
   |---|---|---|---|
   | Ikke på vakt | grå | Deles ikke | Vakta er ikke startet. Posisjonen slås på når du starter vakta, og av i pauser og når du avslutter. |
   | På vakt | oransje #E8892B | Deles nå | Kontoret ser hvor du er mens vakta pågår. |
   | Pause | grå | Pause | Posisjonen er slått av mens du har pause. |

3. Hvitt kort **«Deles med kontoret»**: jobber og status (Alltid), bilder og notater (Når du lagrer),
   posisjonen din (Kun på vakt, uthevet i mørk oransje #A9580C fordi posisjon er mest følsomt).
4. Hvitt kort **«Deles aldri»**: posisjon i pauser og etter vakt, og bilder, apper og meldinger (Aldri).
5. Fotnote om at adressen slås opp hos **Kartverket**. Dette svarer på funn 5 i sikkerhetsgjennomgangen
   (at posisjonen sendes til Kartverket uten at brukeren får vite det).

Bakgrunnen er lys grå (#F6F6F4). De gamle grønne og røde boksene, hakene, kryssene og kortet
«Posisjon følger vakta» er fjernet.

### Hva som er endret

| Fil | Endring |
|---|---|
| `src/screens/Onboarding.tsx` (bare `PrivacyScreen`) | Skjermen er bygget om etter designet. Status leses live fra vakta. |
| `src/screens/privacy.css` (ny) | Stiler bare for denne skjermen. Alle klasser starter med `pv-`, så de ikke påvirker andre skjermer. `styles.css` er ikke rørt. |
| `src/i18n/translations.ts` | Nye tekster på alle 6 språk (norsk, engelsk, polsk, litauisk, latvisk, rumensk). De gamle nøklene `pvSees*`, `pvNever*` og `pvFollow*` er slettet, fordi bare denne skjermen brukte dem. Ingen tankestreker. |

Overskriftene i kortene skrives vanlig i oversettelsene og gjøres til store bokstaver med CSS
(`text-transform: uppercase`), så hvert språk blir riktig. `npm.cmd run build` går uten feil.

### Slik tester du (hvor i appen)

1. `npm.cmd run dev` og åpne http://localhost:5173
2. Skjermen vises etter innlogging (etter passnøkkel), eller fra **Meg → Dette ser kontoret**.
3. **Ikke på vakt:** statuskortet viser grå prikk og «Deles ikke».
4. Lukk skjermen, start vakt (Hjem eller Vakt), og åpne skjermen igjen fra **Meg**: oransje prikk og «Deles nå».
5. Ta pause under **Vakt**, og åpne skjermen igjen: grå prikk og «Pause».
6. Bytt språk under **Meg → Språk** og sjekk at alle tekstene er oversatt.

### Åpne punkter

- Oversettelsene til polsk, litauisk, latvisk og rumensk bør sjekkes av noen som snakker språket.
- Statusen viser hva appen gjør, men det finnes ingen server som faktisk mottar posisjonen ennå.
- Raden i **Meg** heter fortsatt «Dette ser kontoret», mens skjermen nå heter «Hva kontoret ser».
  Den teksten (`officeSees`) hører til Meg-skjermen og er ikke endret.

---

## Kontroll av delte filer før push (logo og personvernskjerm, 6.12)

Før grenen `mlkias/ny-logo` ble pushet, gikk vi gjennom hele diffen for å sjekke at vi ikke har endret
mer i andres kode enn det oppgaven krevde. Resultat: bare linjer som gjelder logoen eller personvernskjermen er endret.

| Delt fil | Eier/område | Hva vi endret | Kommentert |
|---|---|---|---|
| `index.html` | Felles | Bare `rel="icon"`-linjen | Ja (HTML-kommentar) |
| `src/components/ui.tsx` | Felles (bunnmeny m.m.) | Bare import av logo og `<img>` i `Logo` | Ja |
| `src/screens/Onboarding.tsx` | Innlogging og språk | Import av logo og CSS, `PrivacyScreen`, og logoen på «Hei igjen» | Ja |
| `src/i18n/translations.ts` | Språk | Bare `pv`-tekstene (personvernskjermen) | Ja (kommentar i norsk-blokken finnes fra før) |
| `onedev-kontor/index.html` | Kontorweb (Karl) | Bare ny `rel="icon"`-linje | Ja (HTML-kommentar) |
| `onedev-kontor/src/app/Sidebar.tsx` | Kontorweb (Karl) | Bare import av logo og `<img>` i `.brand` | Ja |
| `onedev-kontor/src/features/login/LoginPage.tsx` | Kontorweb (Karl) | Bare import av logo og `<img>` over «OneDev Kontor» | Ja |

Ingen logikk i andres kode er endret: innlogging, språkvalg, bunnmeny, kart og kontorwebbens data er urørt.
Alle nye og endrede linjer har kommentarer på norsk som forklarer hva og hvorfor.

---

## Oppgave 2: Tilgang per rolle (5 poeng)

**Brukerhistorie:** Som bedrift vil vi at leder og ansatt ser forskjellige ting, så ingen ser mer enn de trenger.
Posisjon og kundedata er personopplysninger etter GDPR.

**Gren:** `mlkias/tilgang-per-rolle` (påbegynt i sprint 1, ferdigstilt i sprint 2)

**Sprint 2:** Saken ble flyttet til sprint 2 og utvidet. Nå bruker **feltappen og kontorwebben samme rollemodul**,
og den gamle rollelogikken i begge appene er fjernet. Se «Sprint 2: felles roller for begge appene» lenger ned.

### Tilgangsmatrise (godkjent, felles for begge appene)

| Tillatelse | `worker` (ansatt i felt) | `staff` (kontormedarbeider) | `leader` (leder) |
|---|---|---|---|
| Se egne oppdrag | ✅ | ✅ | ✅ |
| Se alle oppdrag (i feltappen bare tid, oppdrag, ansatt, status) | ❌ | ✅ | ✅ |
| Se kundedata | ✅ egne | ✅ | ✅ |
| Bruke kontorwebben | ❌ | ✅ | ✅ |
| Se ansattes posisjon | ❌ | ❌ | ✅ bare på vakt, ikke i pause |
| Andres talenotater og bilder | ❌ | ❌ | ❌ (dataminimering) |

**Prinsipp:** minst mulig tilgang (*least privilege*). Alt er forbudt med mindre rollen eksplisitt har lov.
Ukjent bruker får laveste rolle (ansatt i felt), aldri leder.

### Hva som er endret

| Fil | Endring | Hvorfor |
|---|---|---|
| `onedev-kontor/shared/roles.ts` (ny i sprint 2, erstatter `src/auth/roles.ts`) | Rollene, tilgangsmatrisen, `can(rolle, tillatelse)`, `canSeePosition()` og rollenavnene (`ROLE_LABELS`). | All tilgangslogikk ett sted, brukt av begge appene. Lett å forklare, teste og flytte til en server. |
| `src/data/users.ts` (ny) | Demobrukerne (Demo Ansatt, Demo Leder, Demo Ansatt 2) med `@example.com`-e-post, `findLoginUser()` for innlogging, og `TEAM_JOBS` som bare lederen ser. | Bare demodata. example.com er reservert for eksempler. |
| `src/data/jobs.ts` (delt) | Nytt felt `assignedTo` på hvert oppdrag. | Appen må vite hvem oppdraget tilhører. |
| `src/state/AppContext.tsx` (delt) | Lagrer `userId` og gir `user` og `role`. `login(email)` finner riktig demobruker. | Vi lagrer bare hvem som er logget inn, ikke rollen. Rollen slås opp fra brukerlista. |
| `src/screens/Onboarding.tsx` (delt) | «Fyll ut automatisk» er byttet ut med to lenker: «Demo: ansatt» og «Demo: leder». Innloggingen godtar bare demobrukerne som kan logge inn. | Gjør det mulig å vise forskjellen på rollene i demoen. |
| `src/screens/Home.tsx` | Listene viser bare oppdrag brukeren har lov til å se. Leder får seksjonen «TEAMETS OPPDRAG». Åpner man et oppdrag uten tilgang, vises «Du har ikke tilgang». | Tilgang sjekkes både i lista og der dataene vises. Å bare skjule en lenke er ikke nok. |
| `src/i18n/translations.ts` (delt) | 5 nye nøkler (`demoEmployee`, `demoLeader`, `teamJobs`, `assignedTo`, `noAccess`) på alle 6 språk. | Språkvalget skal fortsatt virke. |

### Slik tester du (hvor i appen)

1. Start appen: `npm.cmd run dev` og åpne http://localhost:5173
2. Er du allerede innlogget: gå til **Meg → Start demoen på nytt**.
3. **Logg inn som ansatt:** trykk **«Demo: ansatt»** under passordfeltet → SMS → passnøkkel → «Jeg forstår».
4. **Hjem:** du ser bare dine egne oppdrag.
5. Bytt språk under **Meg → Språk** og sjekk at tekstene er oversatt.
6. **Feil innlogging:** skriv en annen e-post. Du får «Ukjent bruker. Bruk en av demobrukerne.» og kommer ikke inn.

(Oppdatert 8.12: «Demo: leder» og «TEAMETS OPPDRAG» er fjernet fra feltappen, fordi appen bare er for arbeidere.
Leder-rollen vises i kontorwebben. Se «Feltappen er bare for arbeidere» nederst.)

**Kontorwebben** (se «Sprint 2: felles roller» under for hvordan du starter den):

10. Logg inn som **Kontormedarbeider** (demoknappen). Sidemenyen viser «Tilgang: Kontormedarbeider», og det finnes **ingen** «Lederinnsyn».
11. Logg ut og inn som **Leder**. Sidemenyen viser «Tilgang: Leder», og «Lederinnsyn» med ansattposisjon vises på oversikten.

### Sikkerhet og kjente begrensninger (viktig for rapporten)

- **Rollesjekkene skjer i nettleseren.** De styrer hva appen viser, men hvem som helst kan endre `userId` i `localStorage` via DevTools og få leder-visningen.
  I en ekte løsning må **serveren** sjekke tilgang på hver forespørsel og bare sende data brukeren har lov til å se.
  Koden er laget slik at `can()` i `roles.ts` kan flyttes til en backend uten å skrive om skjermene.
  Kontorwebbens server (`/api/jobs`) sjekker heller ikke hvem som spør. Dette ligger som egen backlog-sak.
- Vi lagrer bare `userId`, ikke rollen. Det er litt bedre enn å lagre `role: 'leader'`, men det er ikke sikkert.
- Passordet `demo-passord` står fortsatt i klartekst i koden (og kontorwebbens demopassord i `demoAccounts.ts`).
  Det fjernes i sikkerhetssak 4 («Fjern passord i klartekst fra koden»).
- `canSeePosition()` er laget, men ikke koblet til kartet ennå. Kartet eies av andre i teamet.

### Merge med main 2.12 (kart fra Sadiq)

Mens denne grenen ventet, ble ekte kart (OpenStreetMap, Geonorge og GPS) merget til `main`.
Det ga en konflikt i `src/data/jobs.ts`: Sadiq byttet `pin` (tegnet kart) med `coords` (ekte koordinater),
på de samme linjene som vi la til `assignedTo`.

**Løsning:** Vi beholdt alt fra Sadiq og la `assignedTo: 'u1'` tilbake på hver jobb.
Etterpå installerte vi de nye pakkene med `npm.cmd ci` (nøyaktige versjoner fra `package-lock.json`),
og `npm audit` fant 0 sårbarheter. `npm.cmd run build` gikk uten feil.

**Læring:** Hent `main` ofte når flere jobber i de samme delte filene, så konfliktene blir små.

### Sprint 2: felles roller for begge appene (7.12)

**Mål:** En tilgangsmatrise for hele løsningen, uten gammel, dobbel rollelogikk.

**Hvor den felles modulen ligger:** `onedev-kontor/shared/roles.ts`, i mappa kontorwebben allerede bruker til kode
som deles med feltappen (`jobContract.ts`, `jobsApi.ts`). Kontorwebbens Vite slipper ikke til filer utenfor
`onedev-kontor/` i utviklingsmodus, mens feltappen kan lese fra `onedev-kontor/` fordi den ligger inni feltappens prosjekt.

**Rollenavn:** Kontorwebben brukte `staff` og `leader` fra før. De er beholdt uendret, så Karls kode endres minst mulig.
Feltappens roller er endret i stedet: `ansatt` heter nå `worker`, og `leder` heter `leader`.

**Endringer i sprint 2:**

| Fil | Endring |
|---|---|
| `onedev-kontor/shared/roles.ts` (ny) | Felles roller (`worker`, `staff`, `leader`), matrise, `can()`, `canSeePosition()`, `ROLE_LABELS` |
| `src/auth/roles.ts` | **Slettet** (erstattet av den felles modulen) |
| `src/data/users.ts`, `src/state/AppContext.tsx`, `src/screens/Home.tsx` | Importerer fra den felles modulen. Rollene heter `worker`/`leader`. `findLoginUser()` lagt til. |
| `onedev-kontor/src/features/login/demoAccounts.ts` (Karl) | Den egne `roleLabels` er fjernet. Rollen har typen `Role` fra den felles modulen. `staff`/`leader` er uendret. |
| `onedev-kontor/src/app/App.tsx` (Karl) | `account.role === 'leader'` er byttet med `can(account.role, 'seAnsattesPosisjon')`. Samme resultat, men regelen kommer fra matrisen. |
| `onedev-kontor/src/app/Sidebar.tsx`, `.../login/LoginPage.tsx` (Karl) | Rollenavnene hentes fra `ROLE_LABELS` i stedet for `roleLabels`. |
| `src/screens/Onboarding.tsx` | Merge-konflikt med Faisals «Sikre innloggingen» løst (se under). |
| `src/i18n/translations.ts` | Ny nøkkel `loginWrong` (feilmelding ved innlogging, før fast norsk tekst i koden) og ny tekst i `demoNote` på alle 6 språk. |
| `.gitignore` | `.claude/` lagt til (lokale Claude Code-innstillinger med filstier fra egen PC, skal aldri i git). |

**Konflikt med Faisals innlogging:** På `main` godtok innloggingen bare en fast bruker (`ola.nordmann@byggmester.no`).
Grenen vår hadde to demobrukere og `login(email)` som velger rolle. **Løsning:** Faisals sjekk er beholdt
(gyldig e-post, riktig passord, ellers feilmelding), men den godtar nå demobrukerne som kan logge inn
(`ansatt@example.com` og `leder@example.com`). `byggmester.no` er fjernet, fordi det kan være et ekte domene.
Feilmeldingen er flyttet til oversettelsene. `demoNote` sa «alle e-poster og passord fungerer», som ikke stemte lenger.

**Sjekket:** `npm.cmd run build` uten feil i begge appene. Kontorwebbens egne tester består
(`test:sync` 3 av 3, `test:contrast` 2 av 2). Ingen gamle rollenavn eller `roleLabels` igjen i koden.

**Slik starter du kontorwebben:** i `onedev-kontor`, kjør `npm.cmd run dev:api` i en terminal og
`npm.cmd run dev -- --port 5174 --strictPort` i en annen. Åpne http://127.0.0.1:5174

**Til Karl:** Rollene hans heter fortsatt `staff` og `leader`. Bruk `can()` fra `shared/roles.ts`
for nye tilgangssjekker i stedet for å sammenligne rollenavn direkte.

### Test av koblingen mellom feltappen og kontorwebben (7.12)

**Hvordan de er koblet:** Feltappen sender ingenting til serveren. Den lagrer jobbene i nettleserens
`localStorage` (nøkkel `onedev-feltapp-v1`). Kontorwebben leser den samme nøkkelen når feltappen vises
under kontorwebbens adresse (`/felt/`) i samme nettleser. Begge bruker de samme oppdrags-ID-ene
(`bath`, `kitchen`, `door`, `heat`). Ingen kode måtte endres for koblingen, bare måten appene startes på.

**Funn:** Før testen kjørte kontorwebben en gammel versjon (fra en testmappe) uten koblet modus,
og feltappen var startet uten `--base /felt/`. Derfor var appene ikke koblet. De ble stoppet og startet på
nytt på de samme portene (ingen nye porter åpnet). Alle tjenestene lytter bare på `127.0.0.1` (egen PC).

**Oppstart i PowerShell** (Karls README bruker Mac/Linux-syntaks som ikke virker i PowerShell).
*Merk (8.12): dette var fremgangsmåten før `start.mjs` og flyttingen til `apps/`. I dag holder det med
`node start.mjs` i roten. Se seksjonen «Startskript for eksaminator» nederst.*

```powershell
# Terminal 1, i onedev-kontor: serveren
npm.cmd run dev:api
# Terminal 2, i roten: feltappen under /felt/
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --base /felt/ --strictPort
# Terminal 3, i onedev-kontor: kontorwebben koblet til feltappen
$env:FIELD_APP_PORT = "5173"; npm.cmd run dev -- --port 5174 --strictPort
```

**Resultat (sjekket med lesende forespørsler):**

| Sjekk | Resultat |
|---|---|
| Kontorwebben svarer på http://127.0.0.1:5174 | OK |
| Feltappen vises via kontorwebben på http://127.0.0.1:5174/felt/ | OK |
| Begge kjører den nye koden med felles roller | OK |
| Kontorwebben i koblet modus (`__FIELD_APP_DEMO__`) | `true` |
| API-et svarer via kontorwebben (`/api/jobs`) | 200 |

**Slik tester du synken selv:** Åpne begge adressene i hver sin fane i samme nettleser. I feltappen: åpne
Befaring kjøkken, trykk **Fullført** (eller **Skriv** og lagre). I kontorwebben: oppdraget blir fullført.
Trykk **Angre** i feltappen, og endringen går tilbake på kontoret.

**Begrensning:** Synken virker bare i samme nettleser på samme PC. Mellom ulike enheter må feltappen
sende registreringene til serveren (`/api/jobs`), og serveren må sjekke rollen. Det er egne backlog-saker.

### Live vaktstatus fra feltappen til kontorwebben (7.12)

**Funn under testen:** «Ansatte»-panelet på kontorwebben viste fast demodata. Ola Nordmann sto alltid som «På vakt»,
selv om vakta ikke var startet i feltappen. Lederinnsyn brukte den samme faste lista, så en leder kunne slå opp
posisjonen til Ola selv når han ikke var på vakt. Det bryter personvernløftet vårt (posisjon bare i arbeidstid).

**Løsning:** Når appene er koblet, leser kontorwebben vaktstatusen fra feltappen, på samme måte som oppdragene.
Bare om vakta er startet og om det er pause leses, ikke posisjon.

| I feltappen | «Ansatte» på kontoret | Lederinnsyn |
|---|---|---|
| Vakt ikke startet / avsluttet | Ikke på vakt | Ola kan ikke slås opp |
| Start vakt | På vakt | Ola kan slås opp |
| Pause | Pause | Ola kan ikke slås opp |

Når appene **ikke** er koblet, viser kontorwebben demoplanen akkurat som før (Karls oppførsel er uendret).

| Fil | Endring |
|---|---|
| `onedev-kontor/src/lib/useFieldShift.ts` (ny) | Leser `shiftStart` og `paused` fra feltappens lagring og oppdaterer når feltappen lagrer |
| `onedev-kontor/src/features/team/demoShifts.ts` (Karl) | Ola er merket som feltappens bruker. Statusen hans følger feltappen. Ny status «Ikke på vakt». |
| `onedev-kontor/src/features/overview/Dashboard.tsx` (Karl) | «Ansatte»-panelet bruker live vaktstatus |
| `onedev-kontor/src/app/App.tsx` (Karl) | Lederinnsyn bruker live vaktstatus, så bare ansatte som er på vakt kan slås opp |

**Sjekket:** `npm.cmd run build` uten feil i begge appene. Kontorwebbens tester består (`test:sync` 3 av 3, `test:contrast` 2 av 2).

**Slik tester du:** Start de tre serverne som over, og åpne kontorwebben og feltappen i hver sin fane i samme nettleser.

1. Feltappen uten vakt: «Ansatte» viser Ola som **Ikke på vakt**. Som leder: Lederinnsyn lar deg ikke velge Ola.
2. Trykk **Start vakt** i feltappen: Ola blir **På vakt**, og kan velges i Lederinnsyn.
3. Ta **Pause** under Vakt: Ola blir **Pause**, og kan ikke velges i Lederinnsyn.
4. **Avslutt vakt**: Ola blir **Ikke på vakt** igjen.

### Personvernløftet synlig også på kontorwebben (7.12)

**Hvorfor:** Feltappen lover den ansatte at posisjonen ikke spores i pauser og etter vakt. Det løftet må også
være tydelig for kontoret, ikke bare i appen, så lederen vet hva som er lov og hvorfor noen ikke kan slås opp.

| Hvor | Hva som vises |
|---|---|
| «Ansatte»-panelet | Linje øverst: «Posisjon deles bare mens den ansatte er på vakt. I pauser, etter vakt og på fridager spores ingen.» |
| «Ansatte»-panelet, hver ansatt (i dag) | «Posisjon deles» når den ansatte er på vakt, ellers «Posisjon spores ikke» |
| Lederinnsyn | «Bare ansatte som er på vakt kan slås opp. Ansatte i pause eller etter vakt spores ikke.» |
| Lederinnsyn, når ingen er på vakt | «Ingen ansatte er på vakt nå, så ingen posisjon kan slås opp.» |

| Fil | Endring |
|---|---|
| `onedev-kontor/src/features/team/demoShifts.ts` (Karl) | Nytt felt `tracking` («shared» eller «hidden») for i dag |
| `onedev-kontor/src/features/team/TeamStatus.tsx` (Karl) | Personvernlinje øverst, og «Posisjon deles / spores ikke» per ansatt |
| `onedev-kontor/src/features/access/ManagerPanel.tsx` (Karl) | Personvernlinje i Lederinnsyn og tydeligere tekst når ingen er på vakt |

Ingen CSS er endret (bruker Karls eksisterende klasser `muted` og `worker-shift`). `npm.cmd run build` uten feil,
og kontorwebbens tester består (`test:sync` 3 av 3, `test:contrast` 2 av 2).

**Videre arbeid (backlog-sak til Karl):** Under testen så vi at kontormedarbeider (`staff`) og leder (`leader`)
har samme tilgang overalt i kontorwebben unntatt Lederinnsyn. Saken «Kontorwebben: ulik tilgang for kontormedarbeider
og leder» (3 poeng) er lagt i backloggen. Forslag: bare leder ser «Ansatte» (vakter og pauser er personopplysninger om
de ansatte) og Lederinnsyn. Nye tillatelser legges i `shared/roles.ts` og sjekkes med `can()`.

**Slik tester du:** Åpne «Ansatte» på kontorwebben. Uten vakt i feltappen står det «Posisjon spores ikke» under Ola.
Start vakt i feltappen: det endres til «Posisjon deles». Ta pause: tilbake til «Posisjon spores ikke».
Som leder ser du løftet øverst i Lederinnsyn.

---

## Sak 4: Sikkerhetsfiks, fjern passord i klartekst fra koden (1 poeng, sprint 2)

**Brukerhistorie:** Som team vil vi følge regelen vår om ingen passord i koden, også for demo.

**Gren:** `mlkias/fjern-passord`

**Problem (fra sikkerhetsgjennomgangen):** Demopassordene sto i klartekst i koden: ett i feltappens innlogging
og to i kontorwebbens demokontoer. Alt i `src/` havner i JavaScript-fila nettleseren laster ned, så hvem som helst kunne
lese passordene, og de ville blitt offentlige hvis appen publiseres (for eksempel på GitHub Pages).

**Valgt løsning (A): demoknapper uten passord.** Vi vurderte også å sammenligne med en SHA-256-hash (B), men valgte A:

- Uten server finnes det ingen ekte passordsjekk. All kode kjører i nettleseren og kan leses og endres i DevTools.
- En hash av et enkelt demopassord kan knekkes på sekunder. B ville sett sikrere ut enn det er. A er ærlig.
- Vi vurderte også en liten database (for eksempel i Python) med brukere og passord. Den ble droppet: det ville krevd
  sikker passordlagring (hashing med salt, f.eks. bcrypt eller argon2), innloggingsøkter og at begge appene snakker med den.
  Det er for stort for en prototype. Ekte innlogging hører hjemme på serveren (Karls Node-server), som egen backlog-sak.

### Hva som er endret

| Fil | Endring |
|---|---|
| `src/screens/Onboarding.tsx` (innlogging) | Passordsjekken er fjernet. Demoknappen logger inn direkte. Skjemaet logger inn med en demo-e-post, ukjent e-post gir feilmelding. |
| `src/i18n/translations.ts` | `demoNote`: «Demo: passordet sjekkes ikke. Ekte innlogging krever en server.» `loginWrong`: «Ukjent bruker. Bruk en av demobrukerne.» På alle 6 språk. |
| `onedev-kontor/src/features/login/demoAccounts.ts` (Karl) | Feltet `password` og de to passordene er fjernet. |
| `onedev-kontor/src/features/login/LoginPage.tsx` (Karl) | Demoknappene logger inn direkte. Skjemaet sjekker bare e-post. Tydelig tekst om at passordet ikke sjekkes. Mislykket innlogging logges fortsatt i sikkerhetsloggen. |
| `onedev-kontor/README.md` (Karl) | Oppdatert: knappen logger inn med en gang, og ingen passord står i koden. |

### Ferdig når (fra Scrumwise)

Et søk etter de gamle passordene i `src/` og `onedev-kontor/src/` gir **ingen treff**. Sjekket med `git grep`: ingen treff,
heller ikke i kontorwebbens server, tester eller README. `npm.cmd run build` uten feil i begge appene, og kontorwebbens
tester består (`test:sync` 3 av 3, `test:contrast` 2 av 2).

### Viktig læring: passordene finnes fortsatt i git-historikken

Å slette et passord fra koden fjerner det ikke fra git. Gamle commits inneholder det fortsatt, og alle som kloner repoet
kan finne det. For våre **demopassord** er det greit, fordi de ikke beskytter noe ekte.
Hadde det vært et **ekte** passord eller en API-nøkkel, måtte det **byttes** (roteres) med en gang. Å skrive om
historikken er ikke nok, fordi andre allerede kan ha kopiert det.

### Slik tester du (hvor i appen)

1. **Feltappen:** `npm.cmd run dev` og åpne http://localhost:5173. Gå til innlogging.
   - Trykk **«Demo: ansatt»**: du logges inn direkte og kommer til SMS-steget.
   - Skriv `ansatt@example.com` i skjemaet og hvilket som helst passord (eller ingenting): du logges inn.
   - Skriv en annen e-post: du får «Ukjent bruker. Bruk en av demobrukerne.»
2. **Kontorwebben:** start den (se oppstart lenger opp) og åpne http://127.0.0.1:5174
   - Trykk **Kontormedarbeider** eller **Leder**: du logges inn med en gang.
   - Skriv en ukjent e-post: du får «Ukjent bruker. Bruk en av demokontoene.»
   - Teksten «Demo: passordet sjekkes ikke» står under demoknappene.

### Kjent begrensning

Prototypen har ingen ekte innlogging. Hvem som helst kan logge inn som demobruker. Det er bevisst, og står tydelig
i appen. Ekte innlogging og rollesjekk på serveren er egne backlog-saker.

---

## Feltappen er bare for arbeidere: leder fjernet fra feltappen (8.12)

**Gren:** `mlkias/fjern-passord` (egen commit, fordi begge endringene gjelder innloggingen i `Onboarding.tsx`)

**Funn under testing:** Feltappen hadde en «Demo: leder»-innlogging og seksjonen «TEAMETS OPPDRAG» for ledere.
Den kom fra Tilgang per rolle i sprint 1, før kontorwebben fantes: da var feltappen eneste sted å vise forskjellen
på leder og ansatt. Men i casen er feltappen for **håndverkere og selgere i felt**, mens leder og kontor bruker
**kontorwebben**. Nå som kontorwebben har egen leder-rolle og Lederinnsyn, var lederen i feltappen dobbelt opp,
og ga mer tilgang enn appen trenger (i strid med prinsippet om minst mulig tilgang).

**Løsning:** Feltappen har bare rollen `worker`. Leder (`leader`) og kontormedarbeider (`staff`) finnes bare i kontorwebben.
Den felles `shared/roles.ts` beholder alle tre rollene. Sjekken når et oppdrag åpnes («Du har ikke tilgang») er beholdt,
så en arbeider fortsatt bare ser egne oppdrag.

| Fil | Endring |
|---|---|
| `src/screens/Onboarding.tsx` | Knappen «Demo: leder» er fjernet. Bare «Demo: ansatt» er igjen. |
| `src/data/users.ts` | Bare en demobruker (Demo Ansatt, `worker`). Demo Leder, Demo Ansatt 2, `canLogIn`, `TeamJob` og `TEAM_JOBS` er fjernet. |
| `src/screens/Home.tsx` | Seksjonen «TEAMETS OPPDRAG» er fjernet. Lista viser egne oppdrag. |
| `src/i18n/translations.ts` | Nøklene `demoLeader`, `teamJobs` og `assignedTo` er fjernet på alle 6 språk (brukes ikke lenger). |

Tabellene under Oppgave 2 viser hvordan det var i sprint 1. Teststegene der er oppdatert.

**Sjekket:** ingen rester av leder-koden i feltappen (`git grep`), og fortsatt ingen passord i koden.
`npm.cmd run build` uten feil i begge appene. Kontorwebbens tester består (`test:sync` 3 av 3, `test:contrast` 2 av 2).

**Slik tester du:** I feltappen finnes bare **«Demo: ansatt»** under passordfeltet. Logg inn: Hjem viser egne oppdrag,
og det finnes ingen seksjon for teamets oppdrag. `leder@example.com` i skjemaet gir «Ukjent bruker».
I kontorwebben virker **Leder** og **Kontormedarbeider** som før.

## Startskript for eksaminator: `node start.mjs` (8.12)

**Hvorfor:** Eksaminator får prosjektet som zip og skal kunne starte alt med en kommando. Før måtte man åpne tre
terminaler, kjøre `npm ci` to steder og sette `FIELD_APP_PORT` med ulik syntaks i PowerShell og på Mac/Linux.

**Hva skriptet gjør (`start.mjs` i roten):**

1. Sjekker at Node er 22.14 eller nyere. Er den eldre, stopper skriptet med en melding om hva som må installeres.
2. Sjekker at portene 3001, 5173 og 5174 er ledige. Skriptet prøver bare å *koble til* portene og åpner ingen port selv.
3. Kjører `npm ci` i roten og i `onedev-kontor/` hvis `node_modules` mangler.
4. Starter serveren, feltappen (`--base /felt/`, port 5173) og kontorwebben (port 5174, `FIELD_APP_PORT=5173`).
   Alt lytter bare på `127.0.0.1`.
5. Venter i opptil 120 sekunder på at alle tre svarer og sjekker at kontorwebben er koblet til feltappen.
   Så åpnes feltappen (http://127.0.0.1:5174/felt/) og kontorwebben (http://127.0.0.1:5174) av seg selv
   i hver sin fane i standard nettleser. Feltappen åpnes først og kontorwebben 1,5 sekunder senere, så
   eksaminator ser kontoret først. Pausen sørger for at fanene kommer i riktig rekkefølge.
6. Skriver adressene, demokontoene (sjekket mot koden) og at Ctrl+C stopper alt.
7. Ved Ctrl+C, eller hvis en del krasjer, stoppes alle tre med hele prosesstreet. På Windows brukes `taskkill /T /F`,
   på Mac og Linux stoppes prosessgruppen. Til slutt sjekker skriptet at portene er ledige igjen.

**Valg underveis:**

- Bare moduler som følger med Node. Ingen nye npm-pakker.
- **npm på Windows:** npm heter `npm.cmd` der, og nyere Node nekter å starte `.cmd` uten skall (feilen `EINVAL`).
  Testet: `spawn('npm.cmd')` gir `EINVAL`, mens `spawn('npm ci', { shell: true })` virker. Teksten er fast og
  inneholder ingen input fra brukeren, så skallet gir ingen risiko for kommandoinjeksjon.
- Vite og serveren startes direkte med Node (`node_modules/vite/bin/vite.js` og `server/index.mjs`), med de
  samme argumentene som før. Da trengs ikke `npm.cmd`, og skriptet vet nøyaktig hvilke prosesser det skal stoppe.
  Serveren kjøres uten `--watch`, fordi eksaminator ikke endrer kode.
- Miljøvariablene (`FIELD_APP_PORT`, `API_HOST`, `API_PORT`, `API_PROXY_TARGET`) settes i skriptet, så det virker
  likt på Windows, Mac og Linux.

| Fil | Endring |
|---|---|
| `start.mjs` | Ny. Startskriptet, kommentert på norsk. |
| `package.json` | Lagt til `"engines": { "node": ">=22.14.0" }` og scriptet `"start": "node start.mjs"`. |
| `README.md` | Skrevet om: hva prosjektet er, krav, oppstart, opptatt port, demokontoer og hva zip-filen ikke inneholder. Teamets seksjoner er beholdt. |

Ingen kode i appene eller serveren er endret.

**Testet (Windows, Node 26.13.1):**

| Sjekk | Resultat |
|---|---|
| `npm.cmd` uten skall | `EINVAL`, som forventet |
| `npm ci` gjennom skall | Virker |
| `node start.mjs`: portsjekk, pakker, oppstart | Alle tre svarte etter ca. 3 sekunder |
| Lytter bare på 127.0.0.1 | Ja: 3001, 5173 og 5174 |
| `/api/jobs` gjennom kontorwebben | 200 |
| `/felt/` gjennom kontorwebben | Viser feltappen («OneDev – Dagen i felt») |
| Kontorwebben koblet til feltappen (`__FIELD_APP_DEMO__`) | `true` |
| Krasj: serveren stoppet med `taskkill /F` | Skriptet stoppet feltappen og kontorwebben selv og avsluttet med kode 1 |
| Etter stopp | Ingen node- eller esbuild-prosesser fra prosjektet igjen, og alle tre portene er ledige |

**Slik tester du selv:**

1. Kjør `node start.mjs` i roten. Feltappen og kontorwebben åpnes i hver sin fane, med kontoret øverst.
2. Gå til fanen med feltappen. Logg inn med **Demo: ansatt**, åpne et oppdrag og trykk **Fullført**.
   Logg inn på kontorwebben med en demoknapp: oppdraget vises som fullført.
3. Trykk Ctrl+C i terminalen. Meldingen «Alt er stoppet. Portene 3001, 5173 og 5174 er ledige igjen.» skal vises.
4. Opptatt port: start `node start.mjs` i to terminaler. Den andre skal si hvilke porter som er opptatt, og stoppe.

## Retting etter teamets endringer: SMS-tekst og nye mapper (9.12)

**Hvorfor:** Etter `git pull` 9.12 kontrollerte jeg teamets nye kode. Bygg, tester (15 av 15), `npm audit` og
`node start.mjs` var OK. Men to av mine tekster var blitt feil:

- Faisal gjorde SMS-koden tilfeldig, med 5 minutters utløp og maks 5 forsøk (PR #20). Den faste koden `482915`
  finnes ikke lenger, men sto fortsatt i terminalmeldingen fra `start.mjs` og i README.
- Hamse flyttet mappene til `apps/` og `packages/` (PR #17). Stiene i denne dokumentasjonen viste fortsatt den
  gamle strukturen.

| Fil | Endring |
|---|---|
| `start.mjs` | Meldingen sier nå at SMS-koden er tilfeldig og fylles inn av seg selv. Kommentaren om hvor demokontoene ligger er oppdatert. |
| `README.md` | Samme retting av SMS-teksten under «Logge inn med demokonto». |
| `docs/dokumentasjon-mlkias.md` | Ny tabell øverst over gamle og nye mapper, og en merknad ved den gamle oppstartsguiden om at `node start.mjs` gjelder nå. De gamle stiene i loggen er beholdt, fordi de viser hvor filene lå da endringen ble gjort. |

Ingen kode i appene eller serveren er endret.

**Slik tester du:** Kjør `node start.mjs`. Under «Demokontoer» i terminalen står det at SMS-koden fylles inn av seg
selv, uten noe fast tall. Logg inn i feltappen med **Demo: ansatt**: koden fylles inn etter noen sekunder.

## Nytt appnavn: «Feltlogg» (13.12)

**Hva:** Appen heter nå **Feltlogg** i stedet for «Dagen i felt». Navnet er et egennavn, så det står likt på alle
6 språk. Før ble undertittelen oversatt, for eksempel «Your day in the field».

| Hvor | Før | Nå |
|---|---|---|
| Fanetittel i feltappen (`apps/felt/index.html`) | OneDev – Dagen i felt | OneDev – Feltlogg |
| Undertittel ved logoen (`appTagline` i `translations.ts`, 6 språk) | Dagen i felt (oversatt) | Feltlogg |
| Alt-tekst på logoen (`ui.tsx`, `Onboarding.tsx`, `Sidebar.tsx`, `LoginPage.tsx`) | Dagen i felt | Feltlogg |
| `aria-label` i de fire logofilene (`logo-svart-bakgrunn.svg`) | Dagen i felt logo | Feltlogg logo |
| `README.md` og meldingen i terminalen fra `start.mjs` | Dagen i felt | Feltlogg |

«OneDev Kontor» er navnet på kontorwebben og er ikke endret. Seksjonene over viser det gamle navnet, fordi de
beskriver hvordan det var da endringene ble gjort.

**Slik tester du:** Kjør `node start.mjs`. Terminalen skriver «OneDev «Feltlogg» kjører». Fanen med feltappen heter
«OneDev – Feltlogg», og under «OneDev» øverst i appen står «Feltlogg». Bytt språk: navnet er det samme.
