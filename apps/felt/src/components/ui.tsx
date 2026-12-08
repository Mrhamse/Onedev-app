import type { ReactNode } from 'react';
import { useApp } from '../state/AppContext';
import { JOBS } from '../data/jobs';
import type { Tab } from '../state/AppContext';
// Logoen «Dagen i felt». Vite gjør importen om til riktig filadresse i bygget.
import logo from '../assets/logo-svart-bakgrunn.svg';

// ---------- Ikoner (SVG-strek, 24x24) ----------
const PATHS = {
  back: <path d="M15 6l-6 6 6 6" />,
  chev: <path d="M9 6l6 6-6 6" />,
  home: <path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />,
  map: <><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" /><path d="M9 4v14M15 6v14" /></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>,
  phone: <path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  nav: <path d="M3 11l18-8-8 18-2-8-8-2z" />,
  check: <path d="M5 12l5 5 9-10" />,
  pin: <><path d="M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
  face: <><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" /><path d="M9 10v1M15 10v1M9 15c2 1.5 4 1.5 6 0" /></>,
  pause: <path d="M9 5v14M15 5v14" />,
  play: <path d="M7 5l12 7-12 7z" />,
  cam: <><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  edit: <path d="M4 20h4L19 9l-4-4L4 16z" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  shield: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
  msg: <path d="M4 5h16v11H9l-5 4z" />,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  bell: <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />,
  text: <path d="M3 6h14M10 6v13M15 12h6M18 12v7" />,
  moon: <path d="M21 14a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z" />,
  install: <><rect x="6" y="2" width="12" height="20" rx="2" /><path d="M9 11h6m-3-3v6m-1 4h2" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
  logout: <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />,
  stop: <rect x="7" y="7" width="10" height="10" rx="2" />,
  timer: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4M9 2h6" /></>,
  turn: <path d="M7 20V11a3 3 0 0 1 3-3h8M14 4l4 4-4 4" />,
  refresh: <path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" />,
};
export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22, color = 'currentColor', stroke = 1.9 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {PATHS[name]}
    </svg>
  );
}

// ---------- Knapper ----------
type Variant = 'primary' | 'secondary' | 'ghost' | 'soft' | 'danger';
export function Button({ children, onClick, variant = 'primary', icon, disabled, full = true, type = 'button' }: {
  children: ReactNode; onClick?: () => void; variant?: Variant; icon?: IconName; disabled?: boolean; full?: boolean; type?: 'button' | 'submit';
}) {
  return (
    <button type={type} className={`btn btn-${variant}${full ? ' btn-full' : ''}`} onClick={onClick} disabled={disabled}>
      {icon && <Icon name={icon} size={20} stroke={2.1} />}
      <span>{children}</span>
    </button>
  );
}

export function BackLink({ label, onClick }: { label: string; onClick: () => void }) {
  return <button className="back-link" onClick={onClick}><Icon name="back" size={20} stroke={2.2} />{label}</button>;
}

export function Chip({ children, tone = 'primary', icon }: { children: ReactNode; tone?: 'primary' | 'amber' | 'green' | 'grey' | 'red'; icon?: IconName }) {
  return <span className={`chip chip-${tone}`}>{icon && <Icon name={icon} size={15} stroke={2.2} />}{children}</span>;
}

// ---------- Skjermramme ----------
export function Page({ children, nav, bottom, className = '' }: { children: ReactNode; nav?: Tab; bottom?: ReactNode; className?: string }) {
  return (
    <div className={`page ${className}`}>
      <div className="page-body">{children}</div>
      <ToastView />
      {bottom && <div className="page-bottom">{bottom}</div>}
      {nav && <BottomNav active={nav} />}
    </div>
  );
}

// ---------- Fast bunnmeny ----------
export function BottomNav({ active }: { active: Tab }) {
  const { tab, go, t, nextJob, screen, jobs, shiftStart, paused, positionEnabled } = useApp();
  const left = JOBS.filter(j => !jobs[j.id]?.done).length;
  const shift = !shiftStart ? null : paused ? 'paused' : 'on';
  const shiftLabel = paused ? t('onBreak') : positionEnabled ? t('sharingFollows') : t('onShiftShort');

  // Trykk på fanen du allerede står på = rull til toppen. Ellers: gå til fanen (tømmer historikken).
  const press = (id: Tab) => {
    if ('vibrate' in navigator) navigator.vibrate(8);
    if (screen.name === id) {
      document.querySelector('.page-body')?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    tab(id);
  };

  const item = (id: Tab, icon: IconName, label: string, mark?: ReactNode) => (
    <button className={`nav-item${active === id ? ' active' : ''}`} onClick={() => press(id)} aria-current={active === id ? 'page' : undefined}>
      <span className="nav-icon">
        <Icon name={icon} size={22} stroke={active === id ? 2.2 : 1.8} />
        {mark}
      </span>
      <span>{label}</span>
    </button>
  );

  const job = nextJob();
  return (
    <nav className="bottom-nav" aria-label={t('mainMenu')}>
      {item('home', 'home', t('tabHome'),
        shiftStart && left > 0 ? <span className="nav-badge" aria-label={t('jobsLeft', { n: left })}>{left}</span> : null)}
      {item('map', 'map', t('tabMap'))}
      <button className="nav-mic" aria-label={t('tabTalk')} onClick={() => go({ name: 'voice', jobId: job?.id ?? 'kitchen' })}>
        <Icon name="mic" size={26} color="#fff" />
      </button>
      {item('shift', 'clock', t('tabShift'),
        shift ? <span className={`nav-dot ${shift}`} aria-label={shiftLabel} /> : null)}
      {item('profile', 'user', t('tabMe'))}
    </nav>
  );
}

export function ToastView() {
  const { toast, t, hideToast } = useApp();
  if (!toast) return null;
  return (
    <div className="toast" role="status">
      <span className="toast-text"><Icon name="check" size={18} color="#6EE7A0" stroke={2.6} />{toast.text}</span>
      {toast.undo && <button className="toast-undo" onClick={() => { toast.undo?.(); hideToast(); }}>{t('undo')}</button>}
    </div>
  );
}

export function Logo() {
  const { t } = useApp();
  return (
    <div className="logo">
      {/* Logoen har egne runde hjørner og svart bakgrunn, så den trenger ingen ekstra ramme */}
      <img src={logo} alt="Dagen i felt" width={40} height={40} />
      <div><div className="logo-name">OneDev</div><div className="logo-sub">{t('appTagline')}</div></div>
    </div>
  );
}
