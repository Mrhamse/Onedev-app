import { useCallback, useEffect, useRef, useState } from 'react';
import { ManagerPanel, type PositionAccess, type SecurityEvent } from '../features/access/ManagerPanel';
import { LoginPage } from '../features/login/LoginPage';
import type { OfficeAccount } from '../features/login/demoAccounts';
import { JobDrawer } from '../features/jobs/JobDrawer';
import type { JobFilter } from '../features/jobs/JobsTable';
import { formatClock, localScheduleTime, toOfficeJob } from '../features/jobs/jobView';
import { useJobHandling } from '../features/jobs/useJobHandling';
import { JobMap } from '../features/map/JobMap';
import type { MapSelection } from '../features/map/MapCanvas';
import { Dashboard } from '../features/overview/Dashboard';
import { DateNavigation, type DayDirection } from '../features/overview/DateNavigation';
import { demoTeamForDate } from '../features/team/demoShifts';
import { useJobs } from '../lib/useJobs';
import { Sidebar, type OfficeView } from './Sidebar';
// Felles tilgangsregler for feltappen og kontorwebben
import { can } from '@onedev/shared/roles';
// Live vaktstatus fra feltappen, så Lederinnsyn bare viser ansatte som faktisk er på vakt
import { useFieldShift } from '../lib/useFieldShift';

