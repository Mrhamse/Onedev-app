import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { translations } from '../i18n/translations';
import type { Key, Lang } from '../i18n/translations';
import { JOBS } from '../data/jobs';
import { userByEmail, userById } from '../data/users';
import type { DemoUser } from '../data/users';
// Felles roller for feltappen og kontorwebben
import type { Role } from '@onedev/shared/roles';
import { readPositionEnabled, setPositionEnabled, subscribePositionPreference } from '@onedev/shared/positionPreference';
// Automatisk utlogging ved inaktivitet (backlog #64282). Regelen og grensene står forklart i session.ts.
import { ACTIVITY_SAVE_EVERY_MS, IDLE_CHECK_MS, isSessionExpired } from './session';

// ---------- Skjermer (enkel navigasjon uten router) ----------
export type Screen =
  | { name: 'language'; fromProfile?: boolean }
  | { name: 'login' }
  | { name: 'sms' }
  | { name: 'passkey' }
  | { name: 'privacy'; fromProfile?: boolean }
  | { name: 'relogin' }
  | { name: 'home' }
  | { name: 'job'; jobId: string }
  | { name: 'map' }
  | { name: 'navigate'; jobId: string }
  | { name: 'arrived'; jobId: string }
  | { name: 'call'; jobId: string }
  | { name: 'voice'; jobId: string }
  | { name: 'review'; jobId: string; result?: string; nextStep?: string; startedAt?: number }
  | { name: 'command'; jobId: string }
  | { name: 'camera'; jobId: string }
  | { name: 'shift' }
  | { name: 'shiftEnded' }
  | { name: 'profile' }
  | { name: 'myData' };

export type Tab = 'home' | 'map' | 'shift' | 'profile';

export interface JobState { done: boolean; doneAt?: string; regSeconds?: number; byVoice?: boolean; result?: string; nextStep?: string; photos: number }
export interface ShiftEvent { time: string; key: Key; vars?: Record<string, string | number> }

interface Persisted {
  lang: Lang;
  hasPasskey: boolean;
  loggedIn: boolean;
  // Tilgang per rolle: vi lagrer bare HVEM som er logget inn, ikke rollen.
  // Rollen slås opp fra brukerlista (data/users.ts), så den ikke kan settes direkte.
  userId: string | null;
  // Når brukeren sist gjorde noe i appen (millisekunder, Date.now()). Settes ved innlogging
  // og flyttes fram ved trykk. Brukes til automatisk utlogging etter 15 minutter (session.ts).
  // null betyr ikke innlogget.
  lastActive: number | null;
  onboarded: boolean;
  shiftStart: number | null;
  paused: boolean;
  shiftEndedSummary: { minutes: number; done: number; avg: number | null } | null;
  jobs: Record<string, JobState>;
  events: ShiftEvent[];
}

const STORAGE_KEY = 'onedev-feltapp-v1';
const fresh = (): Persisted => ({
  lang: 'no', hasPasskey: false, loggedIn: false, userId: null, lastActive: null, onboarded: false, shiftStart: null, paused: false, shiftEndedSummary: null,
  jobs: Object.fromEntries(JOBS.map((j, i) => [j.id, i === 0 ? { done: true, doneAt: '08:47', regSeconds: 24, photos: 1 } : { done: false, photos: 0 }])),
  events: [],
});
const emptyAfterDeletion = (lang: Lang): Persisted => ({
  lang,
  hasPasskey: false,
  loggedIn: false,
  userId: null,
  lastActive: null,
  onboarded: false,
  shiftStart: null,
  paused: false,
  shiftEndedSummary: null,
  jobs: Object.fromEntries(
    JOBS.map(j => [j.id, { done: false, photos: 0 }])
  ),
  events: [],
});
function load(): Persisted {
  try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) return { ...fresh(), ...JSON.parse(raw) }; } catch { /* ingen lagring */ }
  return fresh();
}

