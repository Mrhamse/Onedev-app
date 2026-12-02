type Shift = { start: string; end: string };

const statuses = {
  working: { label: 'På vakt', tone: 'success' },
  break: { label: 'Pause', tone: 'warning' },
  off: { label: 'Fri', tone: 'neutral' },
} as const;

type DemoWorker = {
  name: string;
  initials: string;
  todayStatus?: 'working' | 'break';
  shifts: Partial<Record<number, Shift>>;
};

// Demoen viser vakter for dagen før, demodagen og dagen etter.
const demoWorkers: DemoWorker[] = [
  {
    name: 'Ola Nordmann', initials: 'ON', todayStatus: 'working',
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

export function demoTeamForDate(date: string, today: string) {
  const offset = (Date.parse(date) - Date.parse(today)) / 86_400_000;
  if (offset !== -1 && offset !== 0 && offset !== 1) return [];

  return demoWorkers.map(({ name, initials, todayStatus, shifts }) => {
    const shift = shifts[offset];
    const status = shift && offset === 0 && todayStatus ? statuses[todayStatus] : undefined;
    return {
      name, initials, shift, status: shift ? status : statuses.off,
      working: Boolean(shift && offset === 0 && todayStatus === 'working'),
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
