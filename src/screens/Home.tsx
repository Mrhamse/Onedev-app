import { useState } from 'react';
import { useApp } from '../state/AppContext';
import { JOBS, SHIFT, USER } from '../data/jobs';
import type { Job } from '../data/jobs';
import { TEAM_JOBS, userById } from '../data/users';
// Felles tilgangsregler for feltappen og kontorwebben
import { can } from '../../onedev-kontor/shared/roles';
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
      <span><b>{paused ? t('onBreak') : t('onShiftSince', { time: since })}</b><small>{paused ? t('breakSub') : t('sharingUntil')}</small></span>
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
  const { t, lang, shiftStart, startShift, nextJob, jobs, go, tab, user, role } = useApp();
  const next = nextJob();
  const left = JOBS.filter(j => !jobs[j.id]?.done).length;
  const hour = new Date().getHours();

  // Tilgang per rolle: vis bare oppdrag brukeren har lov til å se.
  // Egne oppdrag, eller alle hvis rollen har «seAlleOppdrag» (leder).
  const visible = JOBS.filter(j => j.assignedTo === user.id || can(role, 'seAlleOppdrag'));

  // Åpne oppdrag: de som ikke er ferdige. Når vakta er startet, ligger neste
  // oppdrag i et eget kort øverst, og da tar vi det ikke med i lista også.
  const openList = visible.filter(j => !jobs[j.id]?.done && !(shiftStart && next && j.id === next.id));
  // Fullførte oppdrag vises i en egen liste, så brukeren ser at registreringen er lagret.
  const doneList = visible.filter(j => jobs[j.id]?.done);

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

      {/* Liste 1: åpne oppdrag. Etter vaktstart heter den «Resten av dagen» som før. */}
      <div className="section-head"><span>{shiftStart ? t('restOfDay') : t('openJobs', { n: openList.length })}</span><button className="link" onClick={() => tab('map')}>{t('seeMap')}</button></div>
      <div className="stack-8">
        {openList.map(j => <JobRow key={j.id} job={j} />)}
      </div>

      {/* Liste 2: fullførte oppdrag. Vises bare når minst ett oppdrag er ferdig. */}
      {doneList.length > 0 && (
        <>
          <div className="section-head"><span>{t('doneJobs', { n: doneList.length })}</span></div>
          <div className="stack-8">
            {doneList.map(j => <JobRow key={j.id} job={j} />)}
          </div>
        </>
      )}

      {/* Liste 3: teamets oppdrag. Bare for roller med «seAlleOppdrag» (leder).
          Viser med vilje bare tid, oppdrag, ansatt og status: ingen kunde,
          adresse, notater eller bilder (dataminimering etter GDPR).
          Radene kan ikke åpnes, så lederen kommer ikke videre inn i detaljene. */}
      {can(role, 'seAlleOppdrag') && (
        <>
          <div className="section-head"><span>{t('teamJobs')}</span></div>
          <div className="stack-8">
            {TEAM_JOBS.map(tj => (
              <div key={tj.id} className={`job-row${tj.done ? ' done' : ''}`}>
                <span className="job-time">{tj.start}</span>
                <span className="job-text"><b>{t(tj.title)}</b><small>{t('assignedTo', { name: userById(tj.assignedTo).name })}</small></span>
                {tj.done && <span className="done-badge"><Icon name="check" size={16} stroke={2.6} /></span>}
              </div>
            ))}
          </div>
        </>
      )}
    </Page>
  );
}

export function JobScreen({ jobId }: { jobId: string }) {
  const { t, back, go, reset, jobs, markDone, undoDone, showToast, user, role } = useApp();
  const job = JOBS.find(j => j.id === jobId)!;
  const st = jobs[jobId];

  // Tilgang per rolle: sjekk tilgang også når oppdraget åpnes, ikke bare i lista.
  // Å skjule en lenke er ikke nok; sjekken må skje der dataene vises.
  const allowed = job.assignedTo === user.id || can(role, 'seAlleOppdrag');

  // Tidspunktet oppdraget ble åpnet. Vi bruker det til å måle hvor lang tid
  // registreringen tar (sprintmålet er under 30 sekunder).
  // useState med en funksjon gjør at verdien bare settes én gang, når skjermen åpnes.
  const [openedAt] = useState(() => Date.now());

  // «Fullført» med ett trykk: lagrer jobben som ferdig, går tilbake til Hjem og
  // viser et varsel med «Angre» i 8 sekunder, så et feiltrykk er lett å rette.
  const complete = () => {
    const sec = Math.round((Date.now() - openedAt) / 1000);
    markDone(jobId, { regSeconds: sec }); // lagres i localStorage via AppContext
    reset({ name: 'home' });
    showToast({ text: t('registeredIn', { n: sec }), undo: () => undoDone(jobId) }, 8000);
  };

  // Ingen tilgang: vis en melding i stedet for kunde, adresse og notater.
  // (Ligger etter useState, fordi React krever at hooks kalles i samme rekkefølge hver gang.)
  if (!allowed) {
    return (
      <Page nav="home">
        <BackLink label={t('jobsBack')} onClick={back} />
        <div className="card center">{t('noAccess')}</div>
      </Page>
    );
  }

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
      {/* Er jobben lagret, viser vi når den ble lagret og en Angre-knapp.
          Ellers viser vi den store Fullført-knappen. Den ligger øverst i seksjonen,
          fordi den faste bunnmenyen dekker den nederste delen av skjermen. */}
      {st?.done ? (
        <>
          <div className="info"><Icon name="check" size={18} color="var(--ok)" stroke={2.4} />{t('savedAt', { time: st.doneAt ?? '' })}</div>
          <Button variant="ghost" onClick={() => undoDone(jobId)}>{t('undo')}</Button>
        </>
      ) : (
        <Button icon="check" onClick={complete}>{t('markDoneBtn')}</Button>
      )}
      <div className="reg-grid">
        <button className="reg-btn main" onClick={() => go({ name: 'voice', jobId })}><Icon name="mic" size={24} />{t('speak')}</button>
        <button className="reg-btn" onClick={() => go({ name: 'review', jobId, startedAt: Date.now() })}><Icon name="edit" size={24} />{t('write')}</button>
        <button className="reg-btn" onClick={() => go({ name: 'camera', jobId })}><Icon name="cam" size={24} />{t('photo')}</button>
      </div>
      <p className="small muted">{t('tipCommand')}</p>
    </Page>
  );
}
