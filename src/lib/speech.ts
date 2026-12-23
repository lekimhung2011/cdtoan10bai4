// Browser Speech Synthesis & Speech Recognition helpers (English pronunciation tools)

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((ev: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

export function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang === 'en-US' && /google|samantha|microsoft|alex|natural/i.test(v.name)) ||
    voices.find((v) => v.lang === 'en-US') ||
    voices.find((v) => v.lang.startsWith('en')) ||
    null
  );
}

let activeSessionToken = 0;

export function stopSpeaking(): void {
  activeSessionToken++;
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(
  text: string,
  rate: number = 1.0,
  onEnd?: () => void
): void {
  if (!isSpeechSynthesisSupported()) {
    onEnd?.();
    return;
  }
  stopSpeaking();
  const token = activeSessionToken;
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = 'en-US';
  utt.rate = rate;
  const voice = pickEnglishVoice();
  if (voice) utt.voice = voice;
  utt.onend = () => {
    if (token === activeSessionToken) onEnd?.();
  };
  utt.onerror = () => {
    if (token === activeSessionToken) onEnd?.();
  };
  window.speechSynthesis.speak(utt);
}

export function speakSegments(
  segments: string[],
  rate: number,
  onSegmentStart: (idx: number) => void,
  onComplete: () => void
): void {
  if (!isSpeechSynthesisSupported() || segments.length === 0) {
    onComplete();
    return;
  }
  stopSpeaking();
  const token = activeSessionToken;

  const playIdx = (idx: number) => {
    if (token !== activeSessionToken) return;
    if (idx >= segments.length) {
      onComplete();
      return;
    }
    onSegmentStart(idx);
    const utt = new SpeechSynthesisUtterance(segments[idx]);
    utt.lang = 'en-US';
    utt.rate = rate;
    const voice = pickEnglishVoice();
    if (voice) utt.voice = voice;
    utt.onend = () => {
      if (token === activeSessionToken) playIdx(idx + 1);
    };
    utt.onerror = () => {
      if (token === activeSessionToken) playIdx(idx + 1);
    };
    window.speechSynthesis.speak(utt);
  };

  playIdx(0);
}

export interface PronunciationDiffWord {
  word: string;
  matched: boolean;
}

export interface PronunciationResult {
  transcript: string;
  score: number;
  words: PronunciationDiffWord[];
}

export function scorePronunciation(target: string, spoken: string): PronunciationResult {
  const tokenize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[’']/g, "'")
      .replace(/[^a-z0-9'\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

  const targetWords = tokenize(target);
  const spokenWords = tokenize(spoken);
  const spokenCounts = new Map<string, number>();
  for (const w of spokenWords) {
    spokenCounts.set(w, (spokenCounts.get(w) ?? 0) + 1);
  }

  let matchedCount = 0;
  const words: PronunciationDiffWord[] = targetWords.map((w) => {
    const c = spokenCounts.get(w) ?? 0;
    if (c > 0) {
      spokenCounts.set(w, c - 1);
      matchedCount++;
      return { word: w, matched: true };
    }
    return { word: w, matched: false };
  });

  const score = targetWords.length === 0 ? 0 : Math.round((matchedCount / targetWords.length) * 100);
  return { transcript: spoken, score, words };
}

export function startPronunciationCheck(
  target: string,
  callbacks: {
    onResult: (res: PronunciationResult) => void;
    onError: (msg: string) => void;
    onEnd: () => void;
  }
): (() => void) | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    callbacks.onError('Speech recognition is not supported in this browser.');
    callbacks.onEnd();
    return null;
  }
  stopSpeaking();
  const recognition = new Ctor();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  let finished = false;
  recognition.onresult = (ev) => {
    finished = true;
    const transcript = ev.results?.[0]?.[0]?.transcript || '';
    callbacks.onResult(scorePronunciation(target, transcript));
  };
  recognition.onerror = (ev) => {
    finished = true;
    if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
      callbacks.onError(
        'Microphone access was denied. Please allow microphone permission in your browser settings and try again.'
      );
    } else if (ev.error === 'no-speech') {
      callbacks.onError('No speech was detected. Please tap the button and speak clearly.');
    } else {
      callbacks.onError(`Could not recognize speech (${ev.error}). Please try again.`);
    }
  };
  recognition.onend = () => {
    if (!finished) {
      // Stopped without result
    }
    callbacks.onEnd();
  };

  try {
    recognition.start();
  } catch {
    callbacks.onError('Could not start microphone. Please try again.');
    callbacks.onEnd();
    return null;
  }

  return () => {
    try {
      recognition.abort();
    } catch {
      // ignore
    }
  };
}
