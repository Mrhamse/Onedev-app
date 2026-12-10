// Sikkerhetsfiks (backlog #64289): Content Security Policy (CSP) i begge appene.
//
// Hva er CSP? En liste over hvor nettleseren har lov til å hente skript, bilder, skrift
// og data fra. Hvis det likevel skulle komme inn skadelig kode (for eksempel via en pakke
// eller en feil vi ikke har sett), stopper nettleseren den fra å laste skript fra andre
// steder eller sende data til ukjente servere. Det begrenser skaden.
//
// Hvorfor bare i det ferdige bygget (npm run build)?
// Vite i utviklingsmodus (npm run dev / node start.mjs) bruker skript direkte i siden for
// hurtig-oppdatering, og de ville blitt blokkert av en streng CSP. Derfor legger dette
// tillegget inn CSP-en som en <meta>-tag i index.html BARE når appen bygges.
//
// Brukes i apps/felt/vite.config.ts og apps/kontor/vite.config.mjs:
//   import { cspPlugin } from '../../packages/shared/csp.ts';
//   plugins: [cspPlugin()]
//
// Legger dere til en ny ekstern tjeneste (et nytt kart, et nytt API osv.), må adressen
// legges inn i lista under. Ellers blokkerer nettleseren den i det publiserte bygget.
// Feil vises i nettleserens konsoll som «Refused to ... because it violates the
// following Content Security Policy directive».

import type { Plugin } from 'vite';

// Hver linje er én regel. 'self' betyr samme adresse som appen selv.
const BASE_RULES: Record<string, string[]> = {
  // Alt som ikke har en egen regel under: bare fra appen selv.
  'default-src': ["'self'"],
  // Skript: bare appens egne filer. Ingen skript fra andre nettsteder, ingen skript i selve HTML-en.
  // Dette er den viktigste regelen.
  'script-src': ["'self'"],
  // Stil: appens egne CSS-filer og Google Fonts.
  // 'unsafe-inline' trengs fordi kartet (Leaflet) og posisjonsmarkøren (geo/osm.ts) bruker
  // style-attributter. Det er mye mindre farlig enn inline-skript, som fortsatt er blokkert.
  'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
  // Skrifttypen Inter fra Google Fonts (feltappen, styles.css).
  'font-src': ["'self'", 'https://fonts.gstatic.com'],
  // Bilder: egne filer, små bilder Vite legger inn som data:, og kartfliser fra OpenStreetMap.
  // Feltappen bruker a/b/c.tile.openstreetmap.org, kontorwebben tile.openstreetmap.org.
  'img-src': ["'self'", 'data:', 'https://*.tile.openstreetmap.org', 'https://tile.openstreetmap.org'],
  // Nettverkskall (fetch): eget API (/api) og adresseoppslag hos Kartverket.
  'connect-src': ["'self'", 'https://api.kartverket.no'],
  // Ingen gamle innebygde programtillegg (Flash, Java o.l.).
  'object-src': ["'none'"],
  // Hindrer at noen endrer hvor relative lenker i siden peker.
  'base-uri': ["'self'"],
  // Skjemaer kan bare sendes til appen selv.
  'form-action': ["'self'"],
};

// Merk: frame-ancestors (hindrer at siden vises inni en annen side) virker IKKE i en
// <meta>-tag. Den krever en HTTP-header fra serveren, og GitHub Pages kan ikke sette den.

/** Lager CSP-teksten. extraConnect er ekstra adresser appen skal få lov til å kalle. */
export function buildCsp(extraConnect: string[] = []): string {
  const rules = { ...BASE_RULES, 'connect-src': [...BASE_RULES['connect-src'], ...extraConnect] };
  return Object.entries(rules).map(([name, sources]) => `${name} ${sources.join(' ')}`).join('; ');
}

/**
 * Vite-tillegg som legger CSP inn i index.html når appen bygges.
 *
 * Hvis VITE_API_URL er satt (API-et ligger på en egen adresse), legges den adressen
 * automatisk til i connect-src. Ellers ville nettleseren blokkert kallene til API-et.
 */
export function cspPlugin(): Plugin {
  let extraConnect: string[] = [];
  return {
    name: 'onedev-csp',
    // Bare ved bygg, aldri i utviklingsmodus (se forklaringen øverst).
    apply: 'build',
    configResolved(config) {
      const apiUrl = config.env.VITE_API_URL;
      if (typeof apiUrl === 'string' && /^https?:\/\//i.test(apiUrl)) {
        // Bare opprinnelsen (https://server:port), ikke stien.
        extraConnect = [new URL(apiUrl).origin];
      }
    },
    transformIndexHtml() {
      return [{
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: buildCsp(extraConnect) },
        // Øverst i <head>, så regelen gjelder før noe annet lastes.
        injectTo: 'head-prepend',
      }];
    },
  };
}
