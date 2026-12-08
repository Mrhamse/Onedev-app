import { useRef, useState } from 'react';
import type { OfficeJob } from './jobView';

export function useJobHandling(save: (job: OfficeJob) => Promise<void>) {
  const inFlight = useRef(false);
  const [savingId, setSavingId] = useState<string>();
  const [notice, setNotice] = useState<{ jobId: string; kind: 'success' | 'error'; text: string }>();

  async function handle(job: OfficeJob) {
    if (inFlight.current) return false;
    inFlight.current = true;
    setSavingId(job.id);
    setNotice(undefined);
    try {
      await save(job);
      setNotice({ jobId: job.id, kind: 'success', text: `${job.displayTitle} er håndtert.` });
      return true;
    } catch (error) {
      setNotice({
        jobId: job.id,
        kind: 'error',
        text: error instanceof Error ? error.message : 'Kunne ikke lagre. Prøv igjen.',
      });
      return false;
    } finally {
      inFlight.current = false;
      setSavingId(undefined);
    }
  }

  return { handle, savingId, notice };
}

export type JobHandling = ReturnType<typeof useJobHandling>;
