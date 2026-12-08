// Tekster for talekontrollen (backlog #61330).
// Ligger her og ikke i i18n/translations.ts, så talekontrollen kan endres uten å røre den felles oversettelsesfila.
// Norsk og engelsk er kontrollert. De andre språkene bør sjekkes av noen som snakker språket.
import type { Lang } from '../i18n/translations';

export interface VoiceTexts {
  // Sagt høyt
  willMark: string;    // {job}
  cancelled: string;
  readJob: string;     // {job} {customer} {address} {start} {note}
  noNext: string;
  // Vist på skjermen
  cmdRead: string;
  cmdNextAddress: string;
  cmdPhoto: string;
  soundOn: string;
  soundOff: string;
  retry: string;
  errNotAllowed: string;
  errNoMic: string;
  errNetwork: string;
  errOther: string;
  privacy: string;
  sayCancel: string;
}

export const VOICE_TEXTS: Record<Lang, VoiceTexts> = {
  no: {
    willMark: '{job} markeres som fullført. Si avbryt for å stoppe.',
    cancelled: 'Avbrutt.',
    readJob: '{job} hos {customer}, {address}, klokka {start}. Beskjed fra kontoret: {note}',
    noNext: 'Du har ingen flere oppdrag i dag.',
    cmdRead: 'Les opp oppdraget',
    cmdNextAddress: 'Neste adresse',
    cmdPhoto: 'Ta bilde',
    soundOn: 'Opplesing: på',
    soundOff: 'Opplesing: av',
    retry: 'Lytt igjen',
    errNotAllowed: 'Mikrofonen er blokkert. Gi nettleseren tilgang til mikrofonen og trykk «Lytt igjen».',
    errNoMic: 'Fant ingen mikrofon. Skriv teksten i stedet.',
    errNetwork: 'Talegjenkjenningen trenger nett. Skriv teksten i stedet, eller prøv igjen når du har dekning.',
    errOther: 'Talegjenkjenningen stoppet. Trykk «Lytt igjen».',
    privacy: 'Talen tolkes av nettleseren. I Chrome og Edge sendes lyden til en skytjeneste.',
    sayCancel: 'Si «avbryt» eller trykk under for å stoppe.',
  },
  en: {
    willMark: '{job} will be marked as done. Say cancel to stop.',
    cancelled: 'Cancelled.',
    readJob: '{job} for {customer}, {address}, at {start}. Message from the office: {note}',
    noNext: 'You have no more jobs today.',
    cmdRead: 'Read out the job',
    cmdNextAddress: 'Next address',
    cmdPhoto: 'Take a photo',
    soundOn: 'Read aloud: on',
    soundOff: 'Read aloud: off',
    retry: 'Listen again',
    errNotAllowed: 'The microphone is blocked. Allow microphone access in the browser and tap “Listen again”.',
    errNoMic: 'No microphone found. Type the text instead.',
    errNetwork: 'Speech recognition needs a connection. Type the text instead, or try again when you have coverage.',
    errOther: 'Speech recognition stopped. Tap “Listen again”.',
    privacy: 'Speech is interpreted by the browser. In Chrome and Edge the audio is sent to a cloud service.',
    sayCancel: 'Say “cancel” or tap below to stop.',
  },
  pl: {
    willMark: '{job} zostanie oznaczone jako zakończone. Powiedz anuluj, aby przerwać.',
    cancelled: 'Anulowano.',
    readJob: '{job} u klienta {customer}, {address}, o godzinie {start}. Wiadomość z biura: {note}',
    noNext: 'Nie masz dziś więcej zleceń.',
    cmdRead: 'Przeczytaj zlecenie',
    cmdNextAddress: 'Następny adres',
    cmdPhoto: 'Zrób zdjęcie',
    soundOn: 'Czytanie na głos: wł.',
    soundOff: 'Czytanie na głos: wył.',
    retry: 'Słuchaj ponownie',
    errNotAllowed: 'Mikrofon jest zablokowany. Zezwól przeglądarce na dostęp do mikrofonu i naciśnij „Słuchaj ponownie”.',
    errNoMic: 'Nie znaleziono mikrofonu. Wpisz tekst.',
    errNetwork: 'Rozpoznawanie mowy wymaga internetu. Wpisz tekst albo spróbuj ponownie, gdy będzie zasięg.',
    errOther: 'Rozpoznawanie mowy zatrzymało się. Naciśnij „Słuchaj ponownie”.',
    privacy: 'Mowa jest rozpoznawana przez przeglądarkę. W Chrome i Edge dźwięk jest wysyłany do usługi w chmurze.',
    sayCancel: 'Powiedz „anuluj” lub naciśnij poniżej, aby przerwać.',
  },
  lt: {
    willMark: '{job} bus pažymėta kaip atlikta. Sakykite atšaukti, kad sustabdytumėte.',
    cancelled: 'Atšaukta.',
    readJob: '{job} pas {customer}, {address}, {start}. Žinutė iš biuro: {note}',
    noNext: 'Šiandien daugiau užduočių neturite.',
    cmdRead: 'Perskaityk užduotį',
    cmdNextAddress: 'Kitas adresas',
    cmdPhoto: 'Fotografuoti',
    soundOn: 'Skaitymas balsu: įj.',
    soundOff: 'Skaitymas balsu: išj.',
    retry: 'Klausytis vėl',
    errNotAllowed: 'Mikrofonas užblokuotas. Leiskite naršyklei naudoti mikrofoną ir paspauskite „Klausytis vėl“.',
    errNoMic: 'Mikrofonas nerastas. Įveskite tekstą.',
    errNetwork: 'Kalbos atpažinimui reikia interneto. Įveskite tekstą arba bandykite vėl, kai bus ryšys.',
    errOther: 'Kalbos atpažinimas sustojo. Paspauskite „Klausytis vėl“.',
    privacy: 'Kalbą atpažįsta naršyklė. „Chrome“ ir „Edge“ garsas siunčiamas į debesijos paslaugą.',
    sayCancel: 'Sakykite „atšaukti“ arba paspauskite žemiau.',
  },
  lv: {
    willMark: '{job} tiks atzīmēts kā pabeigts. Sakiet atcelt, lai apturētu.',
    cancelled: 'Atcelts.',
    readJob: '{job} pie {customer}, {address}, plkst. {start}. Ziņa no biroja: {note}',
    noNext: 'Šodien jums vairs nav uzdevumu.',
    cmdRead: 'Nolasi uzdevumu',
    cmdNextAddress: 'Nākamā adrese',
    cmdPhoto: 'Uzņemt foto',
    soundOn: 'Nolasīšana: ieslēgta',
    soundOff: 'Nolasīšana: izslēgta',
    retry: 'Klausīties vēlreiz',
    errNotAllowed: 'Mikrofons ir bloķēts. Atļaujiet pārlūkam piekļūt mikrofonam un nospiediet “Klausīties vēlreiz”.',
    errNoMic: 'Mikrofons nav atrasts. Ierakstiet tekstu.',
    errNetwork: 'Runas atpazīšanai vajag internetu. Ierakstiet tekstu vai mēģiniet vēlreiz, kad būs pārklājums.',
    errOther: 'Runas atpazīšana apstājās. Nospiediet “Klausīties vēlreiz”.',
    privacy: 'Runu atpazīst pārlūks. Chrome un Edge skaņa tiek sūtīta uz mākoņpakalpojumu.',
    sayCancel: 'Sakiet “atcelt” vai nospiediet zemāk.',
  },
  ro: {
    willMark: '{job} va fi marcată ca terminată. Spuneți anulează pentru a opri.',
    cancelled: 'Anulat.',
    readJob: '{job} la {customer}, {address}, la ora {start}. Mesaj de la birou: {note}',
    noNext: 'Nu mai aveți lucrări astăzi.',
    cmdRead: 'Citește lucrarea',
    cmdNextAddress: 'Adresa următoare',
    cmdPhoto: 'Fă o poză',
    soundOn: 'Citire cu voce: pornită',
    soundOff: 'Citire cu voce: oprită',
    retry: 'Ascultă din nou',
    errNotAllowed: 'Microfonul este blocat. Permiteți accesul browserului la microfon și apăsați „Ascultă din nou”.',
    errNoMic: 'Nu s-a găsit niciun microfon. Scrieți textul.',
    errNetwork: 'Recunoașterea vocală are nevoie de internet. Scrieți textul sau încercați din nou când aveți semnal.',
    errOther: 'Recunoașterea vocală s-a oprit. Apăsați „Ascultă din nou”.',
    privacy: 'Vorbirea este interpretată de browser. În Chrome și Edge sunetul este trimis unui serviciu cloud.',
    sayCancel: 'Spuneți „anulează” sau apăsați mai jos pentru a opri.',
  },
};

export const voiceText = (lang: Lang) => VOICE_TEXTS[lang] ?? VOICE_TEXTS.no;

export function fill(s: string, vars: Record<string, string>): string {
  return s.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);
}