function Office({ account, onLogout, positionLog, securityLog, onPositionAccess }: {
  account: OfficeAccount;
  onLogout: () => void;
  positionLog: PositionAccess[];
  securityLog: SecurityEvent[];
  onPositionAccess: (entry: PositionAccess) => void;
}) {
  const [view, setView] = useState<OfficeView>('overview');
  const [filter, setFilter] = useState<JobFilter>('all');
  const [query, setQuery] = useState('');
  const [showRegistration, setShowRegistration] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>();
  const [dayDirection, setDayDirection] = useState<DayDirection>();
  const [mapSelection, setMapSelection] = useState<MapSelection>({ zoomed: false });
  const [drawer, setDrawer] = useState<{ id: string; open: boolean }>();
  const heading = useRef<HTMLHeadingElement>(null);
  const { schedule, lastSyncedAt, error, markHandled } = useJobs();
  const fieldShift = useFieldShift(__FIELD_APP_DEMO__);
  const handling = useJobHandling(job => markHandled(job, job.attention));
  const today = schedule?.date;
  const teamToday = today ? demoTeamForDate(today, today, fieldShift) : [];
  const days = schedule?.days ?? [];
  const date = days.find(day => day.date === selectedDate)?.date ?? today;
  const dayIndex = days.findIndex(day => day.date === date);
  // Demoen bruker en fast arbeidsdag og klokkeslettet i Oslo.
  const osloTime = localScheduleTime(lastSyncedAt ?? new Date());
  const localTime = today ? today + osloTime.slice(10) : osloTime;
  const allJobs = days.flatMap(day => day.jobs.map(job => toOfficeJob(job, day.date, localTime)));
  const jobs = allJobs.filter(job => job.date === date).sort((a, b) => a.start.localeCompare(b.start));
  const attentionJobs = today ? allJobs.filter(job => job.date <= today) : [];
  const selected = jobs.find(item => item.id === mapSelection.id) ?? jobs[0];

  // Vi lagrer ID-en til den åpne jobben. Panelet viser dermed nye registreringer fra felt med en gang vi henter dem.
  const drawerJob = allJobs.find(item => item.id === drawer?.id);
  const pageTitle = view === 'map' ? 'Oppdragskart' : date === today ? 'Dagens oversikt' : 'Oppdragsoversikt';
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [view]);

  function openJob(id: string) {
    setDrawer({ id, open: true });
  }

  function closeJob() {
    // Behold innholdet mens dialogen animeres ut.
    setDrawer(current => current?.open ? { ...current, open: false } : current);
  }

  const restoreFocusAfterClose = useCallback(() => {
    // En håndtert jobb kan ha forsvunnet fra lista mens panelet var åpent.
    if (document.activeElement === document.body) heading.current?.focus({ preventScroll: true });
  }, []);

  function navigate(next: OfficeView) {
    setView(next);
    setDayDirection(undefined);
    closeJob();
  }

  const selectOnMap = useCallback((id: string) => setMapSelection({ id, zoomed: true }), []);

  function selectDate(next: string) {
    if (next === date) return;
    setDayDirection(date && next < date ? 'previous' : 'next');
    setSelectedDate(next);
    setMapSelection({ zoomed: false });
  }

  function selectFilter(next: JobFilter) {
    setDayDirection(undefined);
    setFilter(next);
  }

  return (
    <div className="shell">
      <Sidebar view={view} role={account.role} onNavigate={navigate} onLogout={onLogout} />
      <main className="content">
        <header className="page-title">
          <div className="page-meta">
            {date && today && (
              <DateNavigation date={date} today={today} previous={days[dayIndex - 1]?.date}
                next={days[dayIndex + 1]?.date} onSelect={selectDate} />
            )}
            {lastSyncedAt && (
              <p className={error ? 'sync-indicator stale' : 'sync-indicator'} role="status">
                {error ? 'Sist hentet' : 'Oppdatert'} kl. {formatClock(lastSyncedAt)}
              </p>
            )}
          </div>
          <h1 ref={heading} tabIndex={-1}>{pageTitle}</h1>
        </header>

        {error && <p className="deadline" role="status">
          {schedule ? 'Mistet kontakten med API-et. Viser sist hentede oppdrag.' : 'Får ikke kontakt med oppdragsserveren.'} Prøver igjen automatisk.
        </p>}
        {!schedule && !error && <p role="status">Henter oppdrag …</p>}

        {/* Lederinnsyn (posisjon) vises bare for roller som har lov etter tilgangsmatrisen */}
        {can(account.role, 'seAnsattesPosisjon') && view === 'overview' && today && (
          <ManagerPanel viewer={account.name}
            workers={teamToday.filter(worker => worker.tracking === 'shared').map(worker => worker.name)}
            positionDisabled={teamToday.filter(worker => worker.tracking === 'disabled').map(worker => worker.name)}
            positionLog={positionLog} securityLog={securityLog} onPositionAccess={onPositionAccess} />
        )}

        {date && today && (view === 'map'
          ? <div key={date} className="day-content" data-direction={dayDirection}>
              <JobMap jobs={jobs} selected={selected} selection={mapSelection}
                onSelect={selectOnMap} onReset={() => setMapSelection({ id: mapSelection.id, zoomed: false })} onOpen={openJob} />
            </div>
          : <Dashboard date={date} direction={dayDirection} today={today} attentionJobs={attentionJobs} fieldShift={fieldShift}
              jobs={jobs} filter={filter} onFilter={selectFilter} query={query} onSearch={setQuery}
              showRegistration={showRegistration} onToggleRegistration={() => setShowRegistration(!showRegistration)}
              onOpen={openJob} handling={handling} />)}
      </main>
      {drawerJob && (
        <JobDrawer job={drawerJob} open={drawer?.open === true} onClose={closeJob}
          onAfterClose={restoreFocusAfterClose} handling={handling}
          onShowOnMap={view === 'overview' && drawerJob.address.trim() ? () => {
            navigate('map');
            selectDate(drawerJob.date);
            selectOnMap(drawerJob.id);
          } : undefined} />
      )}
    </div>
  );
}

export function App() {
  const [account, setAccount] = useState<OfficeAccount>();
  // Loggene ligger i minnet i denne fanen, også når vi bytter mellom demokontoene.
  const [securityLog, setSecurityLog] = useState<SecurityEvent[]>([]);
  const [positionLog, setPositionLog] = useState<PositionAccess[]>([]);

  function recordSecurity(kind: SecurityEvent['kind'], actor: string) {
    const entry = { at: new Date().toISOString(), kind, actor };
    setSecurityLog(log => [entry, ...log].slice(0, 50));
  }

  function signIn(nextAccount: OfficeAccount) {
    recordSecurity('login', nextAccount.name);
    setAccount(nextAccount);
  }

  if (!account) return <LoginPage onLogin={signIn} onFailedLogin={() => recordSecurity('failed-login', 'Demoinnlogging')} />;

  return (
    <Office account={account} securityLog={securityLog} positionLog={positionLog}
      onPositionAccess={entry => setPositionLog(log => [entry, ...log].slice(0, 50))}
      onLogout={() => {
        recordSecurity('logout', account.name);
        setAccount(undefined);
      }} />
  );
}
