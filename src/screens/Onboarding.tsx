import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useApp } from '../state/AppContext';
import { LANGS } from '../i18n/translations';
import { BackLink, Button, Icon, Logo, Page } from '../components/ui';
import { SMS_CODE, USER } from '../data/jobs';

// 01 Velg språk (brukes både ved oppstart og fra Meg)
export function LanguageScreen({ fromProfile }: { fromProfile?: boolean }) {
  const { lang, setLang, t, go, back } = useApp();
  return (
    <Page bottom={<Button onClick={() => (fromProfile ? back() : go({ name: 'login' }))}>{fromProfile ? t('save') : t('continue')}</Button>}>
      {fromProfile ? <BackLink label={t('tabMe')} onClick={back} /> : <Logo />}
      <header className="head">
        <h1>{t('chooseLanguage')}</h1>
        <p className="muted">Velg språk · Choose language · Wybierz język</p>
      </header>
      <div className="stack-8" role="radiogroup" aria-label={t('chooseLanguage')}>
        {LANGS.map(l => (
          <button key={l.code} role="radio" aria-checked={lang === l.code} className={`lang-row${lang === l.code ? ' on' : ''}`} onClick={() => setLang(l.code)}>
            <span className="lang-code">{l.short}</span>
            <span className="lang-name">{l.name}</span>
            {lang === l.code && <Icon name="check" size={20} stroke={2.4} />}
          </button>
        ))}
      </div>
      <p className="small muted">{t('languageHint')}</p>
    </Page>
  );
}

// 02 Logg inn med jobbkonto
export function LoginScreen() {
  const { t, go, login } = useApp();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && pw.length > 0;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError(t('invalidEmail')); return; }
    login(email); // e-posten bestemmer hvilken demobruker og rolle som logges inn
    go({ name: 'sms' });
  };

  return (
    <Page>
      <Logo />
      <header className="head">
        <h1>{t('loginTitle')}</h1>
        <p className="muted">{t('loginSub')}</p>
      </header>
      <form className="stack-16" onSubmit={submit} id="login-form">
        <label className="field">
          <span>{t('email')}</span>
          <input type="email" inputMode="email" autoComplete="username" placeholder={t('emailPh')} value={email} onChange={e => { setEmail(e.target.value); setError(''); }} />
        </label>
        <label className="field">
          <span>{t('password')}</span>
          <div className="input-wrap">
            <input type={show ? 'text' : 'password'} autoComplete="current-password" placeholder={t('passwordPh')} value={pw} onChange={e => setPw(e.target.value)} />
            <button type="button" className="input-action" onClick={() => setShow(s => !s)}>{show ? t('hide') : t('show')}</button>
          </div>
        </label>
        {error && <p className="error">{error}</p>}
        {/* Tilgang per rolle: to demobrukere å velge mellom, så vi kan vise forskjellen
            på ansatt og leder. E-postene er ikke ekte (example.com). */}
        <div className="row-10 wrap">
          <button type="button" className="link" onClick={() => { setEmail('ansatt@example.com'); setPw('demo-passord'); setError(''); }}>{t('demoEmployee')}</button>
          <button type="button" className="link" onClick={() => { setEmail('leder@example.com'); setPw('demo-passord'); setError(''); }}>{t('demoLeader')}</button>
        </div>
        <div className="info"><Icon name="msg" size={18} />{t('smsInfo')}</div>
        <p className="small muted">{t('demoNote')}</p>
        <Button type="submit" disabled={!valid}>{t('loginBtn')}</Button>
        <p className="small muted center">{t('forgot')}</p>
      </form>
    </Page>
  );
}

// 04 SMS-kode (koden "kommer" etter 1,5 sek som et varsel)
export function SmsScreen() {
  const { t, go, back } = useApp();
  const [code, setCode] = useState('');
  const [notif, setNotif] = useState(false);
  const [auto, setAuto] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const a = window.setTimeout(() => setNotif(true), 1500);
    const b = window.setTimeout(() => { setCode(SMS_CODE); setAuto(true); setNotif(false); }, 4500);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, []);

  const fill = () => { setCode(SMS_CODE); setAuto(true); setNotif(false); };
  const confirm = () => { if (code === SMS_CODE) go({ name: 'passkey' }); else setError(t('smsWrong')); };

  return (
    <Page bottom={<Button onClick={confirm} disabled={code.length !== 6}>{t('confirm')}</Button>}>
      {notif && (
        <button className="sms-notif" onClick={fill}>
          <span className="sms-icon"><Icon name="msg" color="#fff" size={18} /></span>
          <span><small>{t('messagesNow')}</small><b>OneDev: {t('smsNotif', { code: SMS_CODE })}</b><small>{t('tapToFill')}</small></span>
        </button>
      )}
      <BackLink label={t('back')} onClick={back} />
      <header className="head">
        <h1>{t('smsTitle')}</h1>
        <p className="muted">{t('smsSent', { phone: USER.phoneMasked })}</p>
      </header>
      <div className="code-boxes" onClick={() => input.current?.focus()}>
        {Array.from({ length: 6 }, (_, i) => <span key={i} className={`code-box${code[i] ? ' filled' : ''}`}>{code[i] ?? ''}</span>)}
        <input ref={input} className="code-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e => { setCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); setAuto(false); }} aria-label={t('smsTitle')} />
      </div>
      <p className={`small ${error ? 'error' : auto ? 'ok' : 'muted'}`}>{error || (auto ? t('smsAutofilled') : t('smsWaiting'))}</p>
    </Page>
  );
}

