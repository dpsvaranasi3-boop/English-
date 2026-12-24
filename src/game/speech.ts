/**
 * Teacher voice-over via the browser SpeechSynthesis API.
 * Prefers an Indian-English voice for Mrs. Anushree Agrawal; degrades
 * gracefully to any English voice, or silence if unavailable.
 */

let preferredVoice: SpeechSynthesisVoice | null = null;
let voicesLoaded = false;
let speakingEnabled = true;
let currentUtterance: SpeechSynthesisUtterance | null = null;

function pickVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  voicesLoaded = true;
  const english = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'));
  const indian = english.filter((v) => v.lang === 'en-IN');
  const femalePreferred = (list: SpeechSynthesisVoice[]) =>
    list.find((v) => /female|woman|heera|veena|aditi|swara|kalpana|neerja|priya/i.test(v.name)) ?? list[0];
  return indian.length > 0 ? femalePreferred(indian) : english.length > 0 ? femalePreferred(english) : voices[0];
}

export function initSpeech() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const refresh = () => {
    preferredVoice = pickVoice();
  };
  refresh();
  if (!voicesLoaded) window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
}

export function setSpeakingEnabled(on: boolean) {
  speakingEnabled = on;
  if (!on) stopSpeaking();
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    currentUtterance = null;
  } catch {
    /* noop */
  }
}

/** Speak a line of teacher dialogue. */
export function speak(text: string, onDone?: () => void) {
  if (!speakingEnabled || !isSpeechSupported()) {
    onDone?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (!preferredVoice) preferredVoice = pickVoice();
    if (preferredVoice) u.voice = preferredVoice;
    u.lang = preferredVoice?.lang ?? 'en-IN';
    u.rate = 0.98;
    u.pitch = 1.05;
    u.volume = 1;
    u.onend = () => {
      currentUtterance = null;
      onDone?.();
    };
    u.onerror = () => {
      currentUtterance = null;
      onDone?.();
    };
    currentUtterance = u;
    window.speechSynthesis.speak(u);
  } catch {
    onDone?.();
  }
}
