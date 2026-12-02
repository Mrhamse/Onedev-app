import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createDemoSchedule } from './demoJobs.mjs';
import { isValidDate } from './jobValidation.mjs';

export class JobChangedError extends Error {}

function readSchedule(filePath) {
  let saved;
  try {
    saved = JSON.parse(readFileSync(filePath, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return createDemoSchedule();
    throw err;
  }

  if (!isValidDate(saved?.date)) throw new Error('Oppdragsfila har feil format.');

  // Hvis filen bare har én dag fra før, tar vi vare på den og legger til to demodager.
  const plan = !Array.isArray(saved.days) && Array.isArray(saved.jobs)
    ? createDemoSchedule(saved.date, saved.jobs)
    : saved;
  const dates = new Set();
  const ids = new Set();
  if (!Array.isArray(plan.days)) throw new Error('Oppdragsfila har feil format.');
  for (const day of plan.days) {
    if (!isValidDate(day?.date) || dates.has(day.date) || !Array.isArray(day.jobs)) {
      throw new Error('Oppdragsfila har feil format.');
    }
    dates.add(day.date);
    for (const job of day.jobs) {
      if (typeof job?.id !== 'string' || ids.has(job.id)) {
        throw new Error('Alle oppdrag må ha en unik ID.');
      }
      ids.add(job.id);
    }
  }
  if (!dates.has(plan.date)) throw new Error('Oppdragsfila mangler den aktive dagsplanen.');

  return { date: plan.date, days: plan.days.toSorted((a, b) => a.date.localeCompare(b.date)) };
}

export function createJobStore(filePath) {
  let schedule = readSchedule(filePath);

  return {
    list: () => schedule.days.find(day => day.date === schedule.date),
    schedule: () => schedule,

    update(id, changes) {
      const dayIndex = schedule.days.findIndex(day => day.jobs.some(job => job.id === id));
      if (dayIndex === -1) return null;
      const day = schedule.days[dayIndex];
      const index = day.jobs.findIndex(job => job.id === id);
      const current = day.jobs[index];
      const { acknowledge, ...registration } = changes;
      // Sjekk at kontoret kvitterer for samme versjon som vises på skjermen.
      if (acknowledge && acknowledge.expectedUpdatedAt !== current.updatedAt) {
        throw new JobChangedError('Oppdraget er oppdatert fra felt. Sjekk den nye oppføringen og prøv igjen.');
      }

      const updated = { ...current, ...registration };
      if (acknowledge) {
        updated.handled = {
          late: Boolean(current.handled?.late || acknowledge.late),
          followUp: Boolean(current.handled?.followUp || (acknowledge.followUp && current.followUp)),
        };
      } else if (current.handled) {
        // Et nytt neste steg skal dukke opp under «Haster», selv om det gamle er håndtert.
        const sameFollowUp = current.followUp?.action === updated.followUp?.action &&
          (current.followUp?.dueDate ?? null) === (updated.followUp?.dueDate ?? null);
        updated.handled = {
          late: current.handled.late && !(current.status === 'completed' && updated.status !== 'completed'),
          followUp: current.handled.followUp && sameFollowUp,
        };
      }
      const unchanged = Object.keys(updated).every(key =>
        JSON.stringify(current[key]) === JSON.stringify(updated[key])
      );
      if (unchanged) return current;

      // «Håndtert» kvitterer for et varsel. updatedAt skal fortsatt vise når oppdraget ble endret fra felt.
      if (!acknowledge) {
        const previousTime = Date.parse(current.updatedAt ?? '');
        const time = Number.isFinite(previousTime) ? Math.max(Date.now(), previousTime + 1) : Date.now();
        updated.updatedAt = new Date(time).toISOString();
      }
      const nextDay = { ...day, jobs: day.jobs.with(index, updated) };
      const next = { ...schedule, days: schedule.days.with(dayIndex, nextDay) };
      mkdirSync(dirname(filePath), { recursive: true });

      // Skriv til en midlertidig fil først, så en feilet lagring ikke ødelegger originalen.
      const temporary = filePath + '.tmp';
      try {
        writeFileSync(temporary, JSON.stringify(next, null, 2) + '\n');
        renameSync(temporary, filePath);
      } finally {
        rmSync(temporary, { force: true });
      }
      schedule = next;
      return updated;
    },
  };
}
