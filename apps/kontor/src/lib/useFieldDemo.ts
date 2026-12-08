import { useEffect, useState } from 'react';
import type { JobAttention, JobSchedule, SharedJob } from '@onedev/shared/jobContract';

const fieldKey = 'onedev-feltapp-v1';
const receiptsKey = 'onedev-kontor-felt-handtert';

interface FieldJob {
  done: boolean;
  doneAt?: string;
  result?: string;
  nextStep?: string;
  regSeconds?: number;
  photos?: number;
}

function record(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>;
  return {};
}

function readStorage(key: string): Record<string, unknown> {
  try {
    return record(JSON.parse(localStorage.getItem(key) ?? 'null'));
  } catch {
    return {};
  }
}

const text = (value: unknown) => typeof value === 'string' ? value.trim() || undefined : undefined;
const count = (value: unknown) => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : undefined;

function readDemo() {
  const jobs = new Map<string, FieldJob>();
  // Originalen lagrer hele økten her. Kontoret leser bare feltene om oppdrag.
  for (const [id, value] of Object.entries(record(readStorage(fieldKey).jobs))) {
    const item = record(value);
    if (typeof item.done !== 'boolean') continue;
    jobs.set(id, {
      done: item.done,
      doneAt: text(item.doneAt),
      result: text(item.result),
      nextStep: text(item.nextStep),
      regSeconds: count(item.regSeconds),
      photos: count(item.photos),
    });
  }
  return { jobs, receipts: readStorage(receiptsKey) };
}

const receiptKey = (date: string, id: string) => `${date}/${id}`;

function versionOf(job: SharedJob, field: FieldJob) {
  return JSON.stringify([job.updatedAt, field.done, field.done && field.doneAt, field.done && field.nextStep]);
}

function showFieldJob(job: SharedJob, field: FieldJob, receipt: Record<string, unknown>): SharedJob {
  // Angre i feltappen skrur av «Fullført», men lar teksten ligge i nettleseren.
  const reopened = !field.done && job.status === 'completed';
  const status = field.done ? 'completed' : reopened ? 'planned' : job.status;
  const followUp = field.done && field.nextStep && field.nextStep !== job.followUp?.action
    ? { action: field.nextStep }
    : reopened ? null : job.followUp;
  const receiptMatches = receipt.version === versionOf(job, field);
  return {
    ...job,
    status,
    followUp,
    fieldNote: field.done ? field.result ?? job.fieldNote : reopened ? null : job.fieldNote,
    regSeconds: field.done ? field.regSeconds ?? null : null,
    photos: field.photos ?? job.photos,
    handled: {
      late: !field.done && !reopened && Boolean(job.handled?.late || (receiptMatches && receipt.late === true)),
      followUp: Boolean((followUp === job.followUp && job.handled?.followUp) || (receiptMatches && receipt.followUp === true)),
    },
  };
}

export function useFieldDemo(schedule: JobSchedule | undefined, enabled: boolean) {
  const [demo, setDemo] = useState(() => enabled ? readDemo() : undefined);

  useEffect(() => {
    if (!enabled) return;
    function refresh(event: StorageEvent) {
      if (event.storageArea !== localStorage) return;
      if (event.key === null || event.key === fieldKey || event.key === receiptsKey) setDemo(readDemo());
    }
    window.addEventListener('storage', refresh);
    setDemo(readDemo());
    return () => window.removeEventListener('storage', refresh);
  }, [enabled]);

  const today = enabled ? schedule?.days.find(day => day.date === schedule.date) : undefined;
  if (!schedule || !today || !demo?.jobs.size) return { schedule, markHandled: undefined };

  // Bare demodagen har ID-er som hører til feltappen.
  const jobs = today.jobs.map(job => {
    const field = demo.jobs.get(job.id);
    return field ? showFieldJob(job, field, record(demo.receipts[receiptKey(today.date, job.id)])) : job;
  });

  function markHandled(id: string, attention: JobAttention) {
    const original = today?.jobs.find(job => job.id === id);
    const field = demo?.jobs.get(id);
    if (!today || !original || !field) return false;

    const current = readDemo();
    const latest = current.jobs.get(id);
    const version = versionOf(original, field);
    if (!latest || versionOf(original, latest) !== version) {
      setDemo(current);
      throw new Error('Oppdraget er endret fra felt. Sjekk neste steg og prøv igjen.');
    }

    // I denne demoen ligger feltjobben i nettleseren. Da lagrer vi også «Håndtert» der.
    const key = receiptKey(today.date, id);
    const previous = record(current.receipts[key]);
    current.receipts[key] = {
      version,
      late: attention.late || (previous.version === version && previous.late === true),
      followUp: attention.followUp || (previous.version === version && previous.followUp === true),
    };
    localStorage.setItem(receiptsKey, JSON.stringify(current.receipts));
    setDemo(current);
    return true;
  }

  return {
    schedule: { ...schedule, days: schedule.days.map(day => day === today ? { ...today, jobs } : day) },
    markHandled,
  };
}
