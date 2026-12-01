import type { Role } from '../auth/roles';
import type { Key } from '../i18n/translations';

// Demobrukere – IKKE ekte personer.
// E-postene bruker example.com, som er et domene reservert for eksempler,
// så de kan aldri gå til en ekte person.
export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export const DEMO_USERS: DemoUser[] = [
  { id: 'u1', name: 'Demo Ansatt', email: 'ansatt@example.com', role: 'ansatt' },
  { id: 'u2', name: 'Demo Leder', email: 'leder@example.com', role: 'leder' },
  // Kan ikke logge inn i demoen. Finnes bare så lederen har andres oppdrag å se.
  { id: 'u3', name: 'Demo Ansatt 2', email: 'ansatt2@example.com', role: 'ansatt' },
];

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
