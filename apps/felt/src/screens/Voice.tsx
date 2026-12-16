import { useEffect, useRef, useState } from 'react';
import { useApp } from '../state/AppContext';
import { LANGS, voiceWords } from '../i18n/translations';
import type { Lang } from '../i18n/translations';
import { JOBS } from '../data/jobs';
import { BackLink, Button, Chip, Icon, Page } from '../components/ui';
import { can } from '@onedev/shared/roles';
import { matchCommand, nextJobAfter } from '../voice/commands';
import type { Intent } from '../voice/commands';
import { fill, voiceText } from '../voice/texts';
import { feedbackEnabled, setFeedbackEnabled, speak, stopSpeaking, useSpeechRecognition } from '../voice/useSpeech';
import type { SpeechError } from '../voice/useSpeech';

const speechLangOf = (lang: Lang) => LANGS.find(l => l.code === lang)?.speech ?? 'nb-NO';

// Deler opp det brukeren sa i resultat og neste steg
export function parseSpeech(text: string, lang: Lang) {
  const lower = text.toLowerCase();
  for (const w of voiceWords[lang].nextStep) {
    const i = lower.indexOf(w);
    if (i >= 0) return { result: text.slice(0, i).trim().replace(/[.,]$/, ''), nextStep: text.slice(i + w.length).replace(/^[:\s]+/, '').trim().replace(/\.$/, '') };
  }
  return { result: text.trim(), nextStep: '' };
}

// Sikkerhetssak 8: samme grenser som serveren til kontorwebben (apps/kontor/server/jobValidation.mjs),
// så en registrering ikke blir avvist når feltappen og kontorwebben kobles sammen.
const MAX_NOTE = 2000; // feltnotat / resultat
const MAX_FOLLOW_UP = 200; // oppfølging / neste steg

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const errorText = (e: SpeechError, vt: ReturnType<typeof voiceText>) =>
  e === 'not-allowed' ? vt.errNotAllowed : e === 'no-mic' ? vt.errNoMic : e === 'network' ? vt.errNetwork : vt.errOther;

export function VoiceScreen({ jobId }: { jobId: string }) {
  const { t, lang, back, go, jobs, user, role } = useApp();
  const job = JOBS.find(j => j.id === jobId)!;
  const vt = voiceText(lang);
  const speechLang = speechLangOf(lang);
  const { supported, text, finalText, listening, error, stop, restart, setText } = useSpeechRecognition(speechLang);
  const [startedAt] = useState(() => Date.now());
  const [sec, setSec] = useState(0);
  const [sound, setSound] = useState(feedbackEnabled);
  const busy = useRef(false); // true mens appen leser opp, så vi ikke tolker vår egen stemme

  useEffect(() => { const id = window.setInterval(() => setSec(Math.round((Date.now() - startedAt) / 1000)), 500); return () => window.clearInterval(id); }, [startedAt]);
  useEffect(() => () => stopSpeaking(), []);

  // Bare oppdragene brukeren selv har, i rekkefølgen i dagsplanen
  const myJobs = JOBS.filter(j => j.assignedTo === user.id || can(role, 'seAlleOppdrag'));
  const next = () => nextJobAfter(myJobs, jobId, id => !!jobs[id]?.done);

  // Les opp noe, og lytt igjen etterpå
  const say = async (s: string) => {
    busy.current = true;
    stop();
    await speak(s, speechLang);
    busy.current = false;
    restart();
  };

  const run = (intent: Intent) => {
    switch (intent) {
      case 'done': stop(); go({ name: 'command', jobId }); break;
      case 'call': stop(); go({ name: 'call', jobId }); break;
      case 'photo': stop(); go({ name: 'camera', jobId }); break;
      case 'navigate': stop(); go({ name: 'navigate', jobId }); break;
      case 'cancel': stop(); back(); break;
      case 'nextJob': { const n = next(); if (n) { stop(); go({ name: 'job', jobId: n.id }); } else void say(vt.noNext); break; }
      case 'navigateNext': { const n = next(); if (n) { stop(); go({ name: 'navigate', jobId: n.id }); } else void say(vt.noNext); break; }
      case 'readJob':
        void say(fill(vt.readJob, { job: t(job.title), customer: job.customer, address: job.address, start: job.start, note: t(job.note) }));
        break;
      case 'none': break;
    }
  };

  // Talekommandoer: bare ferdig tolket tekst, så et halvt ord ikke utløser noe
  useEffect(() => {
    if (busy.current) return;
    const intent = matchCommand(finalText, lang);
    if (intent !== 'none') run(intent);
    // Bevisst bare finalText og lang: run() skal kjøre en gang per ny tolket setning.
  }, [finalText, lang]);

  const finish = () => { stop(); stopSpeaking(); const p = parseSpeech(text, lang); go({ name: 'review', jobId, result: p.result, nextStep: p.nextStep, startedAt }); };
  const toggleSound = () => { const on = !sound; setSound(on); setFeedbackEnabled(on); if (!on) stopSpeaking(); };

  return (
    <Page bottom={<Button icon="stop" onClick={finish} disabled={!text.trim()}>{t('finish')}</Button>}>
      <BackLink label={t('cancel')} onClick={() => { stop(); stopSpeaking(); back(); }} />
      <div className="row-8 wrap">
        <Chip tone="amber" icon="timer">{fmt(sec)}</Chip>
        <Chip tone="grey" icon="globe">{LANGS.find(l => l.code === lang)?.name}</Chip>
        <Chip>{t(job.title)}</Chip>
      </div>
      <div className="mic-area">
        <div className={`mic-rings${listening ? ' live' : ''}`}><div className="mic-core"><Icon name="mic" size={38} color="#fff" stroke={2} /></div></div>
        <b>{listening ? t('listening') : t('speakNow')}</b>
        {!supported && <p className="small muted center">{t('noSpeech')}</p>}
        {supported && error && <p className="error center" role="alert">{errorText(error, vt)}</p>}
        {supported && !listening && <button className="link center" onClick={restart}><Icon name="refresh" size={18} />{vt.retry}</button>}
      </div>
      <div className="transcript">
        <small>{t('whatYouSaid')}</small>
        <textarea value={text} onChange={e => setText(e.target.value)} placeholder={t('typeHere')} rows={3} maxLength={MAX_NOTE} />
        <button className="link" onClick={() => setText(t('sample', { job: t(job.title), customer: job.customer }))}>{t('useSample')}</button>
      </div>
      <div className="stack-8">
        <small className="muted strong">{t('orCommand')}</small>
        <div className="row-8 wrap">
          <button className="cmd" onClick={() => run('done')}>«{t('cmdDone')}»</button>
          <button className="cmd" onClick={() => run('call')}>«{t('cmdCall')}»</button>
          <button className="cmd" onClick={() => run('nextJob')}>«{t('cmdNext')}»</button>
          <button className="cmd" onClick={() => run('navigateNext')}>«{vt.cmdNextAddress}»</button>
          <button className="cmd" onClick={() => run('readJob')}>«{vt.cmdRead}»</button>
          <button className="cmd" onClick={() => run('photo')}>«{vt.cmdPhoto}»</button>
        </div>
        <button className="link" onClick={toggleSound} aria-pressed={sound}>{sound ? vt.soundOn : vt.soundOff}</button>
        <p className="small muted">{vt.privacy}</p>
      </div>
    </Page>
  );
}

