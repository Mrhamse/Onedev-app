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

## Oppgave 2: Tilgang per rolle (5 poeng)

**Brukerhistorie:** Som bedrift vil vi at leder og ansatt ser forskjellige ting, så ingen ser mer enn de trenger.
Posisjon og kundedata er personopplysninger etter GDPR.

**Gren:** `mlkias/tilgang-per-rolle`

### Tilgangsmatrise (godkjent)

| | Ansatt | Leder |
|---|---|---|
| Egne oppdrag og kundedata | ✅ | ✅ |
| Andres oppdrag (bare tid, oppdrag, ansatt, status) | ❌ | ✅ |
| Ansattes posisjon | ❌ | ✅ bare på vakt og ikke i pause |
| Andres talenotater og bilder | ❌ | ❌ (dataminimering) |

**Prinsipp:** minst mulig tilgang (*least privilege*). Alt er forbudt med mindre rollen eksplisitt har lov.
Ukjent bruker får laveste rolle (ansatt), aldri leder.

### Hva som er endret

| Fil | Endring | Hvorfor |
|---|---|---|
| `src/auth/roles.ts` (ny) | Rollene, tilgangsmatrisen, `can(rolle, tillatelse)` og `canSeePosition()`. | All tilgangslogikk på ett sted. Lett å forklare, teste og flytte til en server. Web-huben skal bruke den samme fila. |
| `src/data/users.ts` (ny) | Demobrukerne (Demo Ansatt, Demo Leder, Demo Ansatt 2) med `@example.com`-e-post, og `TEAM_JOBS` som bare lederen ser. | Bare demodata. example.com er reservert for eksempler. |
| `src/data/jobs.ts` (delt) | Nytt felt `assignedTo` på hvert oppdrag. | Appen må vite hvem oppdraget tilhører. |
| `src/state/AppContext.tsx` (delt) | Lagrer `userId` og gir `user` og `role`. `login(email)` finner riktig demobruker. | Vi lagrer bare hvem som er logget inn, ikke rollen. Rollen slås opp fra brukerlista. |
| `src/screens/Onboarding.tsx` (delt) | «Fyll ut automatisk» er byttet ut med to lenker: «Demo: ansatt» og «Demo: leder». | Gjør det mulig å vise forskjellen på rollene i demoen. |
| `src/screens/Home.tsx` | Listene viser bare oppdrag brukeren har lov til å se. Leder får seksjonen «TEAMETS OPPDRAG». Åpner man et oppdrag uten tilgang, vises «Du har ikke tilgang». | Tilgang sjekkes både i lista og der dataene vises. Å bare skjule en lenke er ikke nok. |
| `src/i18n/translations.ts` (delt) | 5 nye nøkler (`demoEmployee`, `demoLeader`, `teamJobs`, `assignedTo`, `noAccess`) på alle 6 språk. | Språkvalget skal fortsatt virke. |

### Slik tester du (hvor i appen)

1. Start appen: `npm.cmd run dev` og åpne http://localhost:5173
2. Er du allerede innlogget: gå til **Meg → Start demoen på nytt**.
3. **Logg inn som ansatt:** trykk **«Demo: ansatt»** under passordfeltet → Logg inn → SMS → passnøkkel → «Jeg forstår».
4. **Hjem:** du ser bare dine egne oppdrag. Det finnes **ingen** seksjon «TEAMETS OPPDRAG».
5. **Start demoen på nytt** under Meg.
6. **Logg inn som leder:** trykk **«Demo: leder»** → Logg inn → resten som før.
7. **Hjem:** nederst kommer seksjonen **«TEAMETS OPPDRAG»** med to oppdrag «Tildelt Demo Ansatt 2».
   Legg merke til at de viser bare tid, oppdrag, ansatt og status, ingen kunde eller adresse, og at de ikke kan åpnes.
8. Bytt språk under **Meg → Språk** og sjekk at de nye tekstene er oversatt.

Tips: skriver du en annen e-post enn de to demobrukerne, blir du logget inn som ansatt (laveste tilgang).

### Sikkerhet og kjente begrensninger (viktig for rapporten)

- **Rollesjekkene skjer i nettleseren.** De styrer hva appen viser, men hvem som helst kan endre `userId` i `localStorage` via DevTools og få leder-visningen.
  I en ekte løsning må **serveren** sjekke tilgang på hver forespørsel og bare sende data brukeren har lov til å se.
  Koden er laget slik at `can()` i `roles.ts` kan flyttes til en backend uten å skrive om skjermene.
- Vi lagrer bare `userId`, ikke rollen. Det er litt bedre enn å lagre `role: 'leder'`, men det er ikke sikkert.
- Passordet sjekkes ikke (demo). Det hører til oppgaven «Sikre innloggingen».
- `canSeePosition()` er laget, men ikke koblet til kartet ennå. Kartet og web-huben eies av andre i teamet.

### Merge med main 2.12 (kart fra Sadiq)

Mens denne grenen ventet, ble ekte kart (OpenStreetMap, Geonorge og GPS) merget til `main`.
Det ga én konflikt i `src/data/jobs.ts`: Sadiq byttet `pin` (tegnet kart) med `coords` (ekte koordinater),
på de samme linjene som vi la til `assignedTo`.

**Løsning:** Vi beholdt alt fra Sadiq og la `assignedTo: 'u1'` tilbake på hver jobb.
Etterpå installerte vi de nye pakkene med `npm.cmd ci` (nøyaktige versjoner fra `package-lock.json`),
og `npm audit` fant 0 sårbarheter. `npm.cmd run build` gikk uten feil.

**Læring:** Hent `main` ofte når flere jobber i de samme delte filene, så konfliktene blir små.

### Til web-huben (når de er klare)

Web-huben skal bruke `can()` og `canSeePosition()` fra `src/auth/roles.ts`, og `DEMO_USERS` og `TEAM_JOBS` fra `src/data/users.ts`, i stedet for å lage egne regler.
Da gjelder samme tilgangsmatrise i hele løsningen.
