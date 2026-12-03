import { Badge } from '../../components/Badge';
import { getUrgentJobs, type OfficeJob } from './jobView';
import type { DayDirection } from '../overview/DateNavigation';

export type JobFilter = 'all' | 'in_progress' | 'urgent' | 'completed';

const filters: { id: JobFilter; label: string }[] = [
  { id: 'all', label: 'Alle' },
  { id: 'in_progress', label: 'Pågår' },
  { id: 'urgent', label: 'Haster' },
  { id: 'completed', label: 'Fullført' },
];

export function JobsTable({ date, direction, jobs, filter, query, showRegistration, onFilter, onSearch, onToggleRegistration, onOpen }: {
  date: string;
  direction?: DayDirection;
  jobs: OfficeJob[];
  filter: JobFilter;
  query: string;
  showRegistration: boolean;
  onFilter: (filter: JobFilter) => void;
  onSearch: (query: string) => void;
  onToggleRegistration: () => void;
  onOpen: (id: string) => void;
}) {
  const search = query.trim().toLocaleLowerCase('nb-NO');
  const filtered = filter === 'urgent' ? getUrgentJobs(jobs) : jobs;
  const visible = filtered.filter(job => {
    if ((filter === 'in_progress' || filter === 'completed') && job.status !== filter) return false;
    return !search || [job.displayTitle, job.address, job.customer, job.assignedTo].some(
      text => text.toLocaleLowerCase('nb-NO').includes(search),
    );
  });

  return (
    <section id="job-results" className="panel table-panel" aria-labelledby="jobs-title">
      <div className="table-toolbar">
        <div className="table-topline">
          <div className="panel-heading">
            <h2 id="jobs-title">Oppdrag</h2>
            <span className="muted result-count" aria-live="polite">{visible.length} av {jobs.length}</span>
          </div>
          <button className="job-link table-detail-toggle" type="button"
            aria-expanded={showRegistration} aria-controls={visible.length ? 'jobs-table' : undefined}
            onClick={onToggleRegistration}>
            {showRegistration ? 'Skjul registreringer' : 'Vis registreringer'}
          </button>
        </div>
        <div className="table-controls">
          <input type="search" className="job-search" aria-label="Søk i oppdrag"
            placeholder="Søk kunde, adresse eller ansatt" value={query}
            onChange={event => onSearch(event.target.value)} />
          <div className="filters" aria-label="Filtrer oppdrag">
            {filters.map(item => (
              <button key={item.id} className="button filter-button" aria-pressed={filter === item.id}
                onClick={() => onFilter(item.id)}>{item.label}</button>
            ))}
          </div>
        </div>
      </div>
      {!visible.length ? (
        <p key={date} className="empty day-content" data-direction={direction}>
          {jobs.length ? 'Ingen oppdrag matcher søket eller filteret.' : 'Ingen oppdrag denne dagen.'}
        </p>
      ) : (
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Oppdragstabell">
          <table id="jobs-table" className={showRegistration ? 'jobs-table expanded' : 'jobs-table'}>
            <thead>
              <tr>
                {['Tid', 'Oppdrag', 'Kunde', 'Ansvarlig', 'Status'].map(label => <th key={label} scope="col">{label}</th>)}
                {showRegistration && (
                  <>
                    <th scope="col">Resultat og neste steg</th>
                    <th scope="col">Reg. tid</th>
                    <th scope="col">Bilder</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="job-results" key={date + ':' + filter} data-direction={direction}>
              {visible.map(job => (
                <tr key={job.id}>
                  <td className="job-time"><strong>{job.start}</strong><small>til {job.end}</small></td>
                  <td><button className="job-link" onClick={() => onOpen(job.id)}>{job.displayTitle}</button><small>{job.address}</small></td>
                  <td>{job.customer}</td>
                  <td>{job.assignedTo}</td>
                  <td>
                    <Badge tone={job.statusTone}>{job.displayStatus}</Badge>
                    {job.attention.followUp && <small className="urgent">Oppfølging</small>}
                  </td>
                  {showRegistration && (
                    <>
                      <td className="job-result">
                        {job.fieldNote || (job.followUp ? null : '–')}
                        {job.followUp && <small>Neste steg · {job.followUp.action}</small>}
                      </td>
                      <td className="job-time">{job.regSeconds == null ? '–' : `${job.regSeconds} sek`}</td>
                      <td>{job.photos ?? '–'}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