export function ReviewScreen({ jobId, result = '', nextStep = '', startedAt }: { jobId: string; result?: string; nextStep?: string; startedAt?: number }) {
  const { t, back, go, reset, markDone, showToast, undoDone, jobs } = useApp();
  const job = JOBS.find(j => j.id === jobId)!;
  // Tale kan gi lengre tekst enn feltet tillater, så vi kutter ved grensen også her
  const [res, setRes] = useState(result.slice(0, MAX_NOTE));
  const [nxt, setNxt] = useState(nextStep.slice(0, MAX_FOLLOW_UP));
  const [start] = useState(() => startedAt ?? Date.now());
  const [sec, setSec] = useState(0);
  useEffect(() => { const tick = () => setSec(Math.round((Date.now() - start) / 1000)); tick(); const id = window.setInterval(tick, 500); return () => window.clearInterval(id); }, [start]);

  const save = () => {
    markDone(jobId, { regSeconds: sec, result: res, nextStep: nxt });
    reset({ name: 'home' });
    showToast({ text: t('registeredIn', { n: sec }), undo: () => undoDone(jobId) }, 8000);
  };

  return (
    <Page bottom={<><Button icon="check" onClick={save} disabled={!res.trim()}>{t('save')}</Button><Button variant="ghost" icon="mic" onClick={() => go({ name: 'voice', jobId })}>{t('speakAgain')}</Button></>}>
      <BackLink label={t('back')} onClick={back} />
      <h1>{t('reviewTitle')}</h1>
      <div className="row-8 wrap">
        <Chip tone={sec <= 30 ? 'green' : 'amber'} icon="timer">{t('timeUsed', { n: sec })}</Chip>
        <Chip tone="grey">{t('goal')}</Chip>
      </div>
      <div className="fields">
        <div className="f"><small>{t('fJob')}</small><b>{t(job.title)}</b></div>
        <div className="f"><small>{t('fCustomer')}</small><b>{job.customer} · {job.address.split(',')[0]}</b></div>
        <label className="f"><small>{t('fResult')}</small><textarea value={res} onChange={e => setRes(e.target.value)} placeholder={t('resultPh')} rows={2} maxLength={MAX_NOTE} /></label>
        <label className="f"><small>{t('fNext')}</small><input value={nxt} onChange={e => setNxt(e.target.value)} placeholder={t('nextPh')} maxLength={MAX_FOLLOW_UP} /></label>
      </div>
      <button className="info as-btn" onClick={() => go({ name: 'camera', jobId })}><Icon name="cam" size={18} />{jobs[jobId]?.photos ? t('photosAttached', { n: jobs[jobId].photos }) : t('addPhoto')}</button>
      <div className="info"><Icon name="check" size={18} color="var(--ok)" stroke={2.4} />{t('statusNote')}</div>
    </Page>
  );
}

