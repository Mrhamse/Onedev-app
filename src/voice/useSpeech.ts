// Talegjenkjenning og opplesing via nettleserens innebygde Web Speech API (backlog #61330).
// Ingen nye pakker. Gjenkjenning finnes i Chrome, Edge og Safari, ikke i Firefox.
import { useCallback, useEffect, useRef, useState } from 'react';

// --- Minimal typing av Web Speech API ---
interface SRResult { isFinal: boolean; 0: { transcript: string } }
interface SREvent { resultIndex: number; results: ArrayLike<SRResult> }
interface SRErrorEvent { error: string }
interface SR {
  lang: string; continuous: boolean; interimResults: boolean;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: SREvent) => void) | null; onend: (() => void) | null; onerror: ((e: SRErrorEvent) => void) | null;
}
type SRCtor = new () => SR;
const getSR = (): SRCtor | undefined => {
  const w = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

export type SpeechError = 'not-allowed' | 'no-mic' | 'network' | 'other';

// Feil som betyr at det ikke nytter å starte på nytt av seg selv.
function classify(code: string): SpeechError | null {
  switch (code) {
    case 'no-speech': case 'aborted': return null; // stillhet eller avbrutt av oss: start på nytt
    case 'not-allowed': case 'service-not-allowed': return 'not-allowed';
    case 'audio-capture': return 'no-mic';
    case 'network': return 'network';
    default: return 'other';
  }
}

/**
 * Lytter kontinuerlig og starter på nytt når nettleseren stopper etter en pause.
 * `text` er alt som er sagt (inkludert foreløpig tekst). `finalText` er bare ferdig tolket tekst,
 * og det er den kommandoer skal sjekkes mot, så halve ord ikke utløser noe.
 */
export function useSpeechRecognition(speechLang: string, { autoStart = true } = {}) {
  const supported = !!getSR();
  const [text, setTextState] = useState('');
  const [finalText, setFinalText] = useState('');
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<SpeechError | null>(null);
  const srRef = useRef<SR | null>(null);
  const wantRef = useRef(false);       // skal vi lytte nå?
  const finalRef = useRef('');
  const restarts = useRef<number[]>([]);

  const tryStart = useCallback(() => {
    const sr = srRef.current;
    if (!sr) return;
    try { sr.start(); setListening(true); } catch { /* lytter allerede */ }
  }, []);

  useEffect(() => {
    const Ctor = getSR();
    if (!Ctor) return;
    const sr = new Ctor();
    sr.lang = speechLang;
    sr.continuous = true;
    sr.interimResults = true;
    sr.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalRef.current += r[0].transcript + ' '; else interim += r[0].transcript;
      }
      setFinalText(finalRef.current.trim());
      setTextState((finalRef.current + interim).trim());
    };
    sr.onerror = (e) => {
      const err = classify(e.error);
      if (err) { wantRef.current = false; setError(err); }
    };
    sr.onend = () => {
      if (!wantRef.current) { setListening(false); return; }
      // Nettleseren stopper etter en pause. Start igjen, men ikke i en evig løkke hvis den stopper med en gang.
      const now = Date.now();
      restarts.current = [...restarts.current.filter(t => now - t < 10000), now];
      if (restarts.current.length > 5) { wantRef.current = false; setListening(false); setError('other'); return; }
      tryStart();
    };
    srRef.current = sr;
    if (autoStart) { wantRef.current = true; tryStart(); }
    return () => {
      wantRef.current = false;
      sr.onend = null; sr.onresult = null; sr.onerror = null;
      try { sr.abort(); } catch { /* allerede stoppet */ }
      srRef.current = null;
    };
  }, [speechLang, autoStart, tryStart]);

  const stop = useCallback(() => {
    wantRef.current = false;
    setListening(false);
    try { srRef.current?.stop(); } catch { /* allerede stoppet */ }
  }, []);

  // Start på nytt med tom tekst, f.eks. etter opplesing eller en feil.
  const restart = useCallback(() => {
    finalRef.current = '';
    setFinalText('');
    setTextState('');
    setError(null);
    restarts.current = [];
    wantRef.current = true;
    tryStart();
  }, [tryStart]);

  // Når brukeren retter teksten for hånd, fortsetter talen etter det som står der.
  const setText = useCallback((v: string) => {
    finalRef.current = v ? v + ' ' : '';
    setTextState(v);
  }, []);

  return { supported, text, finalText, listening, error, stop, restart, setText };
}

// --- Opplesing (speechSynthesis) ---

const FEEDBACK_KEY = 'onedev-voice-feedback';
export const feedbackEnabled = () => { try { return localStorage.getItem(FEEDBACK_KEY) !== 'off'; } catch { return true; } };
export const setFeedbackEnabled = (on: boolean) => { try { localStorage.setItem(FEEDBACK_KEY, on ? 'on' : 'off'); } catch { /* ingen lagring */ } };

function pickVoice(synth: SpeechSynthesis, speechLang: string): SpeechSynthesisVoice | null | undefined {
  const voices = synth.getVoices();
  if (!voices.length) return null; // stemmene er ikke lastet ennå: la nettleseren velge ut fra språket
  const prefixes = speechLang.startsWith('nb') ? ['nb', 'no', 'nn'] : [speechLang.slice(0, 2).toLowerCase()];
  const norm = (l: string) => l.replace('_', '-').toLowerCase();
  return voices.find(v => norm(v.lang) === speechLang.toLowerCase())
    ?? voices.find(v => prefixes.some(p => norm(v.lang).startsWith(p)));
  // undefined = ingen stemme på dette språket. Da leser vi ikke opp, i stedet for å lese med feil uttale.
}

/** Leser opp teksten. Løses når opplesingen er ferdig (eller hoppet over), så vi kan lytte etterpå uten å høre oss selv. */
export function speak(text: string, speechLang: string): Promise<void> {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined' || !feedbackEnabled()) return Promise.resolve();
  const voice = pickVoice(synth, speechLang);
  if (voice === undefined) return Promise.resolve();
  return new Promise(resolve => {
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = speechLang;
    if (voice) u.voice = voice;
    let finished = false;
    // Sikkerhetsnett: noen nettlesere sender aldri «end».
    const timer = window.setTimeout(() => finish(), 2000 + text.length * 90);
    function finish() { if (finished) return; finished = true; window.clearTimeout(timer); resolve(); }
    u.onend = finish;
    u.onerror = finish;
    synth.speak(u);
  });
}

export const stopSpeaking = () => { try { window.speechSynthesis?.cancel(); } catch { /* ignorer */ } };
