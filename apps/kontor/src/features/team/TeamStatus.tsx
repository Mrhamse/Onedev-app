import { Badge } from '../../components/Badge';
import { formatShiftLength, type demoTeamForDate } from './demoShifts';

const positionLabels = {
  shared: 'Posisjon deles',
  hidden: 'Posisjon spores ikke',
  disabled: 'Posisjon er slått av',
};

export function TeamStatus({ team }: { team: ReturnType<typeof demoTeamForDate> }) {
  return (
    <details className="panel disclosure team-panel">
      <summary>
        Ansatte
        <small>Planlagte vakter · demo</small>
      </summary>
      {/* Personvernløftet fra feltappen, synlig også for kontoret */}
      {team.some(worker => worker.tracking) && (
        <p className="muted">Simulert posisjon er tilgjengelig på vakt når den ansatte har posisjon slått på.</p>
      )}
      {!team.length && <p className="empty">Ingen vaktplan for denne dagen.</p>}
      <ul className="team-list">
        {team.map(worker => (
          <li key={worker.name}>
            <span className="worker-initials" aria-hidden="true">{worker.initials}</span>
            <div className="worker-details">
              <strong>{worker.name}</strong>
              {worker.shift && (
                <small className="worker-shift">
                  <time dateTime={worker.shift.start}>{worker.shift.start}</time>–<time dateTime={worker.shift.end}>{worker.shift.end}</time>
                  {' · '}{formatShiftLength(worker.shift)}
                </small>
              )}
              {/* I dag: vis tydelig om posisjonen deles eller ikke spores */}
              {worker.tracking && (
                <small className="worker-shift">
                  {positionLabels[worker.tracking]}
                </small>
              )}
            </div>
            {worker.status && <Badge tone={worker.status.tone}>{worker.status.label}</Badge>}
          </li>
        ))}
      </ul>
    </details>
  );
}