// 06 Lag passnøkkel (simulert Face ID)
export function PasskeyScreen() {
  const { t, go, finishOnboarding } = useApp();
  const [scanning, setScanning] = useState(false);
  const create = () => { setScanning(true); window.setTimeout(() => { finishOnboarding(true); go({ name: 'privacy' }); }, 1400); };
  return (
    <Page bottom={<><Button icon="face" onClick={create} disabled={scanning}>{scanning ? t('pkScanning') : t('pkCreate')}</Button><Button variant="ghost" onClick={() => { finishOnboarding(false); go({ name: 'privacy' }); }}>{t('notNow')}</Button></>}>
      <div className="center-col pt-40">
        <div className={`big-icon${scanning ? ' pulse' : ''}`}><Icon name="face" size={52} stroke={1.8} /></div>
        <h1 className="center">{t('pkTitle')}</h1>
        <p className="muted center">{t('pkSub')}</p>
      </div>
      <div className="card-soft stack-10">
        {(['pk1', 'pk2', 'pk3'] as const).map(k => <div key={k} className="row-10"><Icon name="check" size={18} color="var(--ok)" stroke={2.4} />{t(k)}</div>)}
      </div>
    </Page>
  );
}

// 07 Dette ser kontoret
export function PrivacyScreen({ fromProfile }: { fromProfile?: boolean }) {
  const { t, reset, back } = useApp();
  return (
    <Page bottom={<Button onClick={() => (fromProfile ? back() : reset({ name: 'home' }))}>{fromProfile ? t('close') : t('understand')}</Button>}>
      {fromProfile && <BackLink label={t('tabMe')} onClick={back} />}
      <header className="head">
        <h1>{t('pvTitle')}</h1>
        <p className="muted">{t('pvSub')}</p>
      </header>
      <section className="box box-ok">
        <h3>{t('pvSees')}</h3>
        {(['pvSees1', 'pvSees2', 'pvSees3'] as const).map(k => <div key={k} className="row-10"><Icon name="check" size={18} stroke={2.4} />{t(k)}</div>)}
      </section>
      <section className="box box-red">
        <h3>{t('pvNever')}</h3>
        {(['pvNever1', 'pvNever2'] as const).map(k => <div key={k} className="row-10"><Icon name="x" size={18} stroke={2.4} />{t(k)}</div>)}
      </section>
      <div className="card row-12"><Icon name="clock" color="var(--pr)" /><div><b>{t('pvFollow')}</b><p className="small muted">{t('pvFollowSub')}</p></div></div>
    </Page>
  );
}

// 08 Neste dag – logg inn med passnøkkel
export function ReloginScreen() {
  const { t, reset } = useApp();
  const [scanning, setScanning] = useState(false);
  const loginNow = () => { setScanning(true); window.setTimeout(() => reset({ name: 'home' }), 1000); };
  return (
    <Page bottom={<><Button icon="face" onClick={loginNow} disabled={scanning}>{scanning ? t('pkScanning') : t('loginPasskey')}</Button><Button variant="ghost" onClick={() => reset({ name: 'login' })}>{t('useEmail')}</Button></>}>
      <div className="center-col pt-80">
        <div className="logo-mark big"><Icon name="shield" color="#fff" size={30} /></div>
        <h1 className="center">{t('hiAgain', { name: USER.firstName })}</h1>
        <p className="muted center">{t('lookAtScreen')}</p>
        <button className={`big-icon xl${scanning ? ' pulse' : ''}`} onClick={loginNow} aria-label={t('loginPasskey')}><Icon name="face" size={56} stroke={1.8} /></button>
      </div>
    </Page>
  );
}
