// Rollene og tilgangsreglene er felles for feltappen og kontorwebben
import type { Role } from '../../onedev-kontor/shared/roles';

// Demobruker – IKKE en ekte person.
// E-posten bruker example.com, som er et domene reservert for eksempler,
// så den kan aldri gå til en ekte person.
//
// Feltappen er bare for arbeidere (rollen worker). Ledere og kontor bruker
// kontorwebben, som har egne demokontoer (onedev-kontor/src/features/login/demoAccounts.ts).
export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export const DEMO_USERS: DemoUser[] = [
  { id: 'u1', name: 'Demo Ansatt', email: 'ansatt@example.com', role: 'worker' },
];

// Brukes ved innlogging: finner demobrukeren til e-posten.
// Ukjent e-post gir undefined, og innloggingen avvises.
export function findLoginUser(email: string): DemoUser | undefined {
  return DEMO_USERS.find(u => u.email === email.trim().toLowerCase());
}

// Finn brukeren til en e-post. Ukjent e-post gir den vanlige ansatt-brukeren,
// altså laveste tilgang. Vi gir aldri mer tilgang "ved et uhell".
export function userByEmail(email: string): DemoUser {
  return DEMO_USERS.find(u => u.email === email.trim().toLowerCase()) ?? DEMO_USERS[0];
}

export function userById(id: string | null): DemoUser {
  return DEMO_USERS.find(u => u.id === id) ?? DEMO_USERS[0];
}
