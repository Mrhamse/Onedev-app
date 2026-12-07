// Rollene og rollenavnene (før roleLabels her) ligger nå i den felles
// tilgangsmodulen shared/roles.ts, som både kontorwebben og feltappen bruker.
import type { Role } from '../../../shared/roles';

export type OfficeAccount = { name: string; role: Role };
export type DemoAccount = OfficeAccount & { email: string; password: string };

// Fiktive kontoer til rollespillet i demoen.
export const demoAccounts: DemoAccount[] = [
  { name: 'Per Hansen', role: 'staff', email: 'kontor@onedev.example', password: 'OneDev2026!' },
  { name: 'Kari Nilsen', role: 'leader', email: 'leder@onedev.example', password: 'OneDevLeder2026!' },
];
