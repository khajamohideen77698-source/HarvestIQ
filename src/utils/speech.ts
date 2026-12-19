import { LanguageCode } from '../types/agri';

const SPEECH_LOCALE_MAP: Record<LanguageCode, string> = {
  en: 'en-IN',
  kn: 'kn-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  mr: 'mr-IN',
};

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakGuidance(
  text: string,
  lang: LanguageCode,
  onEnd?: () => void
): boolean {
  if (!isSpeechSupported() || !text.trim()) {
    onEnd?.();
    return false;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const targetLocale = SPEECH_LOCALE_MAP[lang] || 'en-IN';
  utterance.lang = targetLocale;
  utterance.rate = 0.94;
  utterance.pitch = 1.0;

  const voices = window.speechSynthesis.getVoices();
  const baseLang = targetLocale.split('-')[0];
  const exactMatch = voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase());
  const prefixMatch = voices.find((v) => v.lang.toLowerCase().startsWith(baseLang));
  const indianFallback = voices.find((v) => v.lang.toLowerCase() === 'en-in');

  if (exactMatch) {
    utterance.voice = exactMatch;
  } else if (prefixMatch) {
    utterance.voice = prefixMatch;
  } else if (indianFallback && lang === 'en') {
    utterance.voice = indianFallback;
  }

  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utterance);
  return true;
}
