import { useApp } from '../state/AppContext';
import { JOBS, SHIFT, USER } from '../data/jobs';
import type { Job } from '../data/jobs';
import { BackLink, Button, Chip, Icon, Page } from '../components/ui';

const today = (lang: string) =>
  new Date().toLocaleDateString(lang === 'no' ? 'nb-NO' : lang, { weekday: 'long', day: 'numeric', month: 'long' });

function ShiftBanner() {
  const { t, shiftStart, paused, tab } = useApp();
  if (!shiftStart) return null;
  const since = new Date(shiftStart).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' });
  return (
    <button className={`shift-banner${paused ? ' paused' : ''}`} onClick={() => tab('shift')}>
      <span className="dot" />
      <span><b>{paused ? t('onBreak') : t('onShiftSince', { time: since })}</b><small>{paused ? t('breakSub') : t('sharingUntil', { time: SHIFT.to })}</small></span>
    </button>
  );
}

function JobRow({ job }: { job: Job }) {
  const { t, jobs, go } = useApp();
  const done = jobs[job.id]?.done;
  return (
    <button className={`job-row${done ? ' done' : ''}`} onClick={() => go({ name: 'job', jobId: job.id })}>
      <span className="job-time">{job.start}</span>
      <span className="job-text"><b>{t(job.title)}</b><small>{job.address.split(',')[0]} · {job.customer}</small></span>
      {done ? <span className="done-badge"><Icon name="check" size={16} stroke={2.6} /></span> : <Icon name="chev" size={18} color="#98A2B3" />}
    </button>
  );
}

export function HomeScreen() {
  const { t, lang, shiftStart, startShift, nextJob, jobs, go, tab } = useApp();
  const next = nextJob();
  const left = JOBS.filter(j => !jobs[j.id]?.done).length;
  const hour = new Date().getHours();

  return (
    <Page nav="home">
      <header className="greet">
        <h1>{hour < 11 ? t('goodMorning', { name: USER.firstName }) : t('goodDay', { name: USER.firstName })}</h1>
        <p className="muted cap">{today(lang)} · {shiftStart ? t('jobsLeft', { n: left }) : t('jobsToday', { n: JOBS.length })}</p>
      </header>

      {!shiftStart && (
        <section className="start-card">
          <div className="row-10"><Icon name="clock" color="#9A6408" /><div><b>{t('shiftToday', { from: SHIFT.from, to: SHIFT.to })}</b><p className="small">{t('shiftOnlyDuring')}</p></div></div>
          <Button icon="play" onClick={startShift}>{t('startShift')}</Button>
        </section>
      )}

      <ShiftBanner />

      {shiftStart && next && (
        <section className="next-card">
          <div className="next-top"><span>{t('next')} · {next.start}</span><span className="pill">{t('minAway', { n: next.minutesAway })}</span></div>
          <h2>{t(next.title)}</h2>
          <p>{next.address.split(',')[0]} · {next.customer}</p>
          <div className="next-actions">
            <button className="na-main" onClick={() => go({ name: 'navigate', jobId: next.id })}><Icon name="nav" size={17} stroke={2.2} />{t('drive')}</button>
            <button onClick={() => go({ name: 'call', jobId: next.id })}><Icon name="phone" size={17} stroke={2.2} />{t('call')}</button>
            <button onClick={() => go({ name: 'job', jobId: next.id })}><Icon name="chev" size={17} stroke={2.2} />{t('open')}</button>
          </div>
        </section>
      )}
      {shiftStart && !next && <div className="card center">{t('allDone')}</div>}

      <div className="section-head"><span>{shiftStart ? t('restOfDay') : t('todaysJobs')}</span><button className="link" onClick={() => tab('map')}>{t('seeMap')}</button></div>
      <div className="stack-8">
        {JOBS.filter(j => !(shiftStart && next && j.id === next.id)).map(j => <JobRow key={j.id} job={j} />)}
      </div>
    </Page>
  );
}

export function JobScreen({ jobId }: { jobId: string }) {
  const { t, back, go, jobs } = useApp();
  const job = JOBS.find(j => j.id === jobId)!;
  const st = jobs[jobId];
  return (
    <Page nav="home">
      <BackLink label={t('jobsBack')} onClick={back} />
      <div className="row-6 wrap">
        <Chip>{job.start}–{job.end}</Chip>
        {st?.done ? <Chip tone="green" icon="check">{t('statusDone')}</Chip> : <Chip tone="amber">{t(job.type)}</Chip>}
        {st?.photos ? <Chip tone="grey" icon="cam">{t('photosAttached', { n: st.photos })}</Chip> : null}
      </div>
      <h1>{t(job.title)}</h1>
      <div className="info-card">
        <div className="info-row"><Icon name="pin" color="var(--pr)" /><div><small>{t('address')}</small><b>{job.address}</b></div></div>
        <div className="info-row"><Icon name="user" color="var(--pr)" /><div><small>{t('customer')}</small><b>{job.customer} · {job.phone}</b></div></div>
        <div className="info-row"><Icon name="msg" color="var(--pr)" /><div><small>{t('fromOffice')}</small><b>{st?.done && st.regSeconds ? `${t('registeredAt', { time: st.doneAt ?? '', n: st.regSeconds })} ` : ''}{st?.result ?? t(job.note)}</b></div></div>
      </div>
      <div className="row-10">
        <Button icon="nav" onClick={() => go({ name: 'navigate', jobId })}>{t('drive')}</Button>
        <Button icon="phone" variant="secondary" onClick={() => go({ name: 'call', jobId })}>{t('call')}</Button>
      </div>
      <div className="section-head"><span>{t('registerJob')}</span></div>
      <div className="reg-grid">
        <button className="reg-btn main" onClick={() => go({ name: 'voice', jobId })}><Icon name="mic" size={24} />{t('speak')}</button>
        <button className="reg-btn" onClick={() => go({ name: 'review', jobId, startedAt: Date.now() })}><Icon name="edit" size={24} />{t('write')}</button>
        <button className="reg-btn" onClick={() => go({ name: 'camera', jobId })}><Icon name="cam" size={24} />{t('photo')}</button>
      </div>
      <p className="small muted">{t('tipCommand')}</p>
    </Page>
  );
}
