# Dokumentasjon – Mlkias' oppgaver (sprint 30.11–4.12)

Denne fila samler hva som er gjort, hvorfor, og hvordan det testes.
Den blir grunnlaget for PDF-dokumentasjonen når sprinten er ferdig.

---

## Oppgave 1: Fungerende registreringsflyt (5 poeng)

**Brukerhistorie:** Som håndverker vil jeg se dagens oppdrag, åpne et oppdrag, trykke «Fullført» og se at det er lagret.

**Kobling til sprintspørsmålet:** Kan en håndverker registrere en jobb på under 30 sekunder med én hånd?
Før måtte brukeren gjennom Snakk eller Skriv og så trykke Lagre. Nå holder det med ett trykk.

### Hva som er endret

| Fil | Endring | Hvorfor |
|---|---|---|
| `src/screens/Home.tsx` (JobScreen) | Ny stor «Fullført»-knapp. Den måler tiden fra oppdraget ble åpnet, lagrer jobben som ferdig, går til Hjem og viser varsel med «Angre». | Færre trykk = raskere registrering med én hånd. «Angre» gjør at et feiltrykk er lett å rette. |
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
2. **Kontorwebben:** i `onedev-kontor`, kjør `npm.cmd run dev:api` i én terminal og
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

_Ikke startet. Fylles ut når vi jobber med den._
