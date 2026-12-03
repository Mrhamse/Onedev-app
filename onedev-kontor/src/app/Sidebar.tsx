import { roleLabels, type OfficeAccount } from '../features/login/demoAccounts';

export type OfficeView = 'overview' | 'map';

export function Sidebar({ view, role, onNavigate, onLogout }: {
  view: OfficeView;
  role: OfficeAccount['role'];
  onNavigate: (view: OfficeView) => void;
  onLogout: () => void;
}) {
  return (
    <aside className="sidebar">
      <div className="brand"><strong>OneDev</strong><span>Kontor</span></div>
      <nav aria-label="Arbeidsområde">
        <p className="eyebrow">Arbeidsområde</p>
        <button onClick={() => onNavigate('overview')} aria-current={view === 'overview' ? 'page' : undefined}>Dagens oppdrag</button>
        <button onClick={() => onNavigate('map')} aria-current={view === 'map' ? 'page' : undefined}>Oppdragskart</button>
      </nav>
      <div className="role"><p className="eyebrow">Tilgang</p><p>{roleLabels[role]}</p></div>
      <button className="logout" onClick={onLogout}>Logg ut</button>
    </aside>
  );
}
