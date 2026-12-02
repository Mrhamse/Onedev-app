import type { JobStatus, SharedJob } from '../../../shared/jobContract';

const jobTitles: Record<string, string> = {
  jBath: 'Befaring, bad',
  jKitchen: 'Befaring, kjøkken',
  jDoor: 'Montering av innerdør',
  jHeat: 'Service, varmepumpe',
};

const jobStatuses = {
  planned: { label: 'Planlagt', tone: 'neutral' },
  in_progress: { label: 'Pågår', tone: 'info' },
  completed: { label: 'Fullført', tone: 'success' },
} as const satisfies Record<JobStatus, { label: string; tone: string }>;
const lateStatus = { label: 'Forsinket', tone: 'danger' } as const;

const dateFormat = new Intl.DateTimeFormat('nb-NO', {
  dateStyle: 'long', timeZone: 'Europe/Oslo',
});
const timestampFormat = new Intl.DateTimeFormat('nb-NO', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Oslo',
});
const clockFormat = new Intl.DateTimeFormat('nb-NO', {
  timeStyle: 'short', timeZone: 'Europe/Oslo',
});
const scheduleClock = new Intl.DateTimeFormat('nb-NO', {
  timeZone: 'Europe/Oslo', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export const formatDate = (date: string) => dateFormat.format(new Date(date));
export const formatTimestamp = (timestamp: string) => timestampFormat.format(new Date(timestamp));
export const formatClock = (time: Date) => clockFormat.format(time);

export function localScheduleTime(now: Date) {
  const { year, month, day, hour, minute } = Object.fromEntries(
    scheduleClock.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  return year + '-' + month + '-' + day + 'T' + hour + ':' + minute;
}

export function toOfficeJob(job: SharedJob, date: string, localTime: string) {
  // Fullførte jobber kan fortsatt ha et neste steg. Forsinkelse regnes for seg.
  const plannedEnd = date + 'T' + job.end;
  const late = job.status !== 'completed' && localTime >= plannedEnd;
  const status = late ? lateStatus : jobStatuses[job.status];
  const attention = {
    late: late && !job.handled?.late,
    followUp: Boolean(job.followUp && !job.handled?.followUp),
  };
  const deadlines: string[] = [];
  if (attention.late) deadlines.push(plannedEnd);
  // Frister fra feltappen har dato. Vi regner dem til slutten av dagen.
  if (attention.followUp && job.followUp?.dueDate) deadlines.push(job.followUp.dueDate + 'T23:59');
  return {
    ...job,
    date,
    displayTitle: jobTitles[job.title] ?? job.title,
    displayStatus: late && job.status === 'in_progress' ? 'Pågår · forsinket' : status.label,
    statusTone: status.tone,
    attention,
    attentionDeadline: deadlines.sort().at(0),
  };
}

export type OfficeJob = ReturnType<typeof toOfficeJob>;

export function getUrgentJobs(jobs: OfficeJob[]) {
  return jobs.filter(job => job.attention.late || job.attention.followUp).sort((first, second) => {
    const a = first.attentionDeadline;
    const b = second.attentionDeadline;
    if (a === b) return 0;
    if (!a) return 1;
    if (!b) return -1;
    return a.localeCompare(b);
  });
}
