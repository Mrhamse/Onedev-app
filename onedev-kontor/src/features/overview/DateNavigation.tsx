export type DayDirection = 'previous' | 'next';

const dayFormat = new Intl.DateTimeFormat('nb-NO', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Oslo',
});

export function DateNavigation({ date, today, previous, next, onSelect }: {
  date: string;
  today: string;
  previous?: string;
  next?: string;
  onSelect: (date: string) => void;
}) {
  return (
    <div className="date-navigation" role="group" aria-label="Velg arbeidsdag">
      <div className="date-stepper">
        <button type="button" className="button date-step" aria-label="Forrige dag"
          aria-disabled={!previous} onClick={() => { if (previous) onSelect(previous); }}>
          <span aria-hidden="true">‹</span>
        </button>
        <time dateTime={date} aria-live="polite">{dayFormat.format(new Date(date))}</time>
        <button type="button" className="button date-step" aria-label="Neste dag"
          aria-disabled={!next} onClick={() => { if (next) onSelect(next); }}>
          <span aria-hidden="true">›</span>
        </button>
      </div>
      <button type="button" className="button date-today" aria-disabled={date === today}
        onClick={() => { if (date !== today) onSelect(today); }}>
        I dag
      </button>
    </div>
  );
}
