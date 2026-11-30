import { useEffect, useState } from 'react';
import { useApp } from '../state/AppContext';
import { JOBS, SHIFT } from '../data/jobs';
import { BackLink, Button, Icon, Page } from '../components/ui';

const ME = { x: 175, y: 610 };

// Enkelt, tegnet kart (ingen ekte kartdata eller sporing i prototypen)
export function MapCanvas({ routeTo, showMe = true, dim = false }: { routeTo?: string; showMe?: boolean; dim?: boolean }) {
  const { jobs } = useApp();
  const target = JOBS.find(j => j.id === routeTo);
  const route = target ? `M${ME.x} ${ME.y} L${ME.x + 3} 515 L215 512 L215 ${target.pin.y + 50} L${target.pin.x} ${target.pin.y + 48} L${target.pin.x} ${target.pin.y}` : '';
  return (
    <svg className="map-canvas" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="390" height="844" fill="#EEF1EC" />
      <path d="M-10 690 C80 650 160 720 260 680 S380 640 400 660 L400 860 L-10 860Z" fill="#CFE2EC" />
      <rect x="250" y="120" width="120" height="90" rx="14" fill="#DCEBD5" /><rect x="20" y="390" width="90" height="110" rx="14" fill="#DCEBD5" />
      <g fill="#E3E6E1"><rect x="30" y="130" width="70" height="80" rx="6" /><rect x="120" y="130" width="90" height="60" rx="6" /><rect x="130" y="390" width="70" height="70" rx="6" /><rect x="230" y="540" width="120" height="70" rx="6" /><rect x="30" y="300" width="60" height="60" rx="6" /><rect x="260" y="250" width="100" height="40" rx="6" /></g>
      <g stroke="#fff" strokeWidth="16" fill="none" strokeLinecap="round"><path d="M-10 230 L400 200" /><path d="M-10 370 L400 380" /><path d="M-10 520 L400 500" /><path d="M110 -10 L150 860" /><path d="M220 -10 L215 860" /><path d="M330 -10 L360 860" /></g>
      {route && <path d={route} stroke="#0B5D6B" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      {JOBS.map((j, i) => {
        const done = jobs[j.id]?.done;
        return (
          <g key={j.id}>
            <circle cx={j.pin.x} cy={j.pin.y} r="17" fill={done ? '#98A2B3' : '#0B5D6B'} stroke="#fff" strokeWidth="3" />
            <text x={j.pin.x} y={j.pin.y + 5} fontSize="14" fontWeight="700" fill="#fff" textAnchor="middle" fontFamily="Inter, sans-serif">{done ? '✓' : i + 1}</text>
          </g>
        );
      })}
      {showMe ? (<><circle cx={ME.x} cy={ME.y} r="26" fill="#2563EB" opacity=".15" className="me-pulse" /><circle cx={ME.x} cy={ME.y} r="10" fill="#2563EB" stroke="#fff" strokeWidth="3" /></>)
        : <circle cx={ME.x} cy={ME.y} r="10" fill="#98A2B3" stroke="#fff" strokeWidth="3" opacity=".7" />}
      {dim && <rect width="390" height="844" fill="#fff" opacity=".4" />}
    </svg>
  );
}

export function MapScreen() {
  const { t, shiftStart, paused, togglePause, startShift, nextJob, go } = useApp();
  const next = nextJob() ?? JOBS[1];
  const idx = JOBS.findIndex(j => j.id === next.id) + 1;
  const sharing = !!shiftStart && !paused;
  return (
    <Page nav="map" className="map-page">
      <MapCanvas routeTo={sharing ? next.id : undefined} showMe={sharing} />
      <div className="float-card top">
        <span className={`dot ${sharing ? 'green' : 'amber'}`} />
        <div className="grow">
          <b>{!shiftStart ? t('notOnShift') : paused ? t('pausedTitle') : t('sharingFollows')}</b>
          <small>{!shiftStart ? t('notSharing') : paused ? t('pausedSub') : t('autoOff', { time: SHIFT.to })}</small>
        </div>
        {!shiftStart
          ? <button className="mini-btn primary" onClick={startShift}><Icon name="play" size={16} stroke={2.2} />{t('startShift')}</button>
          : <button className={`mini-btn ${paused ? 'primary' : ''}`} onClick={togglePause}><Icon name={paused ? 'play' : 'pause'} size={16} stroke={2.2} />{paused ? t('resume') : t('pause')}</button>}
      </div>
      <div className="float-card bottom">
        <div className="row-12">
          <span className="num-badge">{idx}</span>
          <div className="grow"><b>{t(next.title)} · {next.start}</b><small>{next.address.split(',')[0]} · {sharing ? t('distance', { min: next.minutesAway, km: next.km }) : next.customer}</small></div>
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
  const { t, back, go } = useApp();
  const job = JOBS.find(j => j.id === jobId)!;
  const eta = new Date(Date.now() + job.minutesAway * 60000).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' });
  useEffect(() => { const id = window.setTimeout(() => go({ name: 'arrived', jobId }), 6000); return () => window.clearTimeout(id); }, [go, jobId]);
  return (
    <Page className="map-page">
      <MapCanvas routeTo={jobId} />
      <div className="nav-instruction"><Icon name="turn" size={34} color="#fff" stroke={2.4} /><div><b>300 m</b><span>{t('navTurn', { street: job.street })}</span></div></div>
      <div className="sheet">
        <div><b className="big">{t('distance', { min: job.minutesAway, km: job.km })}</b><small>{t('navEta', { time: eta, address: job.address.split(',')[0] })}</small></div>
        <button className="end-btn" onClick={back}>{t('end')}</button>
      </div>
    </Page>
  );
}

export function ArrivedScreen({ jobId }: { jobId: string }) {
  const { t, go, reset } = useApp();
  const job = JOBS.find(j => j.id === jobId)!;
  return (
    <Page className="map-page">
      <MapCanvas dim />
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
  useEffect(() => { const id = window.setInterval(() => setSec(s => s + 1), 1000); return () => window.clearInterval(id); }, []);
  const connected = sec >= 3;
  return (
    <div className="page call-page">
      <BackLink label={t('back')} onClick={back} />
      <div className="call-body">
        <div className="avatar xl">{job.initials}</div>
        <h1>{job.customer}</h1>
        <p>{connected ? `${String(Math.floor((sec - 3) / 60)).padStart(2, '0')}:${String((sec - 3) % 60).padStart(2, '0')}` : t('calling')} · {job.phone}</p>
      </div>
      <div className="call-actions">
        <button className="hangup" onClick={back} aria-label={t('hangUp')}><span style={{ transform: 'rotate(135deg)', display: 'flex' }}><Icon name="phone" size={30} color="#fff" stroke={2.2} /></span></button>
        <span>{t('hangUp')}</span>
      </div>
    </div>
  );
}
