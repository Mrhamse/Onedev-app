
import { useState } from 'react';
import { useApp } from '../state/AppContext';

export function MyDataScreen() {
  const { loggedIn, hasPasskey, jobs, events, deleteMyData, go } = useApp();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const completedJobs = Object.values(jobs).filter(
    job => job.done
  ).length;

  const photoCount = Object.values(jobs).reduce(
    (total, job) => total + (job.photos ?? 0),
    0
  );

  return (
    <main className="page">
      <button onClick={() => go({ name: 'profile' })}>
        ← Tilbake
      </button>

      <h1>Mine data</h1>
      <p>
        Her kan du se en oversikt over opplysninger som er lagret
        i denne appen.
      </p>

      <section>
        <h2>Lagrede opplysninger</h2>
        <p>Innlogget: {loggedIn ? 'Ja' : 'Nei'}</p>
        <p>Passkey aktivert: {hasPasskey ? 'Ja' : 'Nei'}</p>
        <p>Fullførte arbeidsoppgaver: {completedJobs}</p>
        <p>Registrerte bilder: {photoCount}</p>
        <p>Registrerte hendelser: {events.length}</p>
      </section>

      <section>
        <h2>Slett mine data</h2>
        <p>
          Du kan slette de lagrede opplysningene fra denne
          prototypen. Dette kan ikke angres.
        </p>

        {!confirmDelete ? (
          <button onClick={() => setConfirmDelete(true)}>
            Slett mine data
          </button>
        ) : (
          <>
            <p>Er du sikker på at du vil slette opplysningene?</p>
            <button onClick={deleteMyData}>
              Ja, slett dataene mine
            </button>
            <button onClick={() => setConfirmDelete(false)}>
              Avbryt
            </button>
          </>
        )}
      </section>
    </main>
  );
}
