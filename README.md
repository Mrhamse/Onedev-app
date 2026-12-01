# OneDev – Dagen i felt

Klikkbar prototype av feltappen for håndverkere, laget av team **IT-DEFEND** i Design Sprint-emnet ved Høyskolen Kristiania.
Bygget med **React + TypeScript + Vite**. Designet følger «Prototype v2» i Figma.

## Kom i gang

Du trenger [Node.js](https://nodejs.org) versjon 20 eller nyere.

```bash
npm install      # første gang
npm run dev      # starter appen på http://localhost:5173
npm run build    # lager ferdig versjon i dist/ (sjekker også TypeScript-feil)
```

Åpne på mobilen: kjør `npm run dev -- --host` og åpne adressen som vises (samme wifi).

## Hva appen kan

| Funksjon | Hvor i koden |
| --- | --- |
| Språkvalg (norsk, engelsk, polsk, litauisk, latvisk, rumensk) – hele appen bytter språk | `src/i18n/translations.ts` |
| Innlogging med jobbkonto + SMS-kode + passnøkkel | `src/screens/Onboarding.tsx` |
| Hjem med dagsplan, neste oppdrag og fast bunnmeny | `src/screens/Home.tsx`, `src/components/ui.tsx` |
| Kart med OpenStreetMap (Leaflet) + adresseoppslag via Kartverket/Geonorge | `src/geo/`, `src/screens/MapScreens.tsx` |
| Snakk inn jobben (ekte talegjenkjenning i Chrome/Edge/Safari), talekommandoer, tidtaking | `src/screens/Voice.tsx` |
| Vakt med tidtaker, statistikk og logg | `src/screens/ShiftProfile.tsx` |
| Tilstand (lagres i nettleseren) og navigasjon | `src/state/AppContext.tsx` |
| Demodata (oppdrag, kunder) | `src/data/jobs.ts` |

All data er demodata. Ingen ekte posisjon, SMS eller innlogging sendes noe sted.

## Slik jobber vi sammen

1. Hent siste versjon: `git pull`
2. Lag din egen gren: `git checkout -b navn/kort-beskrivelse` (f.eks. `faisal/kamera`)
3. Gjør endringer, test med `npm run dev`, og sjekk at `npm run build` går uten feil
4. `git add .` → `git commit -m "Kort beskrivelse"` → `git push -u origin navn/kort-beskrivelse`
5. Lag en **Pull Request** på GitHub og be en annen i teamet se over før den merges til `main`

Knytt gjerne PR-en til saken i Scrumwise-backloggen (skriv navnet på saken i beskrivelsen).

## Legge til eller endre tekst

All tekst ligger i `src/i18n/translations.ts`. Legg nøkkelen inn i `no` først, så i de andre språkene.
TypeScript gir feil hvis et språk mangler en nøkkel. Bruk teksten i en komponent med `t('nøkkel')`.

> Oversettelsene til polsk, litauisk, latvisk og rumensk bør sjekkes av noen som snakker språket før appen brukes på ekte.

## Publisere på nett (GitHub Pages)

Repoet har en ferdig workflow i `.github/workflows/deploy.yml`.
Slå den på under **Settings → Pages → Source: GitHub Actions**. Etter neste push til `main` får appen en lenke som kan åpnes på mobil.