// Leser lagret tilstand og sjekker samtidig om innloggingen er utløpt (backlog #64282).
// Har brukeren vært borte i mer enn 15 minutter, eller mangler lastActive (for eksempel fordi
// noen har satt loggedIn: true for hånd i DevTools), starter appen som utlogget.
// expired brukes til å velge innloggingsskjermen og vise en melding om hvorfor.
function loadSession(): { data: Persisted; expired: boolean } {
  const data = load();
  if (data.loggedIn && isSessionExpired(data.lastActive)) {
    return { data: { ...data, loggedIn: false, lastActive: null }, expired: true };
  }
  return { data, expired: false };
}

export const clock = (d = new Date()) => d.toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' });

export interface Toast { text: string; undo?: () => void }

interface Ctx extends Persisted {
  screen: Screen;
  go: (s: Screen) => void;
  back: () => void;
  reset: (s: Screen) => void;
  tab: (t: Tab) => void;
  t: (k: Key, vars?: Record<string, string | number>) => string;
  setLang: (l: Lang) => void;
  user: DemoUser; // innlogget demobruker
  role: Role;     // rollen til innlogget bruker (brukes med can() fra onedev-kontor/shared/roles.ts)
  login: (email: string) => void;
  finishOnboarding: (withPasskey: boolean) => void;
  logout: () => void;
  positionEnabled: boolean;
  setPositionEnabled: (enabled: boolean) => void;
  startShift: () => void;
  togglePause: () => void;
  endShift: () => void;
  markDone: (jobId: string, info: { regSeconds?: number; byVoice?: boolean; result?: string; nextStep?: string }) => void;
  undoDone: (jobId: string) => void;
  addPhoto: (jobId: string) => void;
  nextJob: () => typeof JOBS[number] | undefined;
  avgSeconds: () => number | null;
  toast: Toast | null;
  showToast: (t: Toast, ms?: number) => void;
  hideToast: () => void;
  resetDemo: () => void;
  deleteMyData: () => void;
}

