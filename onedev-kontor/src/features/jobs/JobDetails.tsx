import { formatDate, formatTimestamp, type OfficeJob } from './jobView';

export function JobDetails({ job }: { job: OfficeJob }) {
  const fields = [
    ['Kunde', job.customer],
    ['Ansvarlig', job.assignedTo],
    ['Sist oppdatert', job.updatedAt ? formatTimestamp(job.updatedAt) : 'Ingen oppdatering ennå'],
  ];

  return (
    <div className="details-grid">
      <section className="panel detail-card">
        <h2>Oppdragsinformasjon</h2>
        <dl>{fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </section>
      <section className="panel detail-card">
        <h2>Registrering fra felt</h2>
        <dl>
          <div><dt>Resultat</dt><dd>{job.fieldNote || 'Ingen resultater registrert ennå.'}</dd></div>
          <div><dt>Registreringstid</dt><dd>{job.regSeconds == null ? '–' : `${job.regSeconds} sek`}</dd></div>
          <div><dt>Antall bilder</dt><dd>{job.photos ?? '–'}</dd></div>
          <div><dt>Neste steg</dt><dd>{job.followUp?.action ?? 'Ingen planlagt oppfølging.'}</dd></div>
          {job.followUp?.dueDate && <div><dt>Frist</dt><dd>{formatDate(job.followUp.dueDate)}</dd></div>}
          {job.handled?.followUp && job.followUp && <div><dt>Oppfølging</dt><dd>Håndtert</dd></div>}
        </dl>
      </section>
    </div>
  );
}
