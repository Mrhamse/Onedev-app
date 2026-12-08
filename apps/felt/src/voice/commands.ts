// Tolking av talekommandoer (backlog #61330).
// Ren logikk uten nettleser-API, så den kan testes med `node --test tests/`.
import type { Lang } from '../i18n/translations';

export type Intent =
  | 'done'          // marker oppdraget som fullført
  | 'call'          // ring kunden
  | 'nextJob'       // åpne neste oppdrag i dagsplanen
  | 'navigateNext'  // vis veien til neste adresse
  | 'navigate'      // vis veien til dette oppdraget
  | 'readJob'       // les opp oppdraget
  | 'photo'         // ta bilde
  | 'cancel'        // avbryt / angre
  | 'none';

type Words = Record<Exclude<Intent, 'none'>, string[]> & { negation: string[] };

// Rekkefølgen her er rekkefølgen kommandoene sjekkes i.
// Lengre og mer spesifikke uttrykk kommer før korte («neste adresse» før «naviger»).
const ORDER: Exclude<Intent, 'none'>[] = ['cancel', 'navigateNext', 'nextJob', 'readJob', 'photo', 'call', 'navigate', 'done'];

// Kommandoord per språk. Norsk og engelsk er testet. De andre språkene bør sjekkes av noen som snakker språket.
// Bare «marker» er bevisst fjernet: det utløste «fullført» uten at brukeren sa hva som skulle markeres.
export const COMMAND_WORDS: Record<Lang, Words> = {
  no: {
    done: ['ferdig', 'fullført', 'marker som ferdig', 'marker som fullført', 'marker ferdig'],
    call: ['ring', 'ring kunden'],
    nextJob: ['neste oppdrag', 'neste jobb'],
    navigateNext: ['neste adresse'],
    navigate: ['naviger', 'vis veien', 'kjør dit'],
    readJob: ['les opp', 'les oppdraget', 'hva er oppdraget'],
    photo: ['ta bilde', 'ta et bilde', 'kamera'],
    cancel: ['avbryt', 'angre', 'stopp'],
    negation: ['ikke', 'ikkje', 'aldri'],
  },
  en: {
    done: ['done', 'finished', 'complete', 'mark as done', 'mark done', 'mark as complete'],
    call: ['call', 'call the customer'],
    nextJob: ['next job'],
    navigateNext: ['next address'],
    navigate: ['navigate', 'directions', 'show the way'],
    readJob: ['read out', 'read the job', 'what is the job'],
    photo: ['take a photo', 'take a picture', 'camera'],
    cancel: ['cancel', 'undo', 'stop'],
    negation: ['not', "don't", 'dont', 'never', "isn't", "haven't"],
  },
  pl: {
    done: ['zakończone', 'gotowe', 'skończone', 'oznacz jako zakończone'],
    call: ['zadzwoń', 'zadzwoń do klienta'],
    nextJob: ['następne zlecenie'],
    navigateNext: ['następny adres'],
    navigate: ['nawiguj', 'pokaż drogę'],
    readJob: ['przeczytaj', 'przeczytaj zlecenie'],
    photo: ['zrób zdjęcie', 'aparat'],
    cancel: ['anuluj', 'cofnij', 'stop'],
    negation: ['nie'],
  },
  lt: {
    done: ['atlikta', 'baigta', 'pažymėti kaip atliktą'],
    call: ['skambinti', 'skambink'],
    nextJob: ['kita užduotis'],
    navigateNext: ['kitas adresas'],
    navigate: ['naviguoti', 'rodyk kelią'],
    readJob: ['perskaityk', 'perskaityk užduotį'],
    photo: ['fotografuok', 'kamera'],
    cancel: ['atšaukti', 'atšauk', 'stop'],
    negation: ['ne', 'nėra'],
  },
  lv: {
    done: ['pabeigts', 'gatavs', 'atzīmēt kā pabeigtu'],
    call: ['zvanīt', 'zvani'],
    nextJob: ['nākamais uzdevums'],
    navigateNext: ['nākamā adrese'],
    navigate: ['navigēt', 'rādi ceļu'],
    readJob: ['nolasi', 'nolasi uzdevumu'],
    photo: ['uzņem foto', 'kamera'],
    cancel: ['atcelt', 'atsaukt', 'stop'],
    negation: ['ne', 'nav'],
  },
  ro: {
    done: ['gata', 'terminat', 'marchează ca terminat'],
    call: ['sună', 'sună clientul'],
    nextJob: ['lucrarea următoare'],
    navigateNext: ['adresa următoare'],
    navigate: ['navighează', 'arată drumul'],
    readJob: ['citește', 'citește lucrarea'],
    photo: ['fă o poză', 'cameră'],
    cancel: ['anulează', 'oprește', 'stop'],
    negation: ['nu'],
  },
};

// Kommandoer er korte. Lengre tekst er diktering av resultatet, ikke en kommando.
export const MAX_COMMAND_WORDS = 8;

// Små bokstaver, uten tegnsetting og uten aksenter (ș og ş blir like), med mellomrom rundt.
// Da kan vi sjekke hele ord med includes(' ord ').
export function normalize(text: string): string {
  const plain = text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[’`]/g, "'");
  return ` ${plain.replace(/[^\p{L}\p{N}'\s]/gu, ' ').replace(/\s+/g, ' ').trim()} `;
}

const hasPhrase = (norm: string, phrases: string[]) => phrases.some(p => norm.includes(normalize(p)));

export function matchCommand(text: string, lang: Lang): Intent {
  const norm = normalize(text);
  const wordCount = norm.trim() ? norm.trim().split(' ').length : 0;
  if (wordCount === 0 || wordCount > MAX_COMMAND_WORDS) return 'none';
  const w = COMMAND_WORDS[lang] ?? COMMAND_WORDS.no;
  // «avbryt» skal alltid virke, også i «nei, avbryt» eller «ikke lagre, avbryt».
  if (hasPhrase(norm, w.cancel)) return 'cancel';
  // «ikke ferdig ennå» eller «ikke ring» skal ikke utløse noe.
  if (hasPhrase(norm, w.negation)) return 'none';
  for (const intent of ORDER) if (intent !== 'cancel' && hasPhrase(norm, w[intent])) return intent;
  return 'none';
}

// Neste oppdrag i dagsplanen etter det brukeren står i, som ikke er fullført.
// Går rundt til starten av dagen hvis det finnes et tidligere oppdrag som ikke er gjort.
export function nextJobAfter<T extends { id: string }>(jobs: T[], currentId: string, isDone: (id: string) => boolean): T | undefined {
  const i = jobs.findIndex(j => j.id === currentId);
  const ordered = i < 0 ? jobs : [...jobs.slice(i + 1), ...jobs.slice(0, i)];
  return ordered.find(j => j.id !== currentId && !isDone(j.id));
}
