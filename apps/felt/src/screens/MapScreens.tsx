import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../state/AppContext';
import { JOBS } from '../data/jobs';
import { JobMap, distanceMeters, formatDistance, useLiveLocation } from '../geo';
import type { LocationFix } from '../geo';
import { BackLink, Button, Icon, Page } from '../components/ui';

function useDoneById() {
  const { jobs } = useApp();
  return useMemo(
    () => Object.fromEntries(Object.entries(jobs).map(([id, j]) => [id, !!j.done])),
    [jobs],
  );
}

export function MapScreen() {
  const { t, loggedIn, shiftStart, paused, positionEnabled, togglePause, startShift, nextJob, go } = useApp();
  const doneById = useDoneById();
  const next = nextJob() ?? JOBS[1];
  const idx = JOBS.findIndex(j => j.id === next.id) + 1;
  const onShift = !!shiftStart;
  const showPosition = loggedIn && onShift && positionEnabled;
  const sharing = showPosition && !paused;

  // GPS mens posisjon deles. Vi husker siste fix, så grå prikk blir stående i pause.
  const { fix, address, error, locating, retry } = useLiveLocation(sharing);
  const [lastFix, setLastFix] = useState<LocationFix | null>(null);
  useEffect(() => {
    if (fix) setLastFix(fix);
  }, [fix]);
  // Behold siste punkt i en vanlig pause, men fjern det hvis posisjon slås av.
  useEffect(() => {
    if (!showPosition) setLastFix(null);
  }, [showPosition]);

  const meFix = sharing ? fix : showPosition ? lastFix : null;
  const hasLive = !!meFix;

  const liveAway = hasLive
    ? t('liveDistance', { dist: formatDistance(distanceMeters(meFix.point, next.coords)) })
    : t('distance', { min: next.minutesAway, km: next.km });

  // undertekst i statuskortet
  let statusSub = t('notSharing');
  if (!positionEnabled) statusSub = t('settingsPositionOff');
  else if (onShift && paused) statusSub = t('pausedSub');
  else if (sharing && locating) statusSub = t('locating');
  else if (sharing && hasLive && address) statusSub = t('nearAddress', { address: address.label });
  else if (sharing && error === 'denied') statusSub = t('locationDenied');
  else if (sharing && error) statusSub = t('locationDemo');
  else if (sharing) statusSub = t('autoOff');

  return (
    <Page nav="map" className="map-page">
      <JobMap
        routeTo={sharing ? next.id : undefined}
        doneById={doneById}
        meFix={meFix}
        // Grå prikk i pause. Skjul den helt når brukeren slår av posisjon.
        showMe={showPosition}
        meActive={sharing}
        focusLive={sharing && !!fix}
      />

      <div className="float-card top">
        <span className={`dot ${sharing ? 'green' : 'amber'}`} />
        <div className="grow">
          <b>{!shiftStart ? t('notOnShift') : paused ? t('pausedTitle') : sharing ? t('sharingFollows') : t('shiftTitle')}</b>
          <small>{statusSub}</small>
          {/* «Prøv igjen» hvis GPS feilet mens man er på vakt */}
          {sharing && error && !locating ? (
            <button type="button" className="gps-retry-link" onClick={retry}>
              {t('gpsRetry')}
            </button>
          ) : null}
        </div>
        {!shiftStart
          ? <button className="mini-btn primary" onClick={startShift}><Icon name="play" size={16} stroke={2.2} />{t('startShift')}</button>
          : <button className={`mini-btn ${paused ? 'primary' : ''}`} onClick={togglePause}><Icon name={paused ? 'play' : 'pause'} size={16} stroke={2.2} />{paused ? t('resume') : t('pause')}</button>}
      </div>

      <div className="float-card bottom">
        <div className="row-12">
          <span className="num-badge">{idx}</span>
          <div className="grow">
            <b>{t(next.title)} · {next.start}</b>
            <small>{next.address.split(',')[0]} · {sharing ? liveAway : next.customer}</small>
          </div>
        </div>
        <div className="row-10">
          <Button icon="nav" onClick={() => go({ name: 'navigate', jobId: next.id })}>{t('directions')}</Button>
          <Button icon="phone" variant="secondary" full={false} onClick={() => go({ name: 'call', jobId: next.id })}>{t('call')}</Button>
        </div>
      </div>
    </Page>
  );
}

