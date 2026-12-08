import type { Key } from '../i18n/translations';
import type { LatLng } from '../geo/types';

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
  // Fallback hvis Geonorge er nede. JobMap prøver å oppdatere live.
  coords: LatLng;
  assignedTo: string; // id til demobrukeren som har oppdraget (se data/users.ts). Brukes til tilgang per rolle.
}

// Demodata for én arbeidsdag. Byttes ut med API-kall når backend er klar.
// coords er fra Kartverket Adresse-API (sjekket 2026-11-30) – brukes offline/fallback.
// Sikkerhetssak 6: kundene er tydelig fiktive («Kunde A–D») og numrene starter på 000,
// så ingen kan forveksles med ekte personer. Adressene er ekte fordi kartet trenger dem.
export const JOBS: Job[] = [
  {
    id: 'bath', start: '08:00', end: '09:00', type: 'typeInspection', title: 'jBath', note: 'nBath',
    street: 'Storgata', address: 'Storgata 87, 0182 Oslo', customer: 'Kunde A', phone: '000 00 001',
    initials: 'A', minutesAway: 6, km: '1,8',
    coords: { lat: 59.917472689970985, lon: 10.757076731959526 },
    assignedTo: 'u1',
  },
  {
    id: 'kitchen', start: '10:00', end: '11:00', type: 'typeInspection', title: 'jKitchen', note: 'nKitchen',
    street: 'Kirkegata', address: 'Kirkegata 24, 0153 Oslo', customer: 'Kunde B', phone: '000 00 002',
    initials: 'B', minutesAway: 12, km: '4,2',
    coords: { lat: 59.91121330633828, lon: 10.74485264310285 },
    assignedTo: 'u1',
  },
  {
    id: 'door', start: '12:30', end: '14:00', type: 'typeInstall', title: 'jDoor', note: 'nDoor',
    street: 'Thereses gate', address: 'Thereses gate 12, 0168 Oslo', customer: 'Kunde C', phone: '000 00 003',
    initials: 'C', minutesAway: 18, km: '5,6',
    coords: { lat: 59.930713889354976, lon: 10.733815605360455 },
    assignedTo: 'u1',
  },
  {
    id: 'heat', start: '14:30', end: '15:30', type: 'typeService', title: 'jHeat', note: 'nHeat',
    street: 'Bogstadveien', address: 'Bogstadveien 40, 0355 Oslo', customer: 'Kunde D', phone: '000 00 004',
    initials: 'D', minutesAway: 9, km: '2,9',
    coords: { lat: 59.92693469965343, lon: 10.719948179046789 },
    assignedTo: 'u1',
  },
];

export const SHIFT = { from: '07:00', to: '16:00' };
export const USER = { firstName: 'Ola', fullName: 'Ola Nordmann', initials: 'ON', phoneMasked: '9•• •• 123' };
export const SMS_CODE = '482915';
