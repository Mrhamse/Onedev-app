# OneDev Kontor

Vi lager denne siden så de på kontoret kan se dagens oppdrag, hva som er gjort og hva som haster. Denne mappa er prosjektet til kontorwebben og kan ligge i sitt eget repo.

## Sånn starter du

Bruk Node.js 22.14 eller nyere. Kjør `npm ci` første gang i `onedev-kontor`. Bruk en ny terminal for hvert steg.

1. I `onedev-kontor` kjører du `npm run dev:api`.
2. I `onedev-kontor` kjører du `npm run dev -- --port 5174 --strictPort`. [Åpne kontorwebben](http://127.0.0.1:5174)

Velg **Kontormedarbeider** eller **Leder** på kontorwebben. Knappen logger inn som testbruker med en gang. Passordet sjekkes ikke i demoen, og ingen passord står i koden. Ekte innlogging krever en server.

## Prøv med feltappen

Bruk gruppas originale feltapp fra ZIP-fila eller fra gruppas repo. Den kan kjøres som den er. Kjør `npm ci` i feltappen første gang og start den med `npm run dev -- --host 127.0.0.1 --port 5173 --base /felt/ --strictPort`.

La API-et kjøre. Stopp kontorwebben med `Ctrl+C` hvis den kjører fra før. Start den med `FIELD_APP_PORT=5173 npm run dev -- --port 5174 --strictPort`. Åpne disse i hver sin fane i samme nettleser.

- [Kontorwebben](http://127.0.0.1:5174)
- [Feltappen via kontorwebben](http://127.0.0.1:5174/felt/)

Åpne kjøkkenbefaringen i feltappen, velg **Skriv** og lagre et resultat. Sjekk samme oppdrag på kontoret. Prøv **Angre** i feltappen for å se at endringen går tilbake.

Originalen lagrer jobber i nettleseren. Derfor bruker de to fanene samme adresse i denne demoen. Synk mellom ulike adresser eller enheter krever at feltappen sender registreringene til et felles API.

På kontoret kan du bla mellom dager, se oppdragene på kartet og merke saker som håndtert under **Haster**. Som leder kan du også åpne **Lederinnsyn** og se hvordan et posisjonsoppslag fungerer med et demopunkt.

## Hvor ligger koden?

Det du ser på siden ligger stort sett i `src/features`. Fargene ligger i `src/styles`, og serveren ligger i `server`. Serverens demodata ligger i `.data/jobs.json`.

Kjør `npm run build` for å sjekke at prosjektet bygger. Vi bruker `npm run test:sync` for å sjekke lagring og `npm run test:contrast` for å sjekke fargekontrasten.