export function NavigateScreen({ jobId }: { jobId: string }) {
  const { t, back, go, loggedIn, shiftStart, paused, positionEnabled } = useApp();
  const doneById = useDoneById();
  const job = JOBS.find(j => j.id === jobId)!;
  const tracking = loggedIn && Boolean(shiftStart) && !paused && positionEnabled;
  const { fix } = useLiveLocation(tracking);
  const meters = fix
    ? distanceMeters(fix.point, job.coords)
    : job.minutesAway * 80;
  const etaMin = Math.max(1, Math.round(meters / 80));
  const eta = new Date(Date.now() + etaMin * 60000).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' });

  // demo: "framme" etter noen sekunder (ikke ekte navigasjon)
  useEffect(() => {
    const id = window.setTimeout(() => go({ name: 'arrived', jobId }), 6000);
    return () => window.clearTimeout(id);
  }, [go, jobId]);

  return (
    <Page className="map-page">
      <JobMap
        routeTo={tracking ? jobId : undefined}
        doneById={doneById}
        meFix={fix}
        showMe={tracking}
        meActive={tracking}
        focusLive={!!fix}
      />
      <div className="nav-instruction">
        <Icon name="turn" size={34} color="#fff" stroke={2.4} />
        <div>
          <b>{formatDistance(meters)}</b>
          <span>{t('navTurn', { street: job.street })}</span>
        </div>
      </div>
      <div className="sheet">
        <div>
          <b className="big">
            {fix
              ? t('liveDistance', { dist: formatDistance(meters) })
              : t('distance', { min: job.minutesAway, km: job.km })}
          </b>
          <small>{t('navEta', { time: eta, address: job.address.split(',')[0] })}</small>
        </div>
        <button className="end-btn" onClick={back}>{t('end')}</button>
      </div>
    </Page>
  );
}

export function ArrivedScreen({ jobId }: { jobId: string }) {
  const { t, go, reset } = useApp();
  const doneById = useDoneById();
  const job = JOBS.find(j => j.id === jobId)!;
  return (
    <Page className="map-page">
      <JobMap dim doneById={doneById} />
      <div className="sheet col">
        <div className="ok-circle"><Icon name="check" size={30} stroke={2.6} /></div>
        <h2>{t('arrived')}</h2>
        <p className="muted center">{t('arrivedSub', { address: job.address.split(',')[0], job: t(job.title), customer: job.customer })}</p>
        <Button icon="mic" onClick={() => go({ name: 'voice', jobId })}>{t('speak')}</Button>
        <Button icon="phone" variant="secondary" onClick={() => go({ name: 'call', jobId })}>{t('callCustomer')}</Button>
        <Button variant="ghost" onClick={() => { reset({ name: 'home' }); go({ name: 'job', jobId }); }}>{t('seeJob')}</Button>
      </div>
    </Page>
  );
}

export function CallScreen({ jobId }: { jobId: string }) {
  const { t, back } = useApp();
  const job = JOBS.find(j => j.id === jobId)!;
  const [sec, setSec] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setSec(s => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);
  const connected = sec >= 3;
  return (
    <div className="page call-page">
      <BackLink label={t('back')} onClick={back} />
      <div className="call-body">
        <div className="avatar xl">{job.initials}</div>
        <h1>{job.customer}</h1>
        <p>
          {connected
            ? `${String(Math.floor((sec - 3) / 60)).padStart(2, '0')}:${String((sec - 3) % 60).padStart(2, '0')}`
            : t('calling')}
          {' · '}
          {job.phone}
        </p>
      </div>
      <div className="call-actions">
        <button className="hangup" onClick={back} aria-label={t('hangUp')}>
          <span style={{ transform: 'rotate(135deg)', display: 'flex' }}>
            <Icon name="phone" size={30} color="#fff" stroke={2.2} />
          </span>
        </button>
        <span>{t('hangUp')}</span>
      </div>
    </div>
  );
}
