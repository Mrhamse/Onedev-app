import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useApp } from '../state/AppContext';
import { LANGS, translations } from '../i18n/translations';
import { BackLink, Button, Icon, Logo, Page } from '../components/ui';
import { USER } from '../data/jobs';
// Tilgang per rolle: finner demobrukeren (og dermed rollen) til e-posten ved innlogging
import { findLoginUser } from '../data/users';
// Logoen «Dagen i felt», vist stort på «Hei igjen»-skjermen
import logo from '../assets/logo-svart-bakgrunn.svg';
// Stiler bare for personvernskjermen (klasser som starter med pv-)
import './privacy.css';

// 01 Velg språk (brukes både ved oppstart og fra Meg)
export function LanguageScreen({ fromProfile }: { fromProfile?: boolean }) {
  const { lang, setLang, t, go, back } = useApp();
  return (
    <Page bottom={<Button onClick={() => (fromProfile ? back() : go({ name: 'login' }))}>{fromProfile ? t('save') : t('continue')}</Button>}>
      {fromProfile ? <BackLink label={t('tabMe')} onClick={back} /> : <Logo />}
      <header className="head">
        <h1>{t('chooseLanguage')}</h1>
        <p className="muted">{LANGS.filter(l => l.code !== lang).map(l => translations[l.code].chooseLanguage).join(' · ')}</p>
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
  // Sikkerhetssak 4: passordet sjekkes ikke lenger i prototypen.
  // Før sto demopassordet i klartekst i koden, og da kunne alle lese det i
  // JavaScript-fila nettleseren laster ned. Uten server finnes det ingen ekte passordsjekk,
  // så vi later ikke som. Ekte innlogging må gjøres på en server (egen backlog-sak).
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // Logger inn som demobrukeren til e-posten. Ukjent e-post gir feilmelding.
  const signInAs = (address: string) => {
    const user = findLoginUser(address);
    if (!user) {
      setError(t('loginWrong'));
      return;
    }
    login(user.email); // e-posten bestemmer hvilken demobruker og rolle som logges inn
    go({ name: 'sms' });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // E-posten må ha gyldig format (fra «Sikre innloggingen»)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t('invalidEmail'));
      return;
    }
    signInAs(email);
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
        {/* Demobruker: feltappen er bare for arbeidere, så det finnes bare én demobruker her.
            Ledere og kontor logger inn på kontorwebben. E-posten er ikke ekte (example.com).
            Knappen logger inn direkte, uten passord (sikkerhetssak 4). */}
        <div className="row-10 wrap">
          <button type="button" className="link" onClick={() => signInAs('ansatt@example.com')}>{t('demoEmployee')}</button>
        </div>
        <div className="info"><Icon name="msg" size={18} />{t('smsInfo')}</div>
        <p className="small muted">{t('demoNote')}</p>
        <Button type="submit" disabled={!valid}>{t('loginBtn')}</Button>
        <p className="small muted center">{t('forgot')}</p>
      </form>
    </Page>
  );
}


// 04 SMS-kode – tilfeldig kode, 5 minutters utløp og maks 5 forsøk
export function SmsScreen() {
  const { t, go, back } = useApp();
  const [code, setCode] = useState('');
  const [notif, setNotif] = useState(false);
  const [auto, setAuto] = useState(false);
  const [error, setError] = useState('');
  const [smsCode, setSmsCode] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const [expiresAt, setExpiresAt] = useState(0);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    const randomBytes = new Uint32Array(1);
    crypto.getRandomValues(randomBytes);
    const generatedCode = String(randomBytes[0] % 1000000).padStart(6, '0');

    setSmsCode(generatedCode);
    setExpiresAt(Date.now() + 5 * 60 * 1000);

    const a = window.setTimeout(() => setNotif(true), 1500);
    const b = window.setTimeout(() => {
      setCode(generatedCode);
      setAuto(true);
      setNotif(false);
    }, 4500);

    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, []);

  const returnToLogin = (message: string) => {
    setError(message);
    window.setTimeout(() => go({ name: 'login' }), 1500);
  };

  const fill = () => {
    if (Date.now() >= expiresAt) {
      returnToLogin('SMS-koden har utløpt. Logg inn på nytt.');
      return;
    }

    setCode(smsCode);
    setAuto(true);
    setNotif(false);
  };

  const confirm = () => {
    if (Date.now() >= expiresAt) {
      returnToLogin('SMS-koden har utløpt. Logg inn på nytt.');
      return;
    }

    if (code === smsCode) {
      go({ name: 'passkey' });
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setError(`Feil kode. Forsøk ${nextAttempts} av 5.`);

    if (nextAttempts >= 5) {
      returnToLogin('For mange feil forsøk. Logg inn på nytt.');
    }
  };

  return (
    <Page bottom={<Button onClick={confirm} disabled={code.length !== 6}>{t('confirm')}</Button>}>
      {notif && (
        <button className="sms-notif" onClick={fill}>
          <span className="sms-icon"><Icon name="msg" color="#fff" size={18} /></span>
          <span>
            <small>{t('messagesNow')}</small>
            <b>OneDev: {t('smsNotif', { code: smsCode })}</b>
            <small>{t('tapToFill')}</small>
          </span>
        </button>
      )}
      <BackLink label={t('back')} onClick={back} />
      <header className="head">
        <h1>{t('smsTitle')}</h1>
        <p className="muted">{t('smsSent', { phone: USER.phoneMasked })}</p>
      </header>
      <div className="code-boxes" onClick={() => input.current?.focus()}>
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className={`code-box${code[i] ? ' filled' : ''}`}>
            {code[i] ?? ''}
          </span>
        ))}
        <input
          ref={input}
          className="code-input"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={e => {
            setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
            setError('');
            setAuto(false);
          }}
          aria-label={t('smsTitle')}
        />
      </div>
      <p className={`small ${error ? 'error' : auto ? 'ok' : 'muted'}`}>
        {error || (auto ? t('smsAutofilled') : t('smsWaiting'))}
      </p>
    </Page>
  );
}

