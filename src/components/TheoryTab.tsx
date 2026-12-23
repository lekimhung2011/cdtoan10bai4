import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Lightbulb, AlertTriangle } from 'lucide-react';
import {
  FORMULA_SHEET,
  LESSON_META,
  THEORY_SECTIONS,
  UI_STRINGS,
} from '../data/lessonData';
import { RichText, MathFormula } from './RichText';
import { AudioBar } from './AudioControls';
import { speakSegments, stopSpeaking } from '../lib/speech';
import { textLinesToSpeechSegments } from '../lib/latexToSpeech';
import { PascalCanvas } from './canvases/PascalCanvas';
import { PropsCanvas } from './canvases/PropsCanvas';
import { ExpandCanvas } from './canvases/ExpandCanvas';
import { CoefCanvas } from './canvases/CoefCanvas';
import { SubsetsCanvas } from './canvases/SubsetsCanvas';

interface TheoryTabProps {
  lang: 'vi' | 'en';
  focusCanvas?: string | null;
  onClearFocusCanvas?: () => void;
}

export const TheoryTab: React.FC<TheoryTabProps> = ({
  lang,
  focusCanvas,
  onClearFocusCanvas,
}) => {
  const [introOpen, setIntroOpen] = useState(true);
  const [openGroups, setOpenGroups] = useState<Record<number, boolean>>({ 0: true });
  const [audioRate, setAudioRate] = useState(1.0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [activeSeg, setActiveSeg] = useState<{ id: string; idx: number; total: number } | null>(null);

  useEffect(() => {
    if (!focusCanvas) return;
    const targetSection = THEORY_SECTIONS.find((s) => s.canvas === focusCanvas);
    if (targetSection) {
      const el = document.getElementById(`canvas-${targetSection.id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
    onClearFocusCanvas?.();
  }, [focusCanvas, onClearFocusCanvas]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const handleStop = () => {
    stopSpeaking();
    setPlayingId(null);
    setActiveSeg(null);
  };

  const handlePlaySection = (sectionId: string, fullText: string) => {
    const segs = textLinesToSpeechSegments(fullText);
    if (!segs.length) return;
    setPlayingId(sectionId);
    speakSegments(
      segs,
      audioRate,
      (idx) => setActiveSeg({ id: sectionId, idx, total: segs.length }),
      () => {
        setPlayingId(null);
        setActiveSeg(null);
      }
    );
  };

  const renderCanvas = (canvasType: string) => {
    switch (canvasType) {
      case 'pascal':
        return <PascalCanvas lang={lang} />;
      case 'props':
        return <PropsCanvas lang={lang} />;
      case 'expand':
        return <ExpandCanvas lang={lang} maxN={12} />;
      case 'coef':
        return <CoefCanvas lang={lang} />;
      case 'subsets':
        return <SubsetsCanvas lang={lang} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Collapsible Chapter Intro */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <button
          type="button"
          onClick={() => setIntroOpen((p) => !p)}
          className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {LESSON_META.chapter[lang]}
              <span className="mx-1.5" aria-hidden="true">·</span>
              {UI_STRINGS.page[lang]} {LESSON_META.pageRange[0]}–{LESSON_META.pageRange[1]}
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5 text-balance">
              {LESSON_META.title[lang]}
            </h2>
          </div>
          {introOpen ? (
            <ChevronUp className="w-5 h-5 shrink-0 text-slate-500" />
          ) : (
            <ChevronDown className="w-5 h-5 shrink-0 text-slate-500" />
          )}
        </button>

        {introOpen && (
          <div className="px-5 pb-5 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">{LESSON_META.book[lang]}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {lang === 'vi' ? 'Thuật ngữ chính' : 'Key terms'}
                </h3>
                <div className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {LESSON_META.terms.map((t, idx) => (
                    <React.Fragment key={idx}>
                      {idx > 0 && (
                        <span className="mx-2 text-slate-400" aria-hidden="true">·</span>
                      )}
                      <span className="font-semibold">{t[lang]}</span>
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {lang === 'vi' ? 'Kiến thức – Kĩ năng' : 'Learning goals'}
                </h3>
                <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-200 list-disc pl-5">
                  {LESSON_META.skills.map((s, idx) => (
                    <li key={idx}>
                      <RichText text={s[lang]} inline />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Compact Collapsible Formula Sheet */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.formulaSheet[lang]}
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi' ? 'Bấm từng nhóm để mở/đóng' : 'Tap a group to expand'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FORMULA_SHEET.map((grp, gIdx) => {
            const isOpen = !!openGroups[gIdx];
            return (
              <div
                key={gIdx}
                className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenGroups((prev) => ({ ...prev, [gIdx]: !prev[gIdx] }))
                  }
                  className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 bg-slate-50/80 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-left text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
                >
                  <span className="truncate">{grp.group[lang]}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 shrink-0 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0 text-slate-500" />
                  )}
                </button>
                {isOpen && (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                    {grp.rows.map((row, rIdx) => (
                      <div key={rIdx} className="px-3.5 py-2.5 space-y-1 text-xs sm:text-sm">
                        <div className="font-medium text-slate-600 dark:text-slate-300">
                          <RichText text={row.name[lang]} inline />
                        </div>
                        <div className="overflow-x-auto py-0.5 text-slate-900 dark:text-slate-100">
                          <MathFormula tex={row.tex[lang]} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 5 Theory Sections */}
      {THEORY_SECTIONS.map((sec) => {
        const pitfallLines = sec.pitfall[lang]
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
        const combinedTheoryText = sec.theory.map((t) => t[lang]).join('\n');
        const isThisPlaying = playingId === sec.id;
        const progress =
          activeSeg && activeSeg.id === sec.id
            ? { current: activeSeg.idx, total: activeSeg.total }
            : null;

        return (
          <article
            key={sec.id}
            id={sec.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
          >
            {/* 1. Title + page tag */}
            <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 text-balance">
                {sec.title[lang]}
              </h3>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                {UI_STRINGS.page[lang]} {sec.pages}
              </span>
            </div>

            <AudioBar
              lang={lang}
              rate={audioRate}
              onRateChange={setAudioRate}
              isPlaying={isThisPlaying}
              onStop={handleStop}
              progress={progress}
              buttons={[
                {
                  label: 'Listen to section',
                  active: isThisPlaying,
                  onPlay: () => handlePlaySection(sec.id, combinedTheoryText),
                },
              ]}
            />

            {/* 2. Quick idea (soft blue) */}
            <div className="rounded-lg border border-sky-200 dark:border-sky-800/80 bg-sky-50/70 dark:bg-sky-950/30 p-3.5 space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-800 dark:text-sky-300">
                <Lightbulb className="w-3.5 h-3.5" />
                {UI_STRINGS.simple[lang]}
              </div>
              <RichText
                text={sec.simple[lang]}
                className="text-sm text-sky-950 dark:text-sky-100"
              />
            </div>

            {/* 3. Theory items */}
            <div className="space-y-3 text-sm sm:text-[15px] text-slate-800 dark:text-slate-200">
              {sec.theory.map((block, bIdx) => (
                <RichText key={bIdx} text={block[lang]} />
              ))}
            </div>

            {/* 4. Watch out (soft amber) */}
            <div className="rounded-lg border border-amber-200 dark:border-amber-800/80 bg-amber-50/75 dark:bg-amber-950/30 p-3.5 space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                <AlertTriangle className="w-3.5 h-3.5" />
                {UI_STRINGS.pitfall[lang]}
              </div>
              <ul className="space-y-1 text-sm text-amber-950 dark:text-amber-100 list-disc pl-5">
                {pitfallLines.map((line, lIdx) => (
                  <li key={lIdx}>
                    <RichText text={line} inline />
                  </li>
                ))}
              </ul>
            </div>

            {/* 5. Interactive Canvas */}
            <div id={`canvas-${sec.id}`} className="pt-1">
              {renderCanvas(sec.canvas)}
            </div>
          </article>
        );
      })}
    </div>
  );
};
