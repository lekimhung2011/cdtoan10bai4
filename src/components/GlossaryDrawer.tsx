import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Search, Volume2, Mic, Square, ChevronDown, ChevronUp } from 'lucide-react';
import { FORMULA_READING, GLOSSARY, GlossaryEntry, UI_STRINGS } from '../data/lessonData';
import { MathFormula } from './RichText';
import {
  isSpeechRecognitionSupported,
  PronunciationResult,
  speakText,
  startPronunciationCheck,
  stopSpeaking,
} from '../lib/speech';

interface GlossaryDrawerProps {
  open: boolean;
  onClose: () => void;
}

const CAT_OPTIONS: { id: 'all' | GlossaryEntry['cat']; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'core', label: 'Binomial' },
  { id: 'tri', label: 'Pascal & Comb.' },
  { id: 'poly', label: 'Polynomial & Coeff.' },
  { id: 'set', label: 'Sets & Sums' },
];

const QUICK_PHRASES = [
  'Use Pascal’s triangle to find the coefficients.',
  'Each number is the sum of the two numbers above it.',
  'Expand using the binomial theorem.',
  'The general term is T sub k plus one.',
  'Find the coefficient of x to the fourth.',
  'Set x equal to one to find the sum of the coefficients.',
  'Hence the number of subsets is two to the n.',
];

