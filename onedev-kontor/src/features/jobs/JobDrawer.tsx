import { useEffect, useRef, type MouseEvent } from 'react';
import { Badge } from '../../components/Badge';
import { JobDetails } from './JobDetails';
import { formatDate, type OfficeJob } from './jobView';
import type { JobHandling } from './useJobHandling';
import './jobDrawer.css';

export function JobDrawer({ job, open, onClose, onAfterClose, onShowOnMap, handling }: {
  job: OfficeJob;
  open: boolean;
  onClose: () => void;
  onAfterClose: () => void;
  onShowOnMap?: () => void;
  handling: JobHandling;
}) {
  const drawer = useRef<HTMLDialogElement>(null);
  const needsAttention = job.attention.late || job.attention.followUp;
  const handled = !needsAttention && Boolean(job.handled?.late || job.handled?.followUp);
  const saving = handling.savingId === job.id;
  const canHandle = needsAttention && handling.savingId === undefined;
  const message = handling.notice?.jobId === job.id && handling.notice.kind === 'error'
    ? handling.notice.text
    : '';
  const showHandle = needsAttention || handled || saving || Boolean(message);
  let handleLabel = needsAttention ? 'Merk som håndtert' : 'Ingen aktiv oppfølging';
  if (handled) handleLabel = 'Håndtert';
  if (saving) handleLabel = 'Lagrer …';

  // React styrer når dialogen er åpen, også om vi lukker og åpner den igjen raskt.
  useEffect(() => {
    const dialog = drawer.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) {
      dialog.close();
      onAfterClose();
    }
  }, [open, onAfterClose]);

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      onClose();
    }
  }

  return (
    <dialog ref={drawer} className="job-drawer" aria-labelledby="job-drawer-title"
      onClick={closeOnBackdrop} onCancel={event => { event.preventDefault(); onClose(); }}>
      <header className="drawer-header">
        <div className="drawer-title">
          <h2 id="job-drawer-title">{job.displayTitle}</h2>
          <button className="button drawer-close" type="button" aria-label="Lukk oppdrag"
            onClick={onClose}>
            Lukk
          </button>
        </div>
        <p className="muted">{job.address}</p>
        <p className="muted"><time dateTime={job.date}>{formatDate(job.date)}</time> · kl. {job.start}–{job.end}</p>
        <div className="status-badges">
          <Badge tone={job.statusTone}>{job.displayStatus}</Badge>
          {job.attention.followUp && <Badge tone="warning">Oppfølging</Badge>}
        </div>
        {(showHandle || onShowOnMap) && (
          <div className="drawer-actions">
            {showHandle && (
              <button type="button" className={needsAttention ? 'button primary drawer-handle' : 'button drawer-handle'}
                aria-disabled={!canHandle} data-handled={handled || undefined}
                onClick={() => { if (canHandle) void handling.handle(job); }}>
                {handled && <span aria-hidden="true">✓ </span>}<span aria-live="polite">{handleLabel}</span>
              </button>
            )}
            {onShowOnMap && (
              <button type="button" className={needsAttention ? 'button drawer-map' : 'button primary drawer-map'} onClick={onShowOnMap}>
                Vis på kart
              </button>
            )}
          </div>
        )}
        <p className="handling-message" data-kind="error" role="status">{message}</p>
      </header>
      <JobDetails job={job} />
    </dialog>
  );
}
