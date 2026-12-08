import { useEffect, useState } from 'react';
import { useApp } from '../state/AppContext';
import { JOBS, SHIFT } from '../data/jobs';
import { Button, Icon, Page } from '../components/ui';

function useNow(ms = 15000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), ms); return () => window.clearInterval(id); }, [ms]);
  return now;
}

export function ShiftScreen() {
  const { t, shiftStart, paused, positionEnabled, startShift, togglePause, endShift, go, jobs, events, avgSeconds } = useApp();
  const now = useNow();
  if (!shiftStart) {
    return (
      <Page nav="shift">
        <h1>{t('shiftTitle')}</h1>
        <section className="card-soft center-col">
          <Icon name="clock" size={36} color="var(--sub)" stroke={1.8} />
          <h2>{t('notOnShift')}</h2>
          <p className="muted center">{t('notStartedSub', { from: SHIFT.from, to: SHIFT.to })}</p>
          <Button icon="play" onClick={startShift}>{t('startShift')}</Button>
        </section>
      </Page>
    );
  }
  const mins = Math.max(0, Math.floor((now - shiftStart) / 60000));
  const since = new Date(shiftStart).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' });
  const done = JOBS.filter(j => jobs[j.id]?.done).length;
  const avg = avgSeconds();
  return (
    <Page nav="shift">
      <h1>{t('shiftTitle')}</h1>
      <section className="shift-card">
        <small>{t('onShiftSinceCaps', { time: since })}</small>
        <div className="shift-time">{t('hoursMin', { h: Math.floor(mins / 60), m: mins % 60 })}</div>
        <p>{positionEnabled ? t(paused ? 'pausedTitle' : 'autoOff') : t('settingsPositionOff')}</p>
        <div className="row-10">
          <button className="sc-btn" onClick={togglePause}><Icon name={paused ? 'play' : 'pause'} size={18} stroke={2.2} />{paused ? t('resume') : t('takeBreak')}</button>
          <button className="sc-btn light" onClick={() => { endShift(); go({ name: 'shiftEnded' }); }}>{t('endShift')}</button>
        </div>
      </section>
      <div className="row-10">
        <div className="stat"><b>{done} / {JOBS.length}</b><small>{t('jobsDoneLabel')}</small></div>
        <div className="stat"><b>{avg != null ? `${avg} ${t('sec')}` : t('noAvg')}</b><small>{t('avgReg')}</small></div>
      </div>
      <div className="section-head"><span>{t('today')}</span></div>
      <div className="timeline">
        {events.length === 0 && <div className="tl-row muted">–</div>}
        {events.map((e, i) => {
          const job = JOBS.find(j => j.id === e.vars?.jobId);
          return <div key={i} className="tl-row"><span>{e.time}</span><p>{t(e.key, job ? { ...e.vars, job: t(job.title) } : e.vars)}</p></div>;
        })}
      </div>
    </Page>
  );
}

export function ShiftEndedScreen() {
  const { t, shiftEndedSummary, reset } = useApp();
  const s = shiftEndedSummary ?? { minutes: 0, done: 0, avg: null };
  return (
    <Page bottom={<Button onClick={() => reset({ name: 'home' })}>{t('doneForToday')}</Button>}>
      <div className="center-col pt-80">
        <div className="ok-circle xl"><Icon name="check" size={46} stroke={2.6} /></div>
        <h1 className="center">{t('shiftEnded')}</h1>
        <div className="info"><Icon name="shield" size={20} color="var(--pr)" />{t('positionOffAuto')}</div>
        <div className="row-10 full">
          <div className="stat"><b>{t('hoursMin', { h: Math.floor(s.minutes / 60), m: s.minutes % 60 })}</b><small>{t('onShiftShort')}</small></div>
          <div className="stat"><b>{s.done} / {JOBS.length}</b><small>{t('jobsShort')}</small></div>
          <div className="stat"><b>{s.avg != null ? `${s.avg} ${t('sec')}` : t('noAvg')}</b><small>{t('avgShort')}</small></div>
        </div>
      </div>
    </Page>
  );
}