function stripDiacritics(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export const GlossaryDrawer: React.FC<GlossaryDrawerProps> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<'all' | GlossaryEntry['cat']>('all');
  const [slowRate, setSlowRate] = useState(false);
  const [openExamples, setOpenExamples] = useState<Record<string, boolean>>({});
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [listeningKey, setListeningKey] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, PronunciationResult>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ipaFontOk, setIpaFontOk] = useState(true);
  const abortRef = useRef<(() => void) | null>(null);

  const speechRecSupported = useMemo(() => isSpeechRecognitionSupported(), []);

  useEffect(() => {
    if (!open) return;
    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts
        .load('16px "Noto Sans"', 'ˈfʌŋkʃən')
        .then(() => {
          const ok = document.fonts.check('16px "Noto Sans"', 'ˈfʌŋkʃən');
          setIpaFontOk(ok);
        })
        .catch(() => setIpaFontOk(false));
    }
  }, [open]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      abortRef.current?.();
    };
  }, []);

  const filtered = useMemo(() => {
    const qNorm = stripDiacritics(query.trim());
    return GLOSSARY.filter((entry) => {
      if (cat !== 'all' && entry.cat !== cat) return false;
      if (!qNorm) return true;
      return (
        stripDiacritics(entry.term).includes(qNorm) ||
        stripDiacritics(entry.vi).includes(qNorm)
      );
    });
  }, [query, cat]);

  if (!open) return null;

  const rate = slowRate ? 0.8 : 1.0;

  const handleListen = (key: string, text: string) => {
    if (speakingKey === key) {
      stopSpeaking();
      setSpeakingKey(null);
      return;
    }
    abortRef.current?.();
    setListeningKey(null);
    setSpeakingKey(key);
    speakText(text, rate, () => setSpeakingKey(null));
  };

  const handleCheck = (key: string, target: string) => {
    if (listeningKey === key) {
      abortRef.current?.();
      setListeningKey(null);
      return;
    }
    stopSpeaking();
    setSpeakingKey(null);
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setListeningKey(key);
    abortRef.current = startPronunciationCheck(target, {
      onResult: (res) => setResults((prev) => ({ ...prev, [key]: res })),
      onError: (msg) => setErrors((prev) => ({ ...prev, [key]: msg })),
      onEnd: () => setListeningKey(null),
    });
  };

  const renderResult = (key: string) => {
    const err = errors[key];
    const res = results[key];
    return (
      <>
        {err && (
          <div className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg px-3 py-2">
            {err}
          </div>
        )}
        {res && (
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 p-3 space-y-1.5 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold tabular-nums">
                Score:{' '}
                <span
                  className={
                    res.score >= 80
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }
                >
                  {res.score}%
                </span>
              </span>
              {res.score >= 80 && (
                <span className="font-bold text-emerald-700 dark:text-emerald-400">
                  ✓ Great!
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1">
              {res.words.map((w, idx) => (
                <span
                  key={idx}
                  className={`px-1.5 py-0.5 rounded font-medium ${
                    w.matched
                      ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-200'
                      : 'bg-rose-100 text-rose-900 dark:bg-rose-900/50 dark:text-rose-200 line-through'
                  }`}
                >
                  {w.word}
                </span>
              ))}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              You said: “{res.transcript}”
            </div>
          </div>
        )}
      </>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="relative z-10 w-full max-w-2xl bg-slate-50 dark:bg-slate-950 h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col"
        aria-label="Glossary"
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.glossary.en}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSlowRate((p) => !p)}
              className={`min-h-[36px] px-2.5 rounded-lg text-xs font-medium border cursor-pointer ${
                slowRate
                  ? 'bg-sky-700 text-white border-sky-700'
                  : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
              }`}
            >
              {slowRate ? '0.8× Slow' : '1.0× Normal'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Close glossary"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search + category filter */}
        <div className="px-4 sm:px-5 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search English or Vietnamese (accent-insensitive)..."
              className="w-full min-h-[42px] pl-9 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {CAT_OPTIONS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCat(c.id)}
                className={`min-h-[36px] px-3 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  cat === c.id
                    ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {!speechRecSupported && (
            <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/30 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
              {UI_STRINGS.speechUnsupported.en}
            </div>
          )}

          {!ipaFontOk && (
            <div className="text-xs text-amber-700 dark:text-amber-400">
              Không tải được font phiên âm — showing Vietnamese phonetic guide below.
            </div>
          )}
        </div>

        {/* Scrollable vertical stacked cards (NO tables, NO horizontal scroll) */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-6">
          {/* Section (b): Vocabulary cards */}
          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Vocabulary ({filtered.length})
            </div>

            {filtered.map((entry, idx) => {
              const key = `g-${idx}-${entry.term}`;
              const exOpen = !!openExamples[key];
              return (
                <article
                  key={key}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
                >
                  {/* 1. English term */}
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {UI_STRINGS.g_term.en}
                    </div>
                    <div className="text-xl font-bold text-slate-900 dark:text-slate-100" lang="en">
                      {entry.term}
                    </div>
                  </div>

                  {/* 2. IPA */}
                  {ipaFontOk && (
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {UI_STRINGS.g_ipa.en}
                      </div>
                      <div className="ipa text-sky-800 dark:text-sky-300" lang="en">
                        {entry.ipa}
                      </div>
                    </div>
                  )}

                  {/* 3. Vietnamese phonetic guide */}
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {UI_STRINGS.g_read.en}
                    </div>
                    <div className="italic text-sm text-slate-600 dark:text-slate-300">
                      {entry.viRead}
                    </div>
                  </div>

                  {/* 4. Vietnamese meaning */}
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {UI_STRINGS.g_vi.en}
                    </div>
                    <div className="text-sm font-medium text-slate-800 dark:text-slate-100">
                      {entry.vi}
                    </div>
                  </div>

                  {/* 5 & 6. Listen + Read to check buttons (>= 44px) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                        {UI_STRINGS.g_listen.en}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleListen(key, entry.term)}
                        className={`w-full min-h-[44px] px-4 rounded-lg border text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                          speakingKey === key
                            ? 'bg-sky-700 text-white border-sky-700'
                            : 'bg-sky-50 text-sky-900 border-sky-200 hover:bg-sky-100 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-800'
                        }`}
                      >
                        {speakingKey === key ? (
                          <Square className="w-4 h-4" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                        <span>{speakingKey === key ? 'Stop' : UI_STRINGS.g_listen.en}</span>
                      </button>
                    </div>

                    <div>
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                        {UI_STRINGS.g_check.en}
                      </div>
                      <button
                        type="button"
                        disabled={!speechRecSupported}
                        onClick={() => handleCheck(key, entry.term)}
                        className={`w-full min-h-[44px] px-4 rounded-lg border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                          !speechRecSupported
                            ? 'bg-slate-100 text-slate-400 border-slate-200 dark:bg-slate-800 dark:text-slate-500 dark:border-slate-700 cursor-not-allowed'
                            : listeningKey === key
                              ? 'bg-rose-600 text-white border-rose-600 cursor-pointer'
                              : 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800 cursor-pointer'
                        }`}
                      >
                        <Mic className="w-4 h-4" />
                        <span>{listeningKey === key ? 'Listening...' : UI_STRINGS.g_check.en}</span>
                      </button>
                    </div>
                  </div>

                  {renderResult(key)}

                  {/* Expandable example */}
                  <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenExamples((p) => ({ ...p, [key]: !p[key] }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400 cursor-pointer py-1"
                    >
                      {exOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      <span>{UI_STRINGS.g_example.en}</span>
                    </button>
                    {exOpen && (
                      <div className="mt-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 p-3 space-y-2 text-sm">
                        <div className="font-medium text-slate-900 dark:text-slate-100" lang="en">
                          {entry.example}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          {entry.exampleVi}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleListen(`${key}-ex`, entry.example)}
                          className="min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Listen to example</span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Section (c): Reading formulas aloud */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Reading formulas aloud
            </h3>
            {FORMULA_READING.map((fr, idx) => {
              const key = `fr-${idx}`;
              return (
                <article
                  key={key}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
                >
                  <div className="overflow-x-auto py-1 text-slate-900 dark:text-slate-100">
                    <MathFormula tex={fr.tex} />
                  </div>
                  <div className="text-sm font-semibold text-sky-900 dark:text-sky-200" lang="en">
                    {fr.say}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{fr.vi}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleListen(key, fr.say)}
                      className="min-h-[44px] px-4 rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{speakingKey === key ? 'Stop' : 'Listen'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={!speechRecSupported}
                      onClick={() => handleCheck(key, fr.say)}
                      className={`min-h-[44px] px-4 rounded-lg border text-sm font-semibold inline-flex items-center justify-center gap-2 ${
                        !speechRecSupported
                          ? 'bg-slate-100 text-slate-400 border-slate-200 dark:bg-slate-800 dark:text-slate-500 cursor-not-allowed'
                          : 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 cursor-pointer'
                      }`}
                    >
                      <Mic className="w-4 h-4" />
                      <span>{listeningKey === key ? 'Listening...' : 'Read to check'}</span>
                    </button>
                  </div>
                  {renderResult(key)}
                </article>
              );
            })}
          </div>

          {/* Section (d): Quick phrases */}
          <div className="space-y-3 pb-6">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Quick phrases
            </h3>
            {QUICK_PHRASES.map((phrase, idx) => {
              const key = `qp-${idx}`;
              return (
                <article
                  key={key}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
                >
                  <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100" lang="en">
                    {phrase}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleListen(key, phrase)}
                      className="min-h-[44px] px-4 rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{speakingKey === key ? 'Stop' : 'Listen'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={!speechRecSupported}
                      onClick={() => handleCheck(key, phrase)}
                      className={`min-h-[44px] px-4 rounded-lg border text-sm font-semibold inline-flex items-center justify-center gap-2 ${
                        !speechRecSupported
                          ? 'bg-slate-100 text-slate-400 border-slate-200 dark:bg-slate-800 dark:text-slate-500 cursor-not-allowed'
                          : 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 cursor-pointer'
                      }`}
                    >
                      <Mic className="w-4 h-4" />
                      <span>{listeningKey === key ? 'Listening...' : 'Read to check'}</span>
                    </button>
                  </div>
                  {renderResult(key)}
                </article>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
};
