import { useRef } from 'react';
import { Badge } from '../../components/Badge';
import { formatDate, type OfficeJob } from '../jobs/jobView';
import type { JobHandling } from '../jobs/useJobHandling';

export function UrgentJobs({ jobs, onOpen, handling }: {
  jobs: OfficeJob[];
  onOpen: (id: string) => void;
  handling: JobHandling;
}) {
  const { savingId, notice } = handling;
  const heading = useRef<HTMLHeadingElement>(null);
  const message = notice?.kind === 'success' && jobs.some(job => job.id === notice.jobId) ? undefined : notice;

  async function handle(job: OfficeJob) {
    if (await handling.handle(job)) {
      heading.current?.focus({ preventScroll: true });
    }
  }

  return (
    <section className="panel urgent-panel" aria-labelledby="urgent-title">
      <div className="panel-heading">
        <h2 ref={heading} tabIndex={-1} id="urgent-title">Haster</h2>
        <Badge tone="warning">{jobs.length}</Badge>
      </div>
      <p className="urgent-scope muted">I dag og tidligere</p>
      {!jobs.length && <p className="empty">Ingenting haster akkurat nå.</p>}
      <ul className="urgent-list">
        {jobs.map(job => (
          <li key={job.id} className="urgent-item">
            <div className="urgent-copy">
              <div className="status-badges">
                {job.attention.late && <Badge tone="danger">Forsinket</Badge>}
                {job.attention.followUp && <Badge tone="warning">Oppfølging</Badge>}
              </div>
              <button className="job-link" onClick={() => onOpen(job.id)}>{job.displayTitle}</button>
              <small><time dateTime={job.date}>{formatDate(job.date)}</time> · {job.customer}</small>
              {job.attention.late && <p>Planlagt ferdig kl. {job.end}</p>}
              {job.attention.followUp && job.followUp && (
                <p>{job.followUp.action}{job.followUp.dueDate && <small>Frist {formatDate(job.followUp.dueDate)}</small>}</p>
              )}
            </div>
            <button className="button" aria-label={`Håndtert – ${job.displayTitle}`}
              onClick={() => void handle(job)} disabled={savingId !== undefined}>
              {savingId === job.id ? 'Lagrer …' : 'Håndtert'}
            </button>
          </li>
        ))}
      </ul>
      <p className="handling-message" data-kind={message?.kind} role="status">{message?.text}</p>
    </section>
  );
}
