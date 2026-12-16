# src/geo/ – kart og adresser (#62749)

Denne mappa er det jeg (Sadiq) lagde til backlog-saken om ekte kart.

Kort sagt: **OpenStreetMap** til selve kartet (Leaflet), og **Kartverket/Geonorge** til å slå opp norske adresser. Begge er gratis og står i casen. GPS kommer fra nettleseren – ingen Google Maps / Apify.

## Filer

| Fil | Hva den gjør |
| --- | --- |
| `geonorge.ts` | Snakker med Kartverket (`sok` / `punktsok`) |
| `osm.ts` | OSM-fliser + markører |
| `JobMap.tsx` | React-komponenten som tegner kartet |
| `location.ts` | Henter din posisjon fra telefonen/PC-en |
| `useLiveLocation.ts` | Hook som brukes på kartskjermen |
| `types.ts` | `LatLng` og `GeoAddress` |
| `index.ts` | Eksport – importer herfra |

## Hvordan det funker

1. Oppdragene i `src/data/jobs.ts` har adresse og reservekoordinater.
2. Når kartet åpnes, spør `JobMap` Geonorge om lat/lon og setter pins.
3. Når du starter vakt og **Posisjon følger vakta** er slått på under Meg, starter GPS. Blå prikk = deg.
4. Underteksten kan vise «Nær …» hvis Geonorge finner en adresse nær deg.
5. Før `punktsok` rundes koordinatene av til 3 desimaler (omtrent 100 meter). Kartverket får ikke den nøyaktige GPS-en. Personvernskjermen sier at adressen slås opp hos Kartverket.
6. Pause / avslutt vakt → GPS stoppes.

Kart-UI ligger i `src/screens/MapScreens.tsx`.

## Teste GPS

Åpne appen i Chrome/Safari (helst mobil), gå til Kart, start vakt, og tillat posisjon. Fungerer dårlig i noen innebygde nettlesere, for eksempel forhåndsvisningen i en editor.