const AppCtx = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  // Les lagret tilstand én gang. session.expired er true hvis innloggingen gikk ut mens appen var lukket.
  const [session] = useState(loadSession);
  const [data, setData] = useState<Persisted>(session.data);
  const positionEnabled = useSyncExternalStore(subscribePositionPreference, readPositionEnabled);
  const first: Screen = session.expired
    // Utløpt innlogging: rett til innloggingen hvis brukeren har vært gjennom oppstarten før,
    // ellers til språkvalget som vanlig.
    ? (data.onboarded ? { name: 'login' } : { name: 'language' })
    : data.loggedIn ? (data.onboarded ? (data.hasPasskey ? { name: 'relogin' } : { name: 'home' }) : { name: 'language' }) : { name: 'language' };
  const [stack, setStack] = useState<Screen[]>([first]);
  // Gikk innloggingen ut mens appen var lukket (backlog #64282)? Da starter appen med en melding
  // om hvorfor brukeren havnet på innloggingen. Meldingen skjules etter 10 sekunder (se under).
  const [toast, setToast] = useState<Toast | null>(() =>
    session.expired ? { text: translations[session.data.lang]?.idleLoggedOut ?? translations.no.idleLoggedOut } : null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* ignorer */ } }, [data]);
  useEffect(() => { document.documentElement.lang = data.lang === 'no' ? 'nb' : data.lang; }, [data.lang]);

  const t = useCallback((k: Key, vars?: Record<string, string | number>) => {
    let s = translations[data.lang][k] ?? translations.no[k] ?? k;
    if (vars) for (const [name, v] of Object.entries(vars)) s = s.split(`{${name}}`).join(String(v));
    return s;
  }, [data.lang]);

  const go = useCallback((s: Screen) => setStack(st => [...st, s]), []);
  const back = useCallback(() => setStack(st => (st.length > 1 ? st.slice(0, -1) : st)), []);
  const reset = useCallback((s: Screen) => setStack([s]), []);
  const tab = useCallback((tb: Tab) => setStack([{ name: tb } as Screen]), []);

  const patch = (p: Partial<Persisted> | ((d: Persisted) => Partial<Persisted>)) => setData(d => ({ ...d, ...(typeof p === 'function' ? p(d) : p) }));
  const addEvent = (key: Key, vars?: Record<string, string | number>) => patch(d => ({ events: [...d.events, { time: clock(), key, vars }] }));

  const showToast = useCallback((tt: Toast, ms = 10000) => {
    window.clearTimeout(toastTimer.current);
    setToast(tt);
    toastTimer.current = window.setTimeout(() => setToast(null), ms);
  }, []);

  // ---------- Automatisk utlogging ved inaktivitet (backlog #64282) ----------

  // Skjul meldingen om utløpt innlogging etter 10 sekunder, som andre meldinger.
  // Kjøres bare når appen starter (session endres aldri).
  useEffect(() => {
    if (!session.expired) return;
    toastTimer.current = window.setTimeout(() => setToast(null), 10000);
    return () => window.clearTimeout(toastTimer.current);
  }, [session.expired]);

  // Siste kjente lastActive, slik at tidsmåleren under alltid ser den nyeste verdien
  // uten å måtte startes på nytt hver gang brukeren trykker.
  const lastActiveRef = useRef(data.lastActive);
  useEffect(() => { lastActiveRef.current = data.lastActive; }, [data.lastActive]);

  // Når vi sist lagret aktivitet. Brukes til å lagre maks hvert 30. sekund.
  const lastSavedActivity = useRef(0);

  useEffect(() => {
    // Bare følg med når noen er logget inn.
    if (!data.loggedIn) return;

    // 1) Trykk og tastetrykk teller som aktivitet og flytter lastActive fram.
    //    Vi lagrer ikke oftere enn ACTIVITY_SAVE_EVERY_MS, så hvert trykk ikke skriver til localStorage.
    const onActivity = () => {
      // Sjekk grensen FØR trykket teller som aktivitet. Har enheten ligget i dvale i over
      // 15 minutter, kan det første trykket komme før tidsmåleren. Uten denne linja ville
      // trykket fornyet en innlogging som egentlig var utløpt.
      if (isSessionExpired(lastActiveRef.current)) { checkIdle(); return; }
      const now = Date.now();
      if (now - lastSavedActivity.current < ACTIVITY_SAVE_EVERY_MS) return;
      lastSavedActivity.current = now;
      lastActiveRef.current = now;
      setData(d => (d.loggedIn ? { ...d, lastActive: now } : d));
    };

    // 2) Er grensen nådd? Da logger vi ut på samme måte som knappen «Logg ut»
    //    (loggedIn: false og tilbake til innloggingen), og viser hvorfor.
    //    Vakta avsluttes ikke, akkurat som ved vanlig utlogging.
    const checkIdle = () => {
      if (!isSessionExpired(lastActiveRef.current)) return;
      setData(d => ({ ...d, loggedIn: false, lastActive: null }));
      reset({ name: 'login' });
      showToast({ text: t('idleLoggedOut') });
    };

    // 3) Sjekk med en gang appen blir synlig igjen, for eksempel når telefonen låses opp.
    //    Nettleseren setter ofte tidsmålere på pause i bakgrunnen, så vi kan ikke bare stole på dem.
    const onVisible = () => { if (document.visibilityState === 'visible') checkIdle(); };

    const options = { capture: true, passive: true } as const;
    window.addEventListener('pointerdown', onActivity, options);
    window.addEventListener('keydown', onActivity, options);
    document.addEventListener('visibilitychange', onVisible);
    const timer = window.setInterval(checkIdle, IDLE_CHECK_MS);

    // Rydd opp når brukeren logger ut eller appen lukkes.
    return () => {
      window.removeEventListener('pointerdown', onActivity, options);
      window.removeEventListener('keydown', onActivity, options);
      document.removeEventListener('visibilitychange', onVisible);
      window.clearInterval(timer);
    };
  }, [data.loggedIn, reset, showToast, t]);

  const avgSeconds = () => {
    const xs = Object.values(data.jobs).map(j => j.regSeconds).filter((n): n is number => typeof n === 'number');
    return xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null;
  };

  const value: Ctx = {
    ...data, screen: stack[stack.length - 1], go, back, reset, tab, t, toast, showToast, avgSeconds,
    positionEnabled, setPositionEnabled,
    hideToast: () => { window.clearTimeout(toastTimer.current); setToast(null); },
    setLang: (lang) => patch({ lang }),
    // Innlogget bruker og rolle. Ukjent bruker gir ansatt (laveste tilgang).
    user: userById(data.userId),
    role: userById(data.userId).role,
    // Logg inn: finn demobrukeren som hører til e-posten og husk id-en.
    // lastActive: Date.now() starter 15-minuttersklokka for automatisk utlogging (session.ts).
    login: (email) => patch({ loggedIn: true, userId: userByEmail(email).id, lastActive: Date.now() }),
    finishOnboarding: (withPasskey) => patch({ onboarded: true, hasPasskey: withPasskey }),
    logout: () => {
  // lastActive: null fjerner tidspunktet, så en gammel økt ikke kan gjenbrukes.
  patch({ loggedIn: false, lastActive: null });
  reset({ name: 'login' });
},
    startShift: () => { patch({ shiftStart: Date.now(), paused: false, shiftEndedSummary: null, events: [] }); addEvent('evStart'); },
    togglePause: () => { addEvent(data.paused ? 'evResume' : 'evPause'); patch(d => ({ paused: !d.paused })); },
    endShift: () => {
      const minutes = data.shiftStart ? Math.max(1, Math.round((Date.now() - data.shiftStart) / 60000)) : 0;
      patch({ shiftStart: null, paused: false, shiftEndedSummary: { minutes, done: Object.values(data.jobs).filter(j => j.done).length, avg: avgSeconds() } });
    },
    markDone: (jobId, info) => {
      const job = JOBS.find(j => j.id === jobId);
      patch(d => ({ jobs: { ...d.jobs, [jobId]: { ...d.jobs[jobId], done: true, doneAt: clock(), ...info } } }));
      if (job) {
        if (info.regSeconds != null) addEvent('evDone', { jobId: job.id, n: info.regSeconds });
        else addEvent('evDoneVoice', { jobId: job.id });
      }
    },
    undoDone: (jobId) => patch(d => {
      // Finn den siste hendelsen i vaktloggen som gjelder akkurat denne jobben.
      // Før fjernet vi bare den siste hendelsen, som kunne være en pause.
      const i = d.events.map(e => e.vars?.jobId).lastIndexOf(jobId);
      return {
        jobs: { ...d.jobs, [jobId]: { ...d.jobs[jobId], done: false, doneAt: undefined, regSeconds: undefined, byVoice: undefined } },
        events: i >= 0 ? d.events.filter((_, k) => k !== i) : d.events,
      };
    }),
    addPhoto: (jobId) => patch(d => ({ jobs: { ...d.jobs, [jobId]: { ...d.jobs[jobId], photos: d.jobs[jobId].photos + 1 } } })),
    nextJob: () => JOBS.find(j => !data.jobs[j.id]?.done),
    resetDemo: () => { const lang = data.lang; setData({ ...fresh(), lang }); reset({ name: 'language' }); },
    deleteMyData: () => {
  setData(emptyAfterDeletion(data.lang));
  setPositionEnabled(false);
  reset({ name: 'login' });
},
  };
  

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp må brukes inni AppProvider');
  return c;
}
