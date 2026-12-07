// Rollene og tilgangsreglene er felles for feltappen og kontorwebben
import type { Role } from '../../onedev-kontor/shared/roles';
import type { Key } from '../i18n/translations';

// Demobrukere – IKKE ekte personer.
// E-postene bruker example.com, som er et domene reservert for eksempler,
// så de kan aldri gå til en ekte person.
export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  canLogIn: boolean; // om brukeren kan logge inn i feltappen i demoen
}

export const DEMO_USERS: DemoUser[] = [
  { id: 'u1', name: 'Demo Ansatt', email: 'ansatt@example.com', role: 'worker', canLogIn: true },
  { id: 'u2', name: 'Demo Leder', email: 'leder@example.com', role: 'leader', canLogIn: true },
  // Kan ikke logge inn i demoen. Finnes bare så lederen har andres oppdrag å se.
  { id: 'u3', name: 'Demo Ansatt 2', email: 'ansatt2@example.com', role: 'worker', canLogIn: false },
];

// Brukes ved innlogging: finner demobrukeren til e-posten, men bare hvis den
// kan logge inn. Ukjent e-post gir undefined, og innloggingen avvises.
export function findLoginUser(email: string): DemoUser | undefined {
  return DEMO_USERS.find(u => u.canLogIn && u.email === email.trim().toLowerCase());
}

// Finn brukeren til en e-post. Ukjent e-post gir den vanlige ansatt-brukeren,
// altså laveste tilgang. Vi gir aldri leder-tilgang "ved et uhell".
export function userByEmail(email: string): DemoUser {
  return DEMO_USERS.find(u => u.email === email.trim().toLowerCase()) ?? DEMO_USERS[0];
}

export function userById(id: string | null): DemoUser {
  return DEMO_USERS.find(u => u.id === id) ?? DEMO_USERS[0];
}

// Oppdragene til resten av teamet, som bare lederen ser.
// Med vilje bare tid, oppdrag, hvem og status: ingen kunde, adresse, notater
// eller bilder. Lederen trenger oversikt, ikke detaljene (dataminimering).
export interface TeamJob {
  id: string;
  start: string;
  title: Key;
  assignedTo: string; // id til brukeren som har oppdraget
  done: boolean;
}

export const TEAM_JOBS: TeamJob[] = [
  { id: 't1', start: '09:00', title: 'jHeat', assignedTo: 'u3', done: true },
  { id: 't2', start: '13:00', title: 'jDoor', assignedTo: 'u3', done: false },
];
