import React, { useEffect, useMemo, useState } from 'react';
import {
  Lightbulb,
  BookOpenCheck,
  MessageSquarePlus,
  ExternalLink,
  CheckSquare,
  Square,
  EyeOff,
} from 'lucide-react';
import { SGK_ITEMS, SgkItem, UI_STRINGS } from '../data/lessonData';
import { RichText } from './RichText';
import { AudioBar } from './AudioControls';
import { speakSegments, stopSpeaking } from '../lib/speech';
import { textLinesToSpeechSegments } from '../lib/latexToSpeech';

interface TextbookTabProps {
  lang: 'vi' | 'en';
  onAskTutor: (promptText: string, itemTitle: string) => void;
  onJumpToCanvas: (canvasType: string) => void;
}

const UNDERSTOOD_KEY = 'toan10_b4_understood_v1';

// Exact tool mapping required by prompt Section 5
function getToolCanvasForItem(id: string): string | null {
  if (['mo-dau', 'hd1', 'hd2', 'tim-hang'].includes(id)) return 'pascal';
  if (['hd3', 'cm-tinh-chat'].includes(id)) return 'props';
  if (['vd1', 'vd2', 'vd3', 'vd4', 'lt1', 'lt2', 'hd4', 'bt-2-9', 'bt-2-10'].includes(id)) {
    return 'expand';
  }
  if (['vd5', 'lt3', 'vd6', 'bt-2-11', 'bt-2-12', 'bt-2-13', 'bt-2-14', 'bt-2-18'].includes(id)) {
    return 'coef';
  }
  if (['vandung', 'bt-2-15', 'bt-2-16', 'bt-2-17'].includes(id)) return 'subsets';
  return null;
}

function getCanvasLabel(canvas: string, lang: 'vi' | 'en'): string {
  const map: Record<string, { vi: string; en: string }> = {
    pascal: { vi: 'Mở Tam giác Pascal', en: 'Open Pascal’s triangle' },
    props: { vi: 'Mở Kiểm tra tính chất C_n^k', en: 'Open C_n^k properties' },
    expand: { vi: 'Mở Máy khai triển', en: 'Open Expander' },
    coef: { vi: 'Mở Máy tìm hệ số', en: 'Open Coefficient finder' },
    subsets: { vi: 'Mở Đếm tập con & tổng', en: 'Open Subsets & sums' },
  };
  return map[canvas]?.[lang] || canvas;
}

const KIND_LABELS: Record<SgkItem['kind'], { vi: string; en: string }> = {
  'khoi-dong': { vi: 'Mở đầu', en: 'Opening' },
  hd: { vi: 'HĐ', en: 'Activity' },
  vd: { vi: 'Ví dụ', en: 'Example' },
  lt: { vi: 'Luyện tập', en: 'Practice' },
  vdung: { vi: 'Vận dụng', en: 'Application' },
  bt: { vi: 'Bài tập', en: 'Exercise' },
  doc: { vi: 'Đọc thêm', en: 'Reading' },
};

