// Vi bruker samme demodag og de samme oppdrags-ID-ene som i feltappen.
// Kartet bruker adressene i oppdragene til å finne koordinatene.
export const demoDate = '2026-12-01';

// Sikkerhetssak 6: fiktive kunder («Kunde A–D»), likt med feltappen.
export const demoJobs = [
  {
    id: 'bath', start: '08:00', end: '09:00', type: 'typeInspection',
    title: 'jBath', note: 'nBath', street: 'Storgata', address: 'Storgata 87, 0182 Oslo',
    customer: 'Kunde A', assignedTo: 'Ola Nordmann', status: 'completed',
    fieldNote: 'Befaringen er gjennomført.', followUp: null, regSeconds: 23, photos: 2,
    updatedAt: '2026-12-01T08:18:00Z',
  },
  {
    id: 'kitchen', start: '10:00', end: '11:00', type: 'typeInspection',
    title: 'jKitchen', note: 'nKitchen', street: 'Kirkegata', address: 'Kirkegata 24, 0153 Oslo',
    customer: 'Kunde B', assignedTo: 'Ola Nordmann', status: 'planned',
    fieldNote: null, followUp: { action: 'Send pristilbud', dueDate: '2026-12-02' },
    updatedAt: '2026-12-01T10:06:00Z',
  },
  {
    id: 'door', start: '12:30', end: '14:00', type: 'typeInstall',
    title: 'jDoor', note: 'nDoor', street: 'Thereses gate', address: 'Thereses gate 12, 0168 Oslo',
    customer: 'Kunde C', assignedTo: 'Ola Nordmann', status: 'in_progress',
    fieldNote: 'Montering startet ute hos kunden.', followUp: null, updatedAt: '2026-12-01T11:32:00Z',
  },
  {
    id: 'heat', start: '14:30', end: '15:30', type: 'typeService',
    title: 'jHeat', note: 'nHeat', street: 'Bogstadveien', address: 'Bogstadveien 40, 0355 Oslo',
    customer: 'Kunde D', assignedTo: 'Ola Nordmann', status: 'planned',
    fieldNote: null, followUp: null, updatedAt: null,
  },
];

function shiftDate(date, offset) {
  const day = new Date(date);
  day.setUTCDate(day.getUTCDate() + offset);
  return day.toISOString().slice(0, 10);
}

export function createDemoSchedule(date = demoDate, jobs = demoJobs) {
  const previous = shiftDate(date, -1);
  const next = shiftDate(date, 1);
  const [, kitchen, door, heat] = demoJobs;
  const ids = new Set(jobs.map(job => job.id));

  function newId(id, day) {
    const base = `${id}-${day}`;
    let uniqueId = base;
    let suffix = 2;
    while (ids.has(uniqueId)) uniqueId = `${base}-${suffix++}`;
    ids.add(uniqueId);
    return uniqueId;
  }

  return {
    date,
    days: [
      {
        date: previous,
        jobs: [
          {
            ...door, id: newId(door.id, previous), start: '09:00', end: '10:30', status: 'completed',
            fieldNote: 'Innerdøren er montert og funksjonstestet.',
            regSeconds: 24, photos: 1, updatedAt: `${previous}T09:18:00Z`,
          },
          {
            ...heat, id: newId(heat.id, previous), start: '12:00', end: '13:30', status: 'completed',
            fieldNote: 'Feilsøking fullført. Filteret bør byttes.',
            followUp: { action: 'Bestill reservedel', dueDate: previous },
            regSeconds: 32, photos: 2, updatedAt: `${previous}T12:24:00Z`,
          },
        ],
      },
      { date, jobs: structuredClone(jobs) },
      {
        date: next,
        jobs: [
          {
            ...kitchen, id: newId(kitchen.id, next), start: '08:30', end: '09:30', status: 'planned',
            fieldNote: null, followUp: null, updatedAt: null,
          },
          {
            ...door, id: newId(door.id, next), start: '11:00', end: '12:30', status: 'planned',
            fieldNote: null, followUp: null, updatedAt: null,
          },
        ],
      },
    ],
  };
}
