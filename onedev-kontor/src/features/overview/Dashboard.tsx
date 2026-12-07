import type { ComponentProps } from 'react';
import { JobsTable, type JobFilter } from '../jobs/JobsTable';
import { formatTimestamp, getUrgentJobs, type OfficeJob } from '../jobs/jobView';
import type { JobHandling } from '../jobs/useJobHandling';
import { demoTeamForDate } from '../team/demoShifts';
import { TeamStatus } from '../team/TeamStatus';
import { UrgentJobs } from './UrgentJobs';
// Live vaktstatus fra feltappen når appene er koblet
import { useFieldShift } from '../../lib/useFieldShift';

export function Dashboard({ handling, attentionJobs, today, ...tableProps }: ComponentProps<typeof JobsTable> & {
  handling: JobHandling;
  attentionJobs: OfficeJob[];
  today: string;
}) {
  const { date, jobs, filter, onFilter, onOpen } = tableProps;
  const isToday = date === today;
  const fieldShift = useFieldShift(__FIELD_APP_DEMO__);
  const team = demoTeamForDate(date, today, fieldShift);
  const shiftCount = team.filter(worker => worker.shift).length;
  const urgent = getUrgentJobs(attentionJobs);
  const urgentToday = jobs.filter(job => job.attention.late || job.attention.followUp).length;
  const completed = jobs.filter(job => job.status === 'completed');
  const times = completed.flatMap(job => job.regSeconds == null ? [] : [job.regSeconds]);
  const average = times.length ? times.reduce((sum, time) => sum + time, 0) / times.length : null;
  const averageLabel = average === null ? '–' : `${average.toLocaleString('nb-NO', { maximumFractionDigits: 1 })} sek`;
  const activity = jobs
    .flatMap(job => job.updatedAt ? [{ job, time: job.updatedAt }] : [])
    .sort((a, b) => b.time.localeCompare(a.time))
    .slice(0, 3);
  const filterCards: { label: string; count: string | number; value: JobFilter }[] = [
    { label: 'Fullført', count: `${completed.length} / ${jobs.length}`, value: 'completed' },
    { label: 'Pågår', count: jobs.filter(job => job.status === 'in_progress').length, value: 'in_progress' },
    { label: 'Haster', count: urgentToday, value: 'urgent' },
  ];

  return (
    <>
      <section className="stats" aria-label="Nøkkeltall">
        {filterCards.map(({ label, count, value }) => (
          <button className="panel stat stat-filter" key={value} type="button"
            aria-pressed={filter === value} aria-controls="job-results"
            aria-label={`Filtrer oppdrag: ${label} (${count})`}
            onClick={() => onFilter(filter === value ? 'all' : value)}>
            <span className="stat-label">{label}</span>
            <strong className={value === 'urgent' && urgentToday > 0 ? 'urgent' : undefined}>{count}</strong>
            {value === 'urgent' && <small>Valgt dag</small>}
            <span className="stat-arrow" aria-hidden="true">→</span>
          </button>
        ))}
        <div className="panel stat">
          <span className="stat-label">Snitt registrering</span>
          <strong>{averageLabel}</strong>
          <small>Mål under 30 sek</small>
        </div>
        <div className="panel stat">
          <span className="stat-label">{isToday ? 'Ansatte på vakt' : 'Ansatte med vakt'}</span>
          <strong>{team.length ? shiftCount : '–'}</strong>
          <small>Demoplan</small>
        </div>
      </section>
      <div className={tableProps.showRegistration ? 'workspace-grid dashboard-main expanded' : 'workspace-grid dashboard-main'}>
        <JobsTable {...tableProps} />
        <UrgentJobs jobs={urgent} onOpen={onOpen} handling={handling} />
      </div>
      <div className="workspace-grid dashboard-secondary">
        <TeamStatus team={team} />
        <details className="panel disclosure activity">
          <summary>Siste fra felt</summary>
          {!activity.length && <p className="muted">Ingen oppdateringer ennå.</p>}
          <ul>
            {activity.map(({ job, time }) => (
              <li key={job.id}>
                <time dateTime={time}>{formatTimestamp(time)}</time>
                <button className="job-link" onClick={() => onOpen(job.id)}>{job.displayTitle}</button>
                <small>{job.displayStatus} · {job.assignedTo}</small>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </>
  );
}
