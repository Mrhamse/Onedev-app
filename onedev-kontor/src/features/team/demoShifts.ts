import type { FieldShift } from '../../lib/useFieldShift';

type Shift = { start: string; end: string };

const statuses = {
  working: { label: 'På vakt', tone: 'success' },
  break: { label: 'Pause', tone: 'warning' },
  off: { label: 'Fri', tone: 'neutral' },
  // Har vakt i dag, men har ikke startet den i feltappen (eller har avsluttet)
  notStarted: { label: 'Ikke på vakt', tone: 'neutral' },
} as const;

type DemoWorker = {
  name: string;
  initials: string;
  todayStatus?: 'working' | 'break';
  // true for den ansatte som bruker feltappen i demoen. Statusen følger da feltappen live.
  fieldApp?: boolean;
  shifts: Partial<Record<number, Shift>>;
};

// Demoen viser vakter for dagen før, demodagen og dagen etter.
const demoWorkers: DemoWorker[] = [
  {
    name: 'Ola Nordmann', initials: 'ON', todayStatus: 'working', fieldApp: true,
    shifts: {
      [-1]: { start: '08:00', end: '15:30' },
      0: { start: '07:00', end: '16:00' },
      1: { start: '08:00', end: '15:00' },
    },
  },
  {
    name: 'Jonas Berg', initials: 'JB', todayStatus: 'break',
    shifts: {
      0: { start: '08:00', end: '15:30' },
      1: { start: '09:00', end: '16:00' },
    },
  },
  {
    name: 'Sofie Lund', initials: 'SL',
    shifts: {
      [-1]: { start: '09:00', end: '15:00' },
      1: { start: '09:00', end: '13:00' },
    },
  },
];

// fieldShift: live vaktstatus fra feltappen (useFieldShift). Når den mangler
// (appene er ikke koblet), brukes demoplanen akkurat som før.
export function demoTeamForDate(date: string, today: string, fieldShift?: FieldShift) {
  const offset = (Date.parse(date) - Date.parse(today)) / 86_400_000;
  if (offset !== -1 && offset !== 0 && offset !== 1) return [];

  return demoWorkers.map(({ name, initials, todayStatus, fieldApp, shifts }) => {
    const shift = shifts[offset];
    // I dag følger feltappens bruker det som faktisk skjer i feltappen
    const live = fieldApp && offset === 0 && fieldShift ? fieldShift : undefined;
    const current = live ? (live === 'off' ? undefined : live) : todayStatus;
    const status = shift && offset === 0
      ? (live === 'off' ? statuses.notStarted : current ? statuses[current] : undefined)
      : undefined;
    return {
      name, initials, shift, status: shift ? status : statuses.off,
      // Brukes av Lederinnsyn: bare ansatte som faktisk er på vakt kan slås opp (personvern)
      working: Boolean(shift && offset === 0 && current === 'working'),
      // Vises i «Ansatte» for i dag: om posisjonen deles nå, eller ikke spores (pause, ikke på vakt, fri).
      // Samme løfte som feltappen gir den ansatte. Andre dager vises ingenting.
      tracking: offset === 0 ? (shift && current === 'working' ? 'shared' : 'hidden') as 'shared' | 'hidden' : undefined,
    };
  });
}

function minutesSinceMidnight(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function formatShiftLength({ start, end }: Shift) {
  const minutes = minutesSinceMidnight(end) - minutesSinceMidnight(start);
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return remaining === 0 ? `${hours} t` : `${hours} t ${remaining} min`;
}