// Hvor lenge brukeren har til å si «avbryt» etter at appen har sagt hva den skal gjøre
const CANCEL_WINDOW_MS = 2500;

export function CommandScreen({ jobId }: { jobId: string }) {
  const { t, lang, back, markDone, reset, showToast, undoDone } = useApp();
  const job = JOBS.find(j => j.id === jobId)!;
  const vt = voiceText(lang);
  const speechLang = speechLangOf(lang);
  const { finalText, stop, restart } = useSpeechRecognition(speechLang, { autoStart: false });
  const [waiting, setWaiting] = useState(false);
  const cancelled = useRef(false);

  // 1. Si hva som skal skje. Lytt etter «avbryt» først når opplesingen er ferdig, så appen ikke hører seg selv.
  useEffect(() => {
    let alive = true;
    void speak(fill(vt.willMark, { job: t(job.title) }), speechLang).then(() => {
      if (alive) { setWaiting(true); restart(); }
    });
    // Ikke kutt «Avbrutt» som akkurat har startet når brukeren går tilbake
    return () => { alive = false; if (!cancelled.current) stopSpeaking(); };
    // Kjører en gang når skjermen åpnes
  }, []);

  // 2. Marker som fullført når tiden er ute. Meldingen lar brukeren angre i 10 sekunder etterpå.
  useEffect(() => {
    if (!waiting) return;
    const id = window.setTimeout(() => {
      stop();
      markDone(jobId, { byVoice: true });
      reset({ name: 'home' });
      showToast({ text: t('markedDone', { job: t(job.title) }), undo: () => undoDone(jobId) }, 10000);
    }, CANCEL_WINDOW_MS);
    return () => window.clearTimeout(id);
    // Kjører en gang når ventetiden starter
  }, [waiting]);

  const cancel = () => {
    if (cancelled.current) return;
    cancelled.current = true;
    stop();
    void speak(vt.cancelled, speechLang); // speak() avbryter selv det som leses opp nå
    back();
  };

  // «avbryt» / «angre» mens vi venter
  useEffect(() => {
    if (matchCommand(finalText, lang) === 'cancel') cancel();
    // Bevisst bare finalText: sjekkes en gang per ny tolket setning
  }, [finalText]);

  return (
    <Page bottom={<Button variant="ghost" icon="x" onClick={cancel}>{t('cancel')}</Button>}>
      <div className="center-col pt-120">
        <div className="ok-circle xl"><Icon name="check" size={46} stroke={2.6} /></div>
        <h1>{t('understood')}</h1>
        <p className="muted center big">«{t('cmdDone')}: {t(job.title)}»</p>
        <div className="info"><Icon name="clock" size={20} color="var(--pr)" />{t('willMarkDone', { job: t(job.title) })}</div>
        <p className="small muted center">{vt.sayCancel}</p>
      </div>
    </Page>
  );
}

export function CameraScreen({ jobId }: { jobId: string }) {
  const { t, back, addPhoto, showToast } = useApp();
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [flash, setFlash] = useState(false);
  useEffect(() => {
    let stream: MediaStream | undefined;
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } })
      .then(s => { stream = s; if (video.current) video.current.srcObject = s; })
      .catch(() => setFailed(true));
    if (!navigator.mediaDevices) setFailed(true);
    return () => stream?.getTracks().forEach(tr => tr.stop());
  }, []);
  const shoot = () => {
    setFlash(true);
    window.setTimeout(() => { addPhoto(jobId); back(); showToast({ text: t('photosAttached', { n: 1 }) }, 3000); }, 250);
  };
  return (
    <div className="page camera-page">
      <video ref={video} autoPlay playsInline muted />
      {flash && <div className="flash" />}
      <p className="cam-hint">{failed ? t('noCamera') : t('cameraHint')}</p>
      <div className="cam-frame" />
      <div className="cam-controls">
        <button className="cam-x" onClick={back} aria-label={t('cancel')}><Icon name="x" color="#fff" /></button>
        <button className="shutter" onClick={shoot} aria-label={t('takePhoto')} />
        <span style={{ width: 44 }} />
      </div>
    </div>
  );
}