// 06 Opprett passnøkkel
export function PasskeyScreen() {
  const { t, go, finishOnboarding } = useApp();
  const [scanning, setScanning] = useState(false);

  const create = () => {
    setScanning(true);
    window.setTimeout(() => {
      finishOnboarding(true);
      go({ name: 'privacy' });
    }, 1400);
  };

  return (
    <Page
      bottom={
        <>
          <Button icon="face" onClick={create} disabled={scanning}>
            {scanning ? t('pkScanning') : t('pkCreate')}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              finishOnboarding(false);
              go({ name: 'privacy' });
            }}
          >
            {t('notNow')}
          </Button>
        </>
      }
    >
      <div className="center-col pt-40">
        <div className={`big-icon${scanning ? ' pulse' : ''}`}>
          <Icon name="face" size={52} stroke={1.8} />
        </div>
        <h1 className="center">{t('pkTitle')}</h1>
        <p className="muted center">{t('pkSub')}</p>
      </div>

      <div className="card-soft stack-10">
        {(['pk1', 'pk2', 'pk3'] as const).map(k => (
          <div key={k} className="row-10">
            <Icon name="check" size={18} color="var(--ok)" stroke={2.4} />
            {t(k)}
          </div>
        ))}
      </div>
    </Page>
  );
}

// 07 Hva kontoret ser (personvern)
export function PrivacyScreen({ fromProfile }: { fromProfile?: boolean }) {
  const { t, reset, back, shiftStart, paused, positionEnabled } = useApp();

  // Status for posisjonen følger vakta live:
  // ikke på vakt = deles ikke, på vakt = deles nå, pause = slått av.
  const status = !positionEnabled
    ? { on: false, state: t('pvStateOff'), text: t('settingsPositionOff') }
    : !shiftStart
      ? { on: false, state: t('pvStateOff'), text: t('pvTextOff') }
      : paused
        ? { on: false, state: t('pvStatePaused'), text: t('pvTextPaused') }
        : { on: true, state: t('pvStateOn'), text: t('pvTextOn') };

  // Det som deles med kontoret: tekst til venstre, når det deles til høyre.
  // Posisjon er uthevet, fordi det er den mest følsomme opplysningen (GDPR).
  const shared = [
    { label: t('pvJobs'), value: t('pvAlways'), strong: false },
    { label: t('pvPhotos'), value: t('pvOnSave'), strong: false },
    { label: t('pvPosition'), value: t('pvOnlyOnShift'), strong: true },
  ];
  // Det som aldri deles med kontoret
  const never = [t('pvNeverPosition'), t('pvNeverPhone')];

  return (
    <Page className="pv-page" bottom={<Button onClick={() => (fromProfile ? back() : reset({ name: 'home' }))}>{fromProfile ? t('close') : t('understand')}</Button>}>
      {fromProfile && <BackLink label={t('tabMe')} onClick={back} />}

      {/* 1. Overskrift */}
      <header>
        <h1 className="pv-title">{t('pvTitle')}</h1>
        <p className="pv-sub">{t('pvSub')}</p>
      </header>

      {/* 2. Svart statuskort: om posisjonen deles akkurat nå */}
      <section className="pv-status" aria-live="polite">
        <div className="pv-status-top">
          <span className="pv-status-label"><Icon name="pin" size={20} color="#FFFFFF" />{t('pvNow')}</span>
          <span className="pv-status-state"><span className={`pv-dot${status.on ? ' on' : ''}`} />{status.state}</span>
        </div>
        <p className="pv-status-text">{status.text}</p>
      </section>

      {/* 3. Deles med kontoret */}
      <section className="pv-card">
        <h2 className="pv-card-head">{t('pvSharedHead')}</h2>
        {shared.map(row => (
          <div key={row.label} className="pv-row">
            <span>{row.label}</span>
            <span className={`pv-row-value${row.strong ? ' strong' : ''}`}>{row.value}</span>
          </div>
        ))}
      </section>

      {/* 4. Deles aldri */}
      <section className="pv-card">
        <h2 className="pv-card-head">{t('pvNeverHead')}</h2>
        {never.map(label => (
          <div key={label} className="pv-row">
            <span>{label}</span>
            <span className="pv-row-value">{t('pvNeverValue')}</span>
          </div>
        ))}
      </section>

      {/* 5. Fotnote: adresseoppslaget hos Kartverket (se src/geo/geonorge.ts) */}
      <p className="pv-note">{t('pvKartverket')}</p>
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
        {/* Ny logo «Dagen i felt» i stedet for det gamle skjold-ikonet */}
        <img src={logo} alt="Dagen i felt" width={56} height={56} />
        <h1 className="center">{t('hiAgain', { name: USER.firstName })}</h1>
        <p className="muted center">{t('lookAtScreen')}</p>
        <button className={`big-icon xl${scanning ? ' pulse' : ''}`} onClick={loginNow} aria-label={t('loginPasskey')}><Icon name="face" size={56} stroke={1.8} /></button>
      </div>
    </Page>
  );
}
