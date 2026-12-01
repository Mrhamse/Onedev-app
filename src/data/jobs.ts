import type { Key } from '../i18n/translations';

export type JobType = 'typeInspection' | 'typeInstall' | 'typeService';

export interface Job {
  id: string;
  start: string; // "10:00"
  end: string;
  type: JobType;
  title: Key; // oversettes
  note: Key; // melding fra kontoret, oversettes
  street: string;
  address: string;
  customer: string;
  phone: string;
  initials: string;
  minutesAway: number;
  km: string;
  pin: { x: number; y: number }; // posisjon på kartet (0–390 / 0–844)
  assignedTo: string; // id til demobrukeren som har oppdraget (se data/users.ts). Brukes til tilgang per rolle.
}

// Demodata for én arbeidsdag. Byttes ut med API-kall når backend er klar.
export const JOBS: Job[] = [
  { id: 'bath', start: '08:00', end: '09:00', type: 'typeInspection', title: 'jBath', note: 'nBath', street: 'Storgata', address: 'Storgata 87, 0182 Oslo', customer: 'Per Olsen', phone: '905 44 118', initials: 'PO', minutesAway: 6, km: '1,8', pin: { x: 92, y: 560 }, assignedTo: 'u1' },
  { id: 'kitchen', start: '10:00', end: '11:00', type: 'typeInspection', title: 'jKitchen', note: 'nKitchen', street: 'Kirkegata', address: 'Kirkegata 24, 0153 Oslo', customer: 'Kari Hansen', phone: '912 34 567', initials: 'KH', minutesAway: 12, km: '4,2', pin: { x: 238, y: 330 }, assignedTo: 'u1' },
  { id: 'door', start: '12:30', end: '14:00', type: 'typeInstall', title: 'jDoor', note: 'nDoor', street: 'Thereses gate', address: 'Thereses gate 12, 0168 Oslo', customer: 'Ahmed Ali', phone: '934 55 210', initials: 'AA', minutesAway: 18, km: '5,6', pin: { x: 300, y: 470 }, assignedTo: 'u1' },
  { id: 'heat', start: '14:30', end: '15:30', type: 'typeService', title: 'jHeat', note: 'nHeat', street: 'Bogstadveien', address: 'Bogstadveien 40, 0355 Oslo', customer: 'Lise Berg', phone: '977 12 300', initials: 'LB', minutesAway: 9, km: '2,9', pin: { x: 120, y: 250 }, assignedTo: 'u1' },
];

export const SHIFT = { from: '07:00', to: '16:00' };
export const USER = { firstName: 'Ola', fullName: 'Ola Nordmann', initials: 'ON', phoneMasked: '9•• •• 123' };
export const SMS_CODE = '482915';