export const TextbookTab: React.FC<TextbookTabProps> = ({
  lang,
  onAskTutor,
  onJumpToCanvas,
}) => {
  const [pageFilter, setPageFilter] = useState<number | 'all'>('all');
  const [kindFilter, setKindFilter] = useState<SgkItem['kind'] | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<SgkItem['level'] | 'all'>('all');
  const [hintCounts, setHintCounts] = useState<Record<string, number>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [understood, setUnderstood] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(UNDERSTOOD_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [audioRate, setAudioRate] = useState(1.0);
  const [playingInfo, setPlayingInfo] = useState<{
    id: string;
    part: 'problem' | 'solution';
    idx: number;
    total: number;
  } | null>(null);

  const isTeacherMode = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('teacher') === '1';
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(UNDERSTOOD_KEY, JSON.stringify(understood));
    } catch {
      // ignore storage errors
    }
  }, [understood]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const pages = useMemo(
    () => Array.from(new Set(SGK_ITEMS.map((it) => it.page))).sort((a, b) => a - b),
    []
  );

  const filteredItems = useMemo(() => {
    return SGK_ITEMS.filter((it) => {
      if (pageFilter !== 'all' && it.page !== pageFilter) return false;
      if (kindFilter !== 'all' && it.kind !== kindFilter) return false;
      if (levelFilter !== 'all' && it.level !== levelFilter) return false;
      return true;
    });
  }, [pageFilter, kindFilter, levelFilter]);

  const groupedByPage = useMemo(() => {
    const map = new Map<number, SgkItem[]>();
    for (const it of filteredItems) {
      const list = map.get(it.page) || [];
      list.push(it);
      map.set(it.page, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [filteredItems]);

  const understoodCount = useMemo(
    () => SGK_ITEMS.filter((it) => understood[it.id]).length,
    [understood]
  );
  const progressPct = Math.round((understoodCount / SGK_ITEMS.length) * 100);

  const handlePlay = (itemId: string, part: 'problem' | 'solution', rawText: string) => {
    const segs = textLinesToSpeechSegments(rawText);
    if (!segs.length) return;
    setPlayingInfo({ id: itemId, part, idx: 0, total: segs.length });
    speakSegments(
      segs,
      audioRate,
      (idx) => setPlayingInfo({ id: itemId, part, idx, total: segs.length }),
      () => setPlayingInfo(null)
    );
  };

  const handleStop = () => {
    stopSpeaking();
    setPlayingInfo(null);
  };

  return (
    <div className="space-y-5">
      {/* Progress bar + filters */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {UI_STRINGS.tab3[lang]} ({SGK_ITEMS.length} {lang === 'vi' ? 'mục' : 'items'})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'vi'
                ? 'Sắp xếp đúng thứ tự trang 32 → 37. Nhấn “Gợi ý từng bước” để mở dần từng gợi ý.'
                : 'Ordered by textbook page 32 → 37. Tap “Step-by-step hint” to reveal one hint at a time.'}
            </p>
          </div>
          <div className="text-right tabular-nums">
            <span className="text-sm font-bold text-sky-700 dark:text-sky-400">
              {understoodCount}/{SGK_ITEMS.length}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 ml-1.5">
              ({progressPct}%)
            </span>
          </div>
        </div>

        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Filters */}
        <div className="space-y-2.5 text-xs">
          {/* Page filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <span className="font-semibold text-slate-500 dark:text-slate-400 shrink-0 mr-1">
              {UI_STRINGS.page[lang]}:
            </span>
            <button
              type="button"
              onClick={() => setPageFilter('all')}
              className={`min-h-[34px] px-2.5 rounded-lg border font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                pageFilter === 'all'
                  ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
              }`}
            >
              {lang === 'vi' ? 'Tất cả' : 'All'}
            </button>
            {pages.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPageFilter(p)}
                className={`min-h-[34px] px-2.5 rounded-lg border font-medium tabular-nums whitespace-nowrap shrink-0 cursor-pointer ${
                  pageFilter === p
                    ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Kind filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <span className="font-semibold text-slate-500 dark:text-slate-400 shrink-0 mr-1">
              {lang === 'vi' ? 'Loại:' : 'Type:'}
            </span>
            <button
              type="button"
              onClick={() => setKindFilter('all')}
              className={`min-h-[34px] px-2.5 rounded-lg border font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                kindFilter === 'all'
                  ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
              }`}
            >
              {lang === 'vi' ? 'Tất cả' : 'All'}
            </button>
            {(Object.keys(KIND_LABELS) as SgkItem['kind'][]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKindFilter(k)}
                className={`min-h-[34px] px-2.5 rounded-lg border font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  kindFilter === k
                    ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
                }`}
              >
                {KIND_LABELS[k][lang]}
              </button>
            ))}
          </div>

          {/* Level filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <span className="font-semibold text-slate-500 dark:text-slate-400 shrink-0 mr-1">
              {lang === 'vi' ? 'Mức độ:' : 'Level:'}
            </span>
            {(['all', 'basic', 'standard', 'advanced'] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => setLevelFilter(lv)}
                className={`min-h-[34px] px-2.5 rounded-lg border font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  levelFilter === lv
                    ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
                }`}
              >
                {lv === 'all'
                  ? lang === 'vi'
                    ? 'Tất cả'
                    : 'All'
                  : UI_STRINGS[`level_${lv}`][lang]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Grouped cards by page */}
      {groupedByPage.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          {lang === 'vi'
            ? 'Không có mục nào khớp với bộ lọc hiện tại.'
            : 'No textbook items match the selected filters.'}
        </div>
      ) : (
        groupedByPage.map(([page, items]) => (
          <div key={page} className="space-y-3">
            <div className="flex items-center gap-3 px-1">
              <h3 className="text-sm font-bold text-sky-800 dark:text-sky-300 tabular-nums whitespace-nowrap">
                {UI_STRINGS.page[lang]} {page}
              </h3>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>

            {items.map((item) => {
              const hintLines = item.hint[lang]
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean);
              const revealedHints = hintCounts[item.id] || 0;
              const allHintsShown = revealedHints >= hintLines.length;
              const solOpen = !!openSolutions[item.id];
              const isDone = !!understood[item.id];
              const canvasLink = getToolCanvasForItem(item.id);
              const isPlayingProb =
                playingInfo?.id === item.id && playingInfo.part === 'problem';
              const isPlayingSol =
                playingInfo?.id === item.id && playingInfo.part === 'solution';

              return (
                <article
                  key={item.id}
                  className={`rounded-xl border bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3.5 transition-colors ${
                    isDone
                      ? 'border-emerald-300/80 dark:border-emerald-800/80'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {/* Header with unboxed metadata */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span>{KIND_LABELS[item.kind][lang]}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {UI_STRINGS.page[lang]} {item.page}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            item.level === 'advanced'
                              ? 'text-rose-700 dark:text-rose-400 font-semibold'
                              : item.level === 'standard'
                                ? 'text-sky-700 dark:text-sky-400 font-semibold'
                                : 'text-emerald-700 dark:text-emerald-400 font-semibold'
                          }
                        >
                          {UI_STRINGS[`level_${item.level}`][lang]}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                        {item.name[lang]}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setUnderstood((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className={`inline-flex items-center gap-1.5 min-h-[38px] px-2.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isDone
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {isDone ? (
                        <CheckSquare className="w-4 h-4" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                      <span>
                        {lang === 'vi' ? 'Đã hiểu' : 'Understood'}
                      </span>
                    </button>
                  </div>

                  {/* Problem */}
                  <div className="text-sm sm:text-[15px] text-slate-800 dark:text-slate-200 overflow-x-auto">
                    <RichText
                      text={item.problem[lang]}
                      highlightLineIndex={isPlayingProb ? playingInfo.idx : null}
                    />
                  </div>

                  {/* Audio controls (English mode only) */}
                  <AudioBar
                    lang={lang}
                    rate={audioRate}
                    onRateChange={setAudioRate}
                    isPlaying={isPlayingProb || isPlayingSol}
                    onStop={handleStop}
                    progress={
                      isPlayingProb || isPlayingSol
                        ? { current: playingInfo!.idx, total: playingInfo!.total }
                        : null
                    }
                    buttons={[
                      {
                        label: UI_STRINGS.listenProblem.en,
                        active: isPlayingProb,
                        onPlay: () => handlePlay(item.id, 'problem', item.problem[lang]),
                      },
                      {
                        label: UI_STRINGS.listenSolution.en,
                        active: isPlayingSol,
                        onPlay: () => handlePlay(item.id, 'solution', item.solution[lang]),
                      },
                    ]}
                  />

                  {/* Action buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={allHintsShown}
                      onClick={() =>
                        setHintCounts((prev) => ({
                          ...prev,
                          [item.id]: Math.min(hintLines.length, (prev[item.id] || 0) + 1),
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap ${
                        allHintsShown
                          ? 'bg-slate-100 text-slate-400 border-slate-200 dark:bg-slate-800 dark:text-slate-500 dark:border-slate-700 cursor-not-allowed'
                          : 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800 cursor-pointer'
                      }`}
                    >
                      <Lightbulb className="w-4 h-4" />
                      <span>
                        {revealedHints === 0
                          ? UI_STRINGS.hint[lang]
                          : allHintsShown
                            ? lang === 'vi'
                              ? 'Đã hết gợi ý'
                              : 'All hints shown'
                            : `${UI_STRINGS.nextHint[lang]} (${revealedHints}/${hintLines.length})`}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setOpenSolutions((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className={`inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                        solOpen
                          ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600'
                          : 'bg-sky-50 text-sky-900 border-sky-300 hover:bg-sky-100 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-800'
                      }`}
                    >
                      <BookOpenCheck className="w-4 h-4" />
                      <span>
                        {solOpen
                          ? lang === 'vi'
                            ? 'Ẩn lời giải'
                            : 'Hide solution'
                          : UI_STRINGS.solution[lang]}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onAskTutor(item.problem[lang], item.name[lang])}
                      className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                    >
                      <MessageSquarePlus className="w-4 h-4" />
                      <span>
                        {lang === 'vi' ? 'Hỏi gia sư' : 'Ask tutor'}
                      </span>
                    </button>

                    {canvasLink && (
                      <button
                        type="button"
                        onClick={() => onJumpToCanvas(canvasLink)}
                        className="inline-flex items-center gap-1 min-h-[42px] px-3 py-2 rounded-lg text-xs font-medium text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/30 whitespace-nowrap cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{getCanvasLabel(canvasLink, lang)}</span>
                      </button>
                    )}
                  </div>

                  {/* Step-by-step revealed hints */}
                  {revealedHints > 0 && (
                    <div className="rounded-lg border border-amber-200 dark:border-amber-800/80 bg-amber-50/75 dark:bg-amber-950/30 p-3.5 space-y-2">
                      <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
                        {lang === 'vi' ? 'Gợi ý' : 'Hints'} ({revealedHints}/{hintLines.length})
                      </div>
                      <ol className="space-y-1.5 text-sm text-amber-950 dark:text-amber-100 list-decimal pl-5">
                        {hintLines.slice(0, revealedHints).map((hl, idx) => (
                          <li key={idx}>
                            <RichText text={hl} inline />
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* Full solution */}
                  {solOpen && (
                    <div className="rounded-lg border border-sky-200 dark:border-sky-800/80 bg-sky-50/60 dark:bg-sky-950/30 p-3.5 space-y-2">
                      <div className="text-xs font-bold text-sky-800 dark:text-sky-300">
                        {UI_STRINGS.solution[lang]}
                      </div>
                      <RichText
                        text={item.solution[lang]}
                        className="text-sm text-slate-800 dark:text-slate-100"
                        numberedLines
                        highlightLineIndex={isPlayingSol ? playingInfo.idx : null}
                      />
                    </div>
                  )}

                  {/* Teacher note ONLY when ?teacher=1 */}
                  {isTeacherMode && item.teacherNote && (
                    <div className="rounded-lg border border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-purple-950/30 p-3 text-xs text-purple-900 dark:text-purple-200 flex items-start gap-2">
                      <EyeOff className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-semibold">Ghi chú GV:</strong> {item.teacherNote}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ))
      )}
    </div>
  );
};
