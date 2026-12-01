// Tilgang per rolle – all tilgangslogikk samlet på ett sted.
//
// Hvorfor én fil: da er det lett å se hvem som får se hva, lett å forklare for
// sensor, og lett å flytte til en backend senere. Web-huben (kontorvisningen)
// skal bruke de samme funksjonene når den kobles på.
//
// VIKTIG (sikkerhet): Dette er sjekker i frontend. De styrer bare hva appen
// VISER. Alt ligger i nettleseren, så en bruker kan endre det i DevTools.
// Ekte tilgangskontroll må gjøres på serveren for hver forespørsel.

// Rollene i appen. Ansatt = håndverker/selger i felt. Leder = kontoret.
export type Role = 'ansatt' | 'leder';

// Alt en rolle kan få lov til. Nye tillatelser legges til her.
export type Permission =
  | 'seEgneOppdrag'      // egne oppdrag for dagen
  | 'seAlleOppdrag'      // oppdragene til hele teamet
  | 'seKundedata'        // navn, adresse og telefon til kunden på egne oppdrag
  | 'seAnsattesPosisjon'; // hvor de ansatte er (bare i arbeidstid, se canSeePosition)

// Tilgangsmatrisen. Prinsipp: minst mulig tilgang ("least privilege").
// Står ikke tillatelsen i lista, har rollen IKKE lov (standard er nei).
// Merk: ingen rolle har lov til å se andres talenotater eller bilder
// (dataminimering etter GDPR). Derfor finnes det ingen tillatelse for det.
const MATRISE: Record<Role, readonly Permission[]> = {
  ansatt: ['seEgneOppdrag', 'seKundedata'],
  leder: ['seEgneOppdrag', 'seAlleOppdrag', 'seKundedata', 'seAnsattesPosisjon'],
};

// Har denne rollen lov til dette? Ukjent rolle eller tillatelse gir alltid nei.
export function can(role: Role, p: Permission): boolean {
  return MATRISE[role]?.includes(p) ?? false;
}

// Posisjon er en personopplysning etter GDPR. Selv en leder ser den bare
// mens den ansatte er på vakt, og aldri i pausen.
// Ikke i bruk i feltappen ennå – laget for kartet og web-huben.
export function canSeePosition(role: Role, onShift: boolean, paused: boolean): boolean {
  return can(role, 'seAnsattesPosisjon') && onShift && !paused;
}
