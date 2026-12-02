import { useEffect, useState } from 'react';
import { Badge } from '../../components/Badge';
import type { OfficeJob } from '../jobs/jobView';
import { knownCoordinates, lookupCoordinates } from './addressLocations';
import { MapCanvas, type MapSelection } from './MapCanvas';

export function JobMap({ jobs, selected, selection, onSelect, onReset, onOpen }: {
  jobs: OfficeJob[];
  selected?: OfficeJob;
  selection: MapSelection;
  onSelect: (id: string) => void;
  onReset: () => void;
  onOpen: (id: string) => void;
}) {
  const addressKey = JSON.stringify([...new Set(jobs.map(job => job.address.trim()).filter(Boolean))]);
  const [checkedAddresses, setCheckedAddresses] = useState<string>();
  const loading = checkedAddresses !== addressKey;

  useEffect(() => {
    const addresses: string[] = JSON.parse(addressKey);
    let active = true;
    void Promise.all(addresses.map(lookupCoordinates)).then(() => {
      if (active) setCheckedAddresses(addressKey);
    });
    return () => { active = false; };
  }, [addressKey]);

  const markers = jobs.flatMap((job, index) => {
    const point = knownCoordinates(job.address);
    return point ? [{ id: job.id, label: `${job.displayTitle}, ${job.address}`, number: index + 1, point }] : [];
  });
  const caption = loading && markers.length < jobs.length
    ? 'Henter koordinater …'
    : `${markers.length} av ${jobs.length} oppdragsadresser på kartet`;

  return (
    <div className="workspace-grid map-grid">
      <section aria-label="Kart over oppdrag">
        <div className="map-toolbar">
          <p className="map-caption" role="status">{caption}</p>
          <button type="button" className="button" onClick={onReset}>
            Vis hele kartet
          </button>
        </div>
        <MapCanvas markers={markers} selection={selection} selectedId={selected?.id} onSelect={onSelect} />
      </section>
      <div className="map-panels">
        {selected && (
          <section className="panel selected-job" aria-label="Valgt oppdrag">
            <div aria-live="polite">
              <p className="eyebrow">Valgt oppdrag</p>
              <h2>{selected.displayTitle}</h2>
              <p className="muted">{selected.address}</p>
              <p className="muted">{selected.start} · {selected.assignedTo}</p>
              <div className="status-badges">
                <Badge tone={selected.statusTone}>{selected.displayStatus}</Badge>
                {selected.attention.followUp && <Badge tone="warning">Oppfølging</Badge>}
              </div>
            </div>
            <button className="button" onClick={() => onOpen(selected.id)}>Åpne oppdrag</button>
          </section>
        )}
        <section className="panel map-jobs">
          <h2>Oppdrag på valgt dato</h2>
          {!jobs.length && <p>Ingen oppdrag denne dagen.</p>}
          {jobs.map((job, index) => (
            <button key={job.id} className="map-job" aria-pressed={selected?.id === job.id} onClick={() => onSelect(job.id)}>
              <strong>{index + 1} · {job.displayTitle}</strong><small>{job.start} · {job.address}</small>
              {!loading && !knownCoordinates(job.address) && <small>Adresse uten kartmarkør</small>}
            </button>
          ))}
        </section>
      </div>
    </div>
  );
}
