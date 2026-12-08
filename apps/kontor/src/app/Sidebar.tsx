import type { OfficeAccount } from '../features/login/demoAccounts';
// Rollenavnet hentes fra den felles tilgangsmodulen (samme for feltapp og kontorweb)
import { ROLE_LABELS } from '@onedev/shared/roles';
// Logoen «Dagen i felt». Vite gjør importen om til riktig filadresse i bygget.
import logo from '../assets/logo-svart-bakgrunn.svg';

export type OfficeView = 'overview' | 'map';

export function Sidebar({ view, role, onNavigate, onLogout }: {
  view: OfficeView;
  role: OfficeAccount['role'];
  onNavigate: (view: OfficeView) => void;
  onLogout: () => void;
}) {
  return (
    <aside className="sidebar">
      {/* .brand er et grid, så logoen legger seg på egen linje over navnet */}
      <div className="brand"><img src={logo} alt="Dagen i felt" width={40} height={40} /><strong>OneDev</strong><span>Kontor</span></div>
      <nav aria-label="Arbeidsområde">
        <p className="eyebrow">Arbeidsområde</p>
        <button onClick={() => onNavigate('overview')} aria-current={view === 'overview' ? 'page' : undefined}>Dagens oppdrag</button>
        <button onClick={() => onNavigate('map')} aria-current={view === 'map' ? 'page' : undefined}>Oppdragskart</button>
      </nav>
      <div className="role"><p className="eyebrow">Tilgang</p><p>{ROLE_LABELS[role]}</p></div>
      <button className="logout" onClick={onLogout}>Logg ut</button>
    </aside>
  );
}
