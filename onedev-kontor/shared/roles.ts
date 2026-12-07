// Tilgang per rolle – felles for feltappen og kontorwebben.
//
// Hvorfor her: onedev-kontor/shared/ er mappa for kode som deles mellom
// kontorwebben og feltappen (som jobContract.ts). Begge appene importerer
// denne fila, så tilgangsreglene står bare ett sted.
// (Kontorwebbens Vite slipper ikke til filer utenfor onedev-kontor/ i
// utviklingsmodus, derfor ligger den ikke i en shared-mappe i roten.)
//
// VIKTIG (sikkerhet): Dette er sjekker i nettleseren. De styrer hva appene
// VISER, men alt kan endres i DevTools. Ekte tilgangskontroll må gjøres på
// serveren for hver forespørsel (egen sak i backloggen).

// Rollene. Navnene staff og leader er de kontorwebben brukte fra før.
export type Role =
  | 'worker'  // håndverker/selger i felt (feltappen)
  | 'staff'   // kontormedarbeider (kontorwebben)
  | 'leader'; // leder (begge appene)

// Alt en rolle kan få lov til. Nye tillatelser legges til her.
export type Permission =
  | 'seEgneOppdrag'       // egne oppdrag for dagen
  | 'seAlleOppdrag'       // oppdragene til hele teamet
  | 'seKundedata'         // navn, adresse og telefon til kunden
  | 'brukKontorweb'       // logge inn på kontorwebben
  | 'seAnsattesPosisjon'; // hvor de ansatte er (bare på vakt, se canSeePosition)

// Tilgangsmatrisen. Prinsipp: minst mulig tilgang ("least privilege").
// Står ikke tillatelsen i lista, har rollen IKKE lov (standard er nei).
// Ingen rolle kan se andres talenotater eller bilder (dataminimering etter GDPR),
// derfor finnes det ingen tillatelse for det.
const MATRISE: Record<Role, readonly Permission[]> = {
  worker: ['seEgneOppdrag', 'seKundedata'],
  staff: ['seEgneOppdrag', 'seAlleOppdrag', 'seKundedata', 'brukKontorweb'],
  leader: ['seEgneOppdrag', 'seAlleOppdrag', 'seKundedata', 'brukKontorweb', 'seAnsattesPosisjon'],
};

// Navnet på rollen slik det vises i appene (erstatter roleLabels i kontorwebben)
export const ROLE_LABELS: Record<Role, string> = {
  worker: 'Ansatt i felt',
  staff: 'Kontormedarbeider',
  leader: 'Leder',
};

// Har denne rollen lov til dette? Ukjent rolle eller tillatelse gir alltid nei.
export function can(role: Role, p: Permission): boolean {
  return MATRISE[role]?.includes(p) ?? false;
}

// Posisjon er en personopplysning etter GDPR. Selv en leder ser den bare
// mens den ansatte er på vakt, og aldri i pausen.
export function canSeePosition(role: Role, onShift: boolean, paused: boolean): boolean {
  return can(role, 'seAnsattesPosisjon') && onShift && !paused;
}
