import { useEffect, useState } from 'react';
import { createJobsApi } from '@onedev/shared/jobsApi';
import { USER } from '../data/jobs';
import { useApp } from '../state/AppContext';
import { usePreferences } from '../state/Preferences';
import { Icon } from './ui';

const apiUrl = import.meta.env.VITE_API_URL;
const api = createJobsApi(apiUrl);
const refreshMs = 5000;
type JobChanges = { added: number; changed: number };

function JobAlerts() {
  const { t } = useApp();
  const [notice, setNotice] = useState<JobChanges>();

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let dismissTimer: ReturnType<typeof setTimeout>;
    let previous: Map<string, string> | undefined;

    async function refresh() {
      try {
        const { date, jobs } = await api.list(controller.signal);
        if (controller.signal.aborted) return;
        // Feltappen og kontorwebben bruker samme demobruker i oppdragsplanen.
        const current = new Map<string, string>(jobs
          .filter(job => job.assignedTo === USER.fullName)
          .map(job => [
            `${date}/${job.id}`,
            JSON.stringify([
              job.start, job.end, job.type, job.title, job.note, job.address, job.customer, job.status,
              job.followUp?.action, job.followUp?.dueDate,
            ]),
          ] as const));

        if (previous) {
          let added = 0;
          let changed = 0;
          for (const [id, details] of current) {
            const before = previous.get(id);
            if (before === undefined) added++;
            else if (before !== details) changed++;
          }
          for (const id of previous.keys()) {
            if (!current.has(id)) changed++;
          }
          if (added || changed) {
            setNotice({ added, changed });
            clearTimeout(dismissTimer);
            dismissTimer = setTimeout(() => setNotice(undefined), 8000);
          }
        }
        previous = current;
      } catch {
        // Behold sist kjente plan hvis serveren er midlertidig utilgjengelig.
      } finally {
        if (!controller.signal.aborted) timer = setTimeout(refresh, refreshMs);
      }
    }

    void refresh();
    return () => {
      controller.abort();
      clearTimeout(timer);
      clearTimeout(dismissTimer);
    };
  }, []);

  return (
    <div className="job-alert-region" aria-live="polite">
      {notice && (
        <div className="job-alert">
          <Icon name="bell" size={20} />
          <div className="grow">
            {notice.added > 0 && <p>{t('settingsNewJobs', { count: notice.added })}</p>}
            {notice.changed > 0 && <p>{t('settingsChangedJobs', { count: notice.changed })}</p>}
          </div>
          <button type="button" aria-label={t('close')} onClick={() => setNotice(undefined)}><Icon name="x" size={20} /></button>
        </div>
      )}
    </div>
  );
}

export function FieldJobAlerts() {
  const { loggedIn, screen } = useApp();
  const { preferences } = usePreferences();
  const hasApi = apiUrl || window.location.pathname.startsWith('/felt/');
  return loggedIn && screen.name !== 'relogin' && preferences.jobAlerts && hasApi ? <JobAlerts /> : null;
}
