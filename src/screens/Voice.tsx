import { useEffect, useRef, useState } from 'react';
import { useApp } from '../state/AppContext';
import { LANGS, voiceWords } from '../i18n/translations';
import type { Lang } from '../i18n/translations';
import { JOBS } from '../data/jobs';
import { BackLink, Button, Chip, Icon, Page } from '../components/ui';

// --- Minimal typing av Web Speech API (finnes i Chrome/Edge/Safari, ikke i alle nettlesere) ---
interface SRResult { isFinal: boolean; 0: { transcript: string } }
interface SREvent { resultIndex: number; results: ArrayLike<SRResult> }
interface SR { lang: string; continuous: boolean; interimResults: boolean; start(): void; stop(): void; onresult: ((e: SREvent) => void) | null; onend: (() => void) | null; onerror: (() => void) | null }
type SRCtor = new () => SR;
const getSR = (): SRCtor | undefined => (window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor }).SpeechRecognition
  ?? (window as unknown as { webkitSpeechRecognition?: SRCtor }).webkitSpeechRecognition;

const hasWord = (text: string, words: string[]) => words.some(w => new RegExp(`(^|[\\s.,!?«»"])${w}([\\s.,!?«»"]|$)`, 'i').test(text));

// Deler opp det brukeren sa i resultat og neste steg
export function parseSpeech(text: string, lang: Lang) {
  const lower = text.toLowerCase();
  for (const w of voiceWords[lang].nextStep) {
    const i = lower.indexOf(w);
    if (i >= 0) return { result: text.slice(0, i).trim().replace(/[.,]$/, ''), nextStep: text.slice(i + w.length).replace(/^[:\s]+/, '').trim().replace(/\.$/, '') };
  }
  return { result: text.trim(), nextStep: '' };
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function VoiceScreen({ jobId }: { jobId: string }) {
  const { t, lang, back, go } = useApp();
  const job = JOBS.find(j => j.id === jobId)!;
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [startedAt] = useState(() => Date.now());
  const [sec, setSec] = useState(0);
  const srRef = useRef<SR | null>(null);
  const supported = !!getSR();

  useEffect(() => { const id = window.setInterval(() => setSec(Math.round((Date.now() - startedAt) / 1000)), 500); return () => window.clearInterval(id); }, [startedAt]);

  // Start ekte talegjenkjenning når den finnes
  useEffect(() => {
    const Ctor = getSR();
    if (!Ctor) return;
    const sr = new Ctor();
    sr.lang = LANGS.find(l => l.code === lang)?.speech ?? 'nb-NO';
    sr.continuous = true;
    sr.interimResults = true;
    let finalText = '';
    sr.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript + ' '; else interim += r[0].transcript;
      }
      setText((finalText + interim).trim());
    };
    sr.onend = () => setListening(false);
    sr.onerror = () => setListening(false);
    try { sr.start(); setListening(true); srRef.current = sr; } catch { setListening(false); }
    return () => { try { sr.stop(); } catch { /* allerede stoppet */ } };
  }, [lang]);

  // Talekommandoer: korte setninger som matcher et kommando-ord
  useEffect(() => {
    if (!text || text.split(/\s+/).length > 8) return;
    const w = voiceWords[lang];
    if (hasWord(text, w.done)) { srRef.current?.stop(); go({ name: 'command', jobId }); }
    else if (hasWord(text, w.next)) { srRef.current?.stop(); const n = JOBS.find(j => j.id !== jobId); go({ name: 'job', jobId: n?.id ?? jobId }); }
    else if (hasWord(text, w.call)) { srRef.current?.stop(); go({ name: 'call', jobId }); }
  }, [text, lang, jobId, go]);

  const finish = () => { srRef.current?.stop(); const p = parseSpeech(text, lang); go({ name: 'review', jobId, result: p.result, nextStep: p.nextStep, startedAt }); };

  return (
    <Page bottom={<Button icon="stop" onClick={finish} disabled={!text.trim()}>{t('finish')}</Button>}>
      <BackLink label={t('cancel')} onClick={() => { srRef.current?.stop(); back(); }} />
      <div className="row-8 wrap">
        <Chip tone="amber" icon="timer">{fmt(sec)}</Chip>
        <Chip tone="grey" icon="globe">{LANGS.find(l => l.code === lang)?.name}</Chip>
        <Chip>{t(job.title)}</Chip>
      </div>
      <div className="mic-area">
        <div className={`mic-rings${listening ? ' live' : ''}`}><div className="mic-core"><Icon name="mic" size={38} color="#fff" stroke={2} /></div></div>
        <b>{listening ? t('listening') : t('speakNow')}</b>
        {!supported && <p className="small muted center">{t('noSpeech')}</p>}
      </div>
      <div className="transcript">
        <small>{t('whatYouSaid')}</small>
        <textarea value={text} onChange={e => setText(e.target.value)} placeholder={t('typeHere')} rows={3} />
        <button className="link" onClick={() => setText(t('sample', { job: t(job.title), customer: job.customer }))}>{t('useSample')}</button>
      </div>
      <div className="stack-8">
        <small className="muted strong">{t('orCommand')}</small>
        <div className="row-8 wrap">
          <button className="cmd" onClick={() => go({ name: 'command', jobId })}>«{t('cmdDone')}»</button>
          <button className="cmd" onClick={() => go({ name: 'call', jobId })}>«{t('cmdCall')}»</button>
          <button className="cmd" onClick={() => { const n = JOBS.find(j => j.id !== jobId); go({ name: 'job', jobId: n?.id ?? jobId }); }}>«{t('cmdNext')}»</button>
        </div>
      </div>
    </Page>
  );
}

export function ReviewScreen({ jobId, result = '', nextStep = '', startedAt }: { jobId: string; result?: string; nextStep?: string; startedAt?: number }) {
  const { t, back, go, reset, markDone, showToast, undoDone, jobs } = useApp();
  const job = JOBS.find(j => j.id === jobId)!;
  const [res, setRes] = useState(result);
  const [nxt, setNxt] = useState(nextStep);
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
        <label className="f"><small>{t('fResult')}</small><textarea value={res} onChange={e => setRes(e.target.value)} placeholder={t('resultPh')} rows={2} /></label>
        <label className="f"><small>{t('fNext')}</small><input value={nxt} onChange={e => setNxt(e.target.value)} placeholder={t('nextPh')} /></label>
      </div>
      <button className="info as-btn" onClick={() => go({ name: 'camera', jobId })}><Icon name="cam" size={18} />{jobs[jobId]?.photos ? t('photosAttached', { n: jobs[jobId].photos }) : t('addPhoto')}</button>
      <div className="info"><Icon name="check" size={18} color="var(--ok)" stroke={2.4} />{t('statusNote')}</div>
    </Page>
  );
}

export function CommandScreen({ jobId }: { jobId: string }) {
  const { t, markDone, reset, showToast, undoDone } = useApp();
  const job = JOBS.find(j => j.id === jobId)!;
  useEffect(() => {
    const id = window.setTimeout(() => {
      markDone(jobId, { byVoice: true });
      reset({ name: 'home' });
      showToast({ text: t('markedDone', { job: t(job.title) }), undo: () => undoDone(jobId) }, 10000);
    }, 1800);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <Page>
      <div className="center-col pt-120">
        <div className="ok-circle xl"><Icon name="check" size={46} stroke={2.6} /></div>
        <h1>{t('understood')}</h1>
        <p className="muted center big">«{t('cmdDone')}: {t(job.title)}»</p>
        <div className="info"><Icon name="clock" size={20} color="var(--pr)" />{t('willMarkDone', { job: t(job.title) })}</div>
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
