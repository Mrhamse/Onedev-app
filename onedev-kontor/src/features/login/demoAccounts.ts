// Rollene og rollenavnene (før roleLabels her) ligger nå i den felles
// tilgangsmodulen shared/roles.ts, som både kontorwebben og feltappen bruker.
import type { Role } from '../../../shared/roles';

export type OfficeAccount = { name: string; role: Role };
// Sikkerhetssak 4: passordene er fjernet. Før sto de i klartekst her, og da kunne alle lese
// dem i JavaScript-fila nettleseren laster ned. Uten server finnes det ingen ekte passordsjekk.
export type DemoAccount = OfficeAccount & { email: string };

// Fiktive kontoer til rollespillet i demoen.
export const demoAccounts: DemoAccount[] = [
  { name: 'Per Hansen', role: 'staff', email: 'kontor@onedev.example' },
  { name: 'Kari Nilsen', role: 'leader', email: 'leder@onedev.example' },
];
