export const roleLabels = {
  leader: 'Leder',
  staff: 'Kontormedarbeider',
} as const;

export type OfficeAccount = { name: string; role: keyof typeof roleLabels };
export type DemoAccount = OfficeAccount & { email: string; password: string };

// Fiktive kontoer til rollespillet i demoen.
export const demoAccounts: DemoAccount[] = [
  { name: 'Per Hansen', role: 'staff', email: 'kontor@onedev.example', password: 'OneDev2026!' },
  { name: 'Kari Nilsen', role: 'leader', email: 'leder@onedev.example', password: 'OneDevLeder2026!' },
];
