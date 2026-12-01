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

_Ikke startet. Fylles ut når vi jobber med den._
