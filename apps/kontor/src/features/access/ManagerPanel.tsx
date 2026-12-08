import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { formatTimestamp } from '../jobs/jobView';
import { PositionMap } from './PositionMap';
import './managerPanel.css';

export interface PositionAccess {
  at: string;
  viewer: string;
  employee: string;
  reason: string;
}

export interface SecurityEvent {
  at: string;
  kind: 'login' | 'logout' | 'failed-login';
  actor: string;
}

const reasons = ['Planlegge neste oppdrag', 'Kunde venter', 'Sikkerhet/HMS'];
const positionSeconds = 60;
const securityLabels: Record<SecurityEvent['kind'], string> = {
  login: 'Innlogging',
  logout: 'Utlogging',
  'failed-login': 'Mislykket innlogging',
};

export function ManagerPanel({ viewer, workers, positionDisabled, positionLog, securityLog, onPositionAccess }: {
  viewer: string;
  workers: string[];
  positionDisabled: string[];
  positionLog: PositionAccess[];
  securityLog: SecurityEvent[];
  onPositionAccess: (entry: PositionAccess) => void;
}) {
  const [employee, setEmployee] = useState('');
  const [reason, setReason] = useState('');
  const [reveal, setReveal] = useState<{ employee: string; expiresAt: number }>();
  const [seconds, setSeconds] = useState(positionSeconds);
  const positionPanel = useRef<HTMLElement>(null);
  const hideButton = useRef<HTMLButtonElement>(null);
  const reasonSelect = useRef<HTMLSelectElement>(null);
  const selectedEmployee = workers.includes(employee) ? employee : '';
  const positionAvailable = reveal !== undefined && workers.includes(reveal.employee);
  const hidePosition = useCallback(() => {
    const restoreFocus = positionPanel.current?.contains(document.activeElement);
    setReveal(undefined);
    if (restoreFocus) window.requestAnimationFrame(() => reasonSelect.current?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => {
    if (!reveal) return;
    if (!positionAvailable) {
      hidePosition();
      return;
    }

    hideButton.current?.focus({ preventScroll: true });
    // Fristen følger klokka selv om nettleseren setter fanen på pause.
    const interval = window.setInterval(() => {
      const remaining = Math.ceil((reveal.expiresAt - Date.now()) / 1_000);
      if (remaining <= 0) hidePosition();
      else setSeconds(remaining);
    }, 1_000);
    const timeout = window.setTimeout(hidePosition, Math.max(0, reveal.expiresAt - Date.now()));
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [reveal, positionAvailable, hidePosition]);

  function showPosition(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedEmployee || !reasons.includes(reason) || positionAvailable) return;

    const now = Date.now();
    setReveal({ employee: selectedEmployee, expiresAt: now + positionSeconds * 1_000 });
    setSeconds(positionSeconds);
    // Vi lagrer begrunnelsen i loggen og tømmer feltet før neste oppslag.
    setReason('');
    onPositionAccess({ at: new Date(now).toISOString(), viewer, employee: selectedEmployee, reason });
  }

  return (
    <details className="panel disclosure manager-panel" onToggle={event => {
      if (!event.currentTarget.open) setReveal(undefined);
    }}>
      <summary>Lederinnsyn</summary>
      <div className="manager-content">
        <section aria-labelledby="position-title" className="manager-section">
          <h2 id="position-title">Ansattposisjon</h2>
          {/* Samme løfte som feltappen gir den ansatte: ingen sporing utenfor vakt */}
          <p className="muted">Simulert posisjon vises bare for ansatte som er på vakt og har posisjon slått på.</p>
          {positionDisabled.length > 0 && <p className="muted" role="status">Posisjon er slått av for {positionDisabled.join(', ')}.</p>}
          {workers.length ? (
            <form className="manager-form" onSubmit={showPosition}>
              <div className="manager-field">
                <label htmlFor="position-employee">Ansatt med posisjon på</label>
                <select id="position-employee" value={selectedEmployee} required
                  disabled={positionAvailable} onChange={event => setEmployee(event.target.value)}>
                  <option value="">Velg ansatt</option>
                  {workers.map(worker => <option key={worker} value={worker}>{worker}</option>)}
                </select>
              </div>
              <div className="manager-field">
                <label htmlFor="position-reason">Begrunnelse</label>
                <select ref={reasonSelect} id="position-reason" value={reason} required
                  disabled={positionAvailable} onChange={event => setReason(event.target.value)}>
                  <option value="">Velg begrunnelse</option>
                  {reasons.map(item => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
              <button type="submit" className="button primary"
                disabled={!selectedEmployee || !reason || positionAvailable}>Vis posisjon</button>
            </form>
          ) : <p className="muted">Ingen posisjoner er tilgjengelige nå.</p>}
          {reveal && positionAvailable && (
            <figure ref={positionPanel} className="manager-position" aria-labelledby="position-caption">
              <PositionMap />
              <figcaption>
                <div>
                  <strong id="position-caption" role="status">Simulert posisjon for {reveal.employee}</strong>
                  <small className="manager-position-countdown">{seconds} sek igjen</small>
                </div>
                <button ref={hideButton} type="button" className="button" onClick={hidePosition}>Skjul posisjon</button>
              </figcaption>
            </figure>
          )}
        </section>
        <details className="position-log manager-log">
          <summary>Tilgangslogg</summary>
          {!positionLog.length ? <p className="muted">Ingen posisjonsoppslag ennå.</p> : (
            <ul>
              {[...positionLog].sort((a, b) => b.at.localeCompare(a.at)).map((entry, index) => (
                <li key={entry.at + entry.employee + index}>
                  <time dateTime={entry.at}>{formatTimestamp(entry.at)}</time>
                  <strong>{entry.viewer} så posisjonen til {entry.employee}</strong>
                  <small>{entry.reason}</small>
                </li>
              ))}
            </ul>
          )}
        </details>
        <details className="security-log manager-log">
          <summary>Sikkerhetslogg</summary>
          {!securityLog.length ? <p className="muted">Ingen innloggingshendelser ennå.</p> : (
            <ul>
              {[...securityLog].sort((a, b) => b.at.localeCompare(a.at)).map((entry, index) => (
                <li key={entry.at + entry.kind + index}>
                  <time dateTime={entry.at}>{formatTimestamp(entry.at)}</time>
                  <strong>{securityLabels[entry.kind]}</strong>
                  <small>{entry.actor}</small>
                </li>
              ))}
            </ul>
          )}
        </details>
      </div>
    </details>
  );
}
