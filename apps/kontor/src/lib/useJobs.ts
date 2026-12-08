import { useEffect, useRef, useState } from 'react';
import { createJobsApi } from '@onedev/shared/jobsApi';
import type { JobAttention, JobSchedule, SharedJob } from '@onedev/shared/jobContract';
import { useFieldDemo } from './useFieldDemo';

const api = createJobsApi(import.meta.env.VITE_API_URL);
const intervalMs = 2000;

export function useJobs() {
  const [schedule, setSchedule] = useState<JobSchedule>();
  const [lastSyncedAt, setLastSyncedAt] = useState<Date>();
  const [error, setError] = useState(false);
  const readVersion = useRef(0);
  const fieldDemo = useFieldDemo(schedule, __FIELD_APP_DEMO__);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    async function refresh() {
      const version = readVersion.current;
      try {
        const next = await api.schedule(controller.signal);
        if (!controller.signal.aborted) {
          if (version === readVersion.current) setSchedule(next);
          setLastSyncedAt(new Date());
          setError(false);
        }
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        // Vent til forrige kall er ferdig før vi starter det neste.
        if (!controller.signal.aborted) timer = setTimeout(refresh, intervalMs);
      }
    }

    void refresh();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, []);

  async function markHandled(job: SharedJob, attention: JobAttention) {
    if (fieldDemo.markHandled?.(job.id, attention)) return;
    const saved = await api.update(job.id, {
      acknowledge: { ...attention, expectedUpdatedAt: job.updatedAt },
    });
    // Hvis et gammelt svar kommer etter lagring, hopper vi over det så «Håndtert» ikke forsvinner igjen.
    readVersion.current += 1;
    setSchedule(current => current && ({
      ...current,
      days: current.days.map(day => ({
        ...day,
        jobs: day.jobs.map(item =>
          item.id === saved.id && item.updatedAt === saved.updatedAt ? saved : item
        ),
      })),
    }));
  }

  return { schedule: fieldDemo.schedule, lastSyncedAt, error, markHandled };
}
