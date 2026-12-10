// Sikkerhetsfiks (backlog #64282): automatisk utlogging ved inaktivitet.
//
// Hvorfor: før varte innloggingen evig. En mistet telefon med appen åpen ga full
// tilgang, og den som satte loggedIn: true i DevTools slapp unna både passord og SMS.
//
// Slik virker det (se også AppContext.tsx):
//   1. Når brukeren logger inn, lagres tidspunktet i lastActive.
//   2. Trykk og tastetrykk i appen flytter lastActive fram (maks hvert 30. sekund).
//   3. Har det gått mer enn 15 minutter siden lastActive, logges brukeren ut.
//      Det sjekkes både når appen starter og jevnlig mens den er åpen.
//
// Regelen ligger i en egen fil uten React, så den kan testes direkte
// (tests/session.test.ts) og brukes likt alle steder.
//
// Begrensning: dette gjør det vanskeligere å hoppe over innloggingen, men ikke
// umulig. Alt ligger i nettleseren (localStorage). Helt trygt krever en server
// som selv holder styr på når økten utløper.

/** Hvor lenge brukeren kan være inaktiv før hen logges ut: 15 minutter. */
export const IDLE_LIMIT_MS = 15 * 60 * 1000;

/** Hvor ofte vi sjekker om grensen er nådd mens appen er åpen. */
export const IDLE_CHECK_MS = 30 * 1000;

/**
 * Vi lagrer ikke ny aktivitet oftere enn dette. Ellers ville hvert eneste trykk
 * skrive hele app-tilstanden til localStorage. 30 sekunder er presist nok for en
 * grense på 15 minutter.
 */
export const ACTIVITY_SAVE_EVERY_MS = 30 * 1000;

/**
 * Er innloggingen utløpt?
 *
 * - lastActive mangler (null/undefined): utløpt. Det gjelder også den som har satt
 *   loggedIn: true for hånd i DevTools, for da finnes det ikke noe lastActive.
 * - lastActive er ikke et gyldig tall: utløpt (vi stoler ikke på rare verdier).
 * - lastActive ligger mer enn ett minutt fram i tid: utløpt (verdien er satt for hånd,
 *   eller klokka er stilt tilbake). Ett minutt slingringsmonn tåler små klokkejusteringer.
 * - Ellers: utløpt hvis det har gått MER enn 15 minutter.
 */
export function isSessionExpired(lastActive: number | null | undefined, now: number = Date.now()): boolean {
  if (typeof lastActive !== 'number' || !Number.isFinite(lastActive)) return true;
  if (lastActive > now + 60 * 1000) return true;
  return now - lastActive > IDLE_LIMIT_MS;
}
