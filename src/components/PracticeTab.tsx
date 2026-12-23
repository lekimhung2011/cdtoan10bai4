import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Award } from 'lucide-react';
import { QUIZ, UI_STRINGS } from '../data/lessonData';
import { RichText } from './RichText';
import { checkShortAnswer } from '../lib/mathExact';
import { AudioBar } from './AudioControls';
import { speakSegments, stopSpeaking } from '../lib/speech';
import { textLinesToSpeechSegments } from '../lib/latexToSpeech';

interface PracticeTabProps {
  lang: 'vi' | 'en';
}

function tfScoreFromCount(rightCount: number): number {
  if (rightCount === 4) return 1.0;
  if (rightCount === 3) return 0.5;
  if (rightCount === 2) return 0.25;
  if (rightCount === 1) return 0.1;
  return 0;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const PracticeTab: React.FC<PracticeTabProps> = ({ lang }) => {
  // Part I: MCQ
  const [instantMode, setInstantMode] = useState(false);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [mcqGraded, setMcqGraded] = useState(false);

  // Part II: True/False
  const [tfAnswers, setTfAnswers] = useState<Record<string, Record<number, boolean>>>({});
  const [tfGraded, setTfGraded] = useState(false);

  // Part III: Short answer
  const [saInputs, setSaInputs] = useState<Record<string, string>>({});
  const [saChecked, setSaChecked] = useState<Record<string, boolean>>({});

  // Audio state (English only)
  const [audioRate, setAudioRate] = useState(1.0);
  const [playingKey, setPlayingKey] = useState<string | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const handlePlayText = (key: string, text: string) => {
    const segs = textLinesToSpeechSegments(text);
    if (!segs.length) return;
    setPlayingKey(key);
    speakSegments(segs, audioRate, () => {}, () => setPlayingKey(null));
  };

  const handleStopAudio = () => {
    stopSpeaking();
    setPlayingKey(null);
  };

  // Part I score (0.25 each, max 1.5)
  const part1Score = useMemo(() => {
    let right = 0;
    for (const q of QUIZ.multipleChoice) {
      const answered = mcqAnswers[q.id];
      const showResult = mcqGraded || (instantMode && answered !== undefined);
      if (showResult && answered === q.correctIndex) right++;
    }
    return { right, total: QUIZ.multipleChoice.length, pts: right * 0.25, maxPts: QUIZ.multipleChoice.length * 0.25 };
  }, [mcqAnswers, mcqGraded, instantMode]);

  // Part II score (0.1 / 0.25 / 0.5 / 1.0 per item, max 2.0)
  const part2Score = useMemo(() => {
    let pts = 0;
    const perItem: Record<string, { right: number; pts: number }> = {};
    for (const tf of QUIZ.trueFalse) {
      let r = 0;
      const ansMap = tfAnswers[tf.id] || {};
      tf.statements.forEach((st, idx) => {
        if (ansMap[idx] === st.isTrue) r++;
      });
      const itemPts = tfGraded ? tfScoreFromCount(r) : 0;
      perItem[tf.id] = { right: r, pts: tfScoreFromCount(r) };
      pts += itemPts;
    }
    return { pts, maxPts: QUIZ.trueFalse.length * 1.0, perItem };
  }, [tfAnswers, tfGraded]);

  // Part III score (0.5 each, max 2.0)
  const part3Score = useMemo(() => {
    let right = 0;
    for (const sa of QUIZ.shortAnswer) {
      if (saChecked[sa.id] && checkShortAnswer(saInputs[sa.id] || '', sa.answer, sa.acceptedAnswers)) {
        right++;
      }
    }
    return { right, total: QUIZ.shortAnswer.length, pts: right * 0.5, maxPts: QUIZ.shortAnswer.length * 0.5 };
  }, [saInputs, saChecked]);

  const totalEarned = part1Score.pts + part2Score.pts + part3Score.pts;
  const totalMax = part1Score.maxPts + part2Score.maxPts + part3Score.maxPts;
  const scoreOutOf10 = totalMax > 0 ? Math.round((totalEarned / totalMax) * 100) / 10 : 0;

  const formatPt = (v: number) => (lang === 'vi' ? v.toString().replace('.', ',') : v.toString());

  const handleResetAll = () => {
    setMcqAnswers({});
    setMcqGraded(false);
    setTfAnswers({});
    setTfGraded(false);
    setSaInputs({});
    setSaChecked({});
  };

  return (
    <div className="space-y-6">
      {/* PART I: Multiple Choice */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {UI_STRINGS.part1[lang]}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'vi'
                ? '6 câu (mỗi câu 0,25 điểm).'
                : '6 questions (0.25 pts each).'}
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={instantMode}
              onChange={(e) => setInstantMode(e.target.checked)}
              className="accent-sky-700 w-4 h-4"
            />
            {lang === 'vi' ? 'Chấm ngay khi chọn' : 'Instant feedback'}
          </label>
        </div>

        <div className="space-y-4">
          {QUIZ.multipleChoice.map((q, qIdx) => {
            const chosen = mcqAnswers[q.id];
            const showResult = mcqGraded || (instantMode && chosen !== undefined);

            return (
              <div
                key={q.id}
                className="rounded-lg border border-slate-200 dark:border-slate-700/80 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {lang === 'vi' ? `Câu ${qIdx + 1}` : `Question ${qIdx + 1}`}
                  </span>
                  <span>{UI_STRINGS[`lv_${q.lv}`][lang]}</span>
                </div>

                <div className="text-sm sm:text-[15px] text-slate-900 dark:text-slate-100">
                  <RichText text={q.question[lang]} />
                </div>

                <AudioBar
                  lang={lang}
                  rate={audioRate}
                  onRateChange={setAudioRate}
                  isPlaying={playingKey === `${q.id}-q` || playingKey === `${q.id}-e`}
                  onStop={handleStopAudio}
                  compact
                  buttons={[
                    {
                      label: 'Listen',
                      active: playingKey === `${q.id}-q`,
                      onPlay: () => handlePlayText(`${q.id}-q`, q.question[lang]),
                    },
                    ...(showResult
                      ? [
                          {
                            label: 'Explanation',
                            active: playingKey === `${q.id}-e`,
                            onPlay: () => handlePlayText(`${q.id}-e`, q.explanation[lang]),
                          },
                        ]
                      : []),
                  ]}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const isCorrect = optIdx === q.correctIndex;
                    let cls =
                      'border-slate-200 bg-slate-50/70 hover:bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:text-slate-200';
                    if (showResult && isCorrect) {
                      cls =
                        'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-200 font-semibold';
                    } else if (showResult && isSelected && !isCorrect) {
                      cls =
                        'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-500 dark:bg-rose-950/40 dark:text-rose-200 font-semibold';
                    } else if (!showResult && isSelected) {
                      cls =
                        'border-sky-600 bg-sky-50 text-sky-900 ring-1 ring-sky-500 dark:border-sky-500 dark:bg-sky-950/40 dark:text-sky-100 font-semibold';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          setMcqAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`min-h-[44px] px-3.5 py-2 rounded-lg border text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${cls}`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-bold shrink-0">{OPTION_LETTERS[optIdx]}.</span>
                          <RichText text={opt[lang]} inline />
                        </div>
                        {showResult && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        )}
                        {showResult && isSelected && !isCorrect && (
                          <XCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {showResult && (
                  <div className="rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 p-3 text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                    <RichText text={q.explanation[lang]} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMcqGraded(true)}
            className="min-h-[44px] px-5 rounded-lg text-sm font-semibold bg-sky-700 text-white hover:bg-sky-800 dark:bg-sky-600 cursor-pointer"
          >
            {UI_STRINGS.submit[lang]}
          </button>
          <button
            type="button"
            onClick={() => {
              setMcqAnswers({});
              setMcqGraded(false);
            }}
            className="min-h-[44px] px-4 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer"
          >
            {UI_STRINGS.retry[lang]}
          </button>
          {(mcqGraded || instantMode) && (
            <span className="text-sm font-semibold text-sky-800 dark:text-sky-300 tabular-nums ml-2">
              {part1Score.right}/{part1Score.total} · {formatPt(part1Score.pts)}/{formatPt(part1Score.maxPts)}{' '}
              {lang === 'vi' ? 'điểm' : 'pts'}
            </span>
          )}
        </div>
      </section>

      {/* PART II: True / False */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
        <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.part2[lang]}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? 'Mỗi câu lớn 4 ý: đúng 1 ý = 0,1 · đúng 2 ý = 0,25 · đúng 3 ý = 0,5 · đúng 4 ý = 1 điểm.'
              : 'Each item has 4 statements: 1 right = 0.1 · 2 = 0.25 · 3 = 0.5 · 4 = 1 pt.'}
          </p>
        </div>

        <div className="space-y-4">
          {QUIZ.trueFalse.map((tf, tfIdx) => {
            const ansMap = tfAnswers[tf.id] || {};
            const res = part2Score.perItem[tf.id];

            return (
              <div
                key={tf.id}
                className="rounded-lg border border-slate-200 dark:border-slate-700/80 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {lang === 'vi' ? `Câu ${tfIdx + 1}` : `Question ${tfIdx + 1}`}
                  </span>
                  <span>{UI_STRINGS[`lv_${tf.lv}`][lang]}</span>
                </div>

                <div className="text-sm sm:text-[15px] text-slate-900 dark:text-slate-100">
                  <RichText text={tf.stem[lang]} />
                </div>

                <AudioBar
                  lang={lang}
                  rate={audioRate}
                  onRateChange={setAudioRate}
                  isPlaying={playingKey === `${tf.id}-stem`}
                  onStop={handleStopAudio}
                  compact
                  buttons={[
                    {
                      label: 'Listen',
                      active: playingKey === `${tf.id}-stem`,
                      onPlay: () => handlePlayText(`${tf.id}-stem`, tf.stem[lang]),
                    },
                  ]}
                />

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {tf.statements.map((st, sIdx) => {
                    const letter = ['a', 'b', 'c', 'd'][sIdx];
                    const chosen = ansMap[sIdx];
                    const isRight = chosen === st.isTrue;

                    return (
                      <div key={sIdx} className="py-3 space-y-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <div className="text-sm text-slate-800 dark:text-slate-200 flex-1">
                            <span className="font-bold mr-1.5">{letter})</span>
                            <RichText text={st.text[lang]} inline />
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {[true, false].map((val) => {
                              const picked = chosen === val;
                              let cls =
                                'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';
                              if (tfGraded && val === st.isTrue) {
                                cls =
                                  'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 font-semibold';
                              } else if (tfGraded && picked && val !== st.isTrue) {
                                cls =
                                  'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200 font-semibold';
                              } else if (!tfGraded && picked) {
                                cls =
                                  'border-sky-600 bg-sky-700 text-white dark:bg-sky-600 font-semibold';
                              }

                              return (
                                <button
                                  key={String(val)}
                                  type="button"
                                  onClick={() =>
                                    setTfAnswers((prev) => ({
                                      ...prev,
                                      [tf.id]: { ...(prev[tf.id] || {}), [sIdx]: val },
                                    }))
                                  }
                                  className={`min-h-[40px] min-w-[72px] px-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${cls}`}
                                >
                                  {val ? UI_STRINGS.true_[lang] : UI_STRINGS.false_[lang]}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {tfGraded && (
                          <div
                            className={`rounded-lg px-3 py-2 text-xs sm:text-sm border ${
                              isRight
                                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                                : 'border-rose-200 bg-rose-50/70 text-rose-900 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200'
                            }`}
                          >
                            <span className="font-bold mr-1.5">
                              {isRight ? '✓' : '✗'}
                              {lang === 'vi'
                                ? st.isTrue
                                  ? ' Đúng.'
                                  : ' Sai.'
                                : st.isTrue
                                  ? ' True.'
                                  : ' False.'}
                            </span>
                            <RichText text={st.explanation[lang]} inline />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {tfGraded && (
                  <div className="text-sm font-semibold text-sky-800 dark:text-sky-300 tabular-nums pt-1">
                    {lang === 'vi'
                      ? `Bạn đúng ${res.right}/4 ý → ${formatPt(res.pts)} điểm`
                      : `You got ${res.right}/4 statements right → ${formatPt(res.pts)} pts`}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTfGraded(true)}
            className="min-h-[44px] px-5 rounded-lg text-sm font-semibold bg-sky-700 text-white hover:bg-sky-800 dark:bg-sky-600 cursor-pointer"
          >
            {UI_STRINGS.submit[lang]}
          </button>
          <button
            type="button"
            onClick={() => {
              setTfAnswers({});
              setTfGraded(false);
            }}
            className="min-h-[44px] px-4 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer"
          >
            {UI_STRINGS.retry[lang]}
          </button>
        </div>
      </section>

      {/* PART III: Short Answer */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
        <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.part3[lang]}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? '4 câu (mỗi câu 0,5 điểm). Hỗ trợ số nguyên, thập phân (phẩy hoặc chấm) và phân số a/b.'
              : '4 questions (0.5 pts each). Supports integers, decimals, and fractions a/b.'}
          </p>
        </div>

        <div className="space-y-4">
          {QUIZ.shortAnswer.map((sa, idx) => {
            const val = saInputs[sa.id] || '';
            const checked = !!saChecked[sa.id];
            const ok = checked && checkShortAnswer(val, sa.answer, sa.acceptedAnswers);

            return (
              <div
                key={sa.id}
                className="rounded-lg border border-slate-200 dark:border-slate-700/80 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {lang === 'vi' ? `Câu ${idx + 1}` : `Question ${idx + 1}`}
                  </span>
                  <span>{UI_STRINGS[`lv_${sa.lv}`][lang]}</span>
                </div>

                <div className="text-sm sm:text-[15px] text-slate-900 dark:text-slate-100">
                  <RichText text={sa.question[lang]} />
                </div>

                <AudioBar
                  lang={lang}
                  rate={audioRate}
                  onRateChange={setAudioRate}
                  isPlaying={playingKey === `${sa.id}-q` || playingKey === `${sa.id}-e`}
                  onStop={handleStopAudio}
                  compact
                  buttons={[
                    {
                      label: 'Listen',
                      active: playingKey === `${sa.id}-q`,
                      onPlay: () => handlePlayText(`${sa.id}-q`, sa.question[lang]),
                    },
                    ...(checked
                      ? [
                          {
                            label: 'Explanation',
                            active: playingKey === `${sa.id}-e`,
                            onPlay: () => handlePlayText(`${sa.id}-e`, sa.explanation[lang]),
                          },
                        ]
                      : []),
                  ]}
                />

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => {
                      setSaInputs((prev) => ({ ...prev, [sa.id]: e.target.value }));
                      if (checked) {
                        setSaChecked((prev) => ({ ...prev, [sa.id]: false }));
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setSaChecked((prev) => ({ ...prev, [sa.id]: true }));
                      }
                    }}
                    placeholder={UI_STRINGS.yourAnswer[lang]}
                    className={`w-48 min-h-[44px] px-3 rounded-lg border text-sm tabular-nums bg-white dark:bg-slate-900 ${
                      checked
                        ? ok
                          ? 'border-emerald-500 ring-1 ring-emerald-400'
                          : 'border-rose-500 ring-1 ring-rose-400'
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setSaChecked((prev) => ({ ...prev, [sa.id]: true }))}
                    className="min-h-[44px] px-4 rounded-lg text-sm font-semibold bg-sky-700 text-white hover:bg-sky-800 dark:bg-sky-600 cursor-pointer"
                  >
                    {lang === 'vi' ? 'Kiểm tra' : 'Check'}
                  </button>
                  {checked && (
                    <button
                      type="button"
                      onClick={() => {
                        setSaInputs((prev) => ({ ...prev, [sa.id]: '' }));
                        setSaChecked((prev) => ({ ...prev, [sa.id]: false }));
                      }}
                      className="min-h-[44px] px-3 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 cursor-pointer"
                    >
                      {UI_STRINGS.retry[lang]}
                    </button>
                  )}
                </div>

                {checked && (
                  <div
                    className={`rounded-lg border p-3 text-xs sm:text-sm space-y-1 ${
                      ok
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-100'
                        : 'border-rose-200 bg-rose-50/70 text-rose-950 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-100'
                    }`}
                  >
                    <div className="font-bold">
                      {ok ? `✓ ${UI_STRINGS.correct[lang]}` : `✗ ${UI_STRINGS.wrong[lang]}`}
                      {!ok && (
                        <span className="ml-2 font-normal">
                          ({lang === 'vi' ? 'Đáp án: ' : 'Answer: '}
                          <strong>{sa.answer}</strong>)
                        </span>
                      )}
                    </div>
                    <RichText text={sa.explanation[lang]} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Final Score Summary */}
      <section className="rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Award className="w-6 h-6 text-sky-700 dark:text-sky-400" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {lang === 'vi' ? 'Tổng kết điểm luyện tập' : 'Practice Score Summary'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {lang === 'vi'
                  ? 'Quy đổi về thang điểm 10 = (điểm đạt được / tổng điểm tối đa) × 10.'
                  : 'Scaled to 10 = (earned / max points) × 10.'}
              </p>
            </div>
          </div>

          <div className="text-2xl sm:text-3xl font-bold text-sky-800 dark:text-sky-300 tabular-nums">
            {formatPt(scoreOutOf10)} / 10
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm tabular-nums">
          <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3">
            <div className="text-xs text-slate-500 dark:text-slate-400">{lang === 'vi' ? 'Phần I (ABCD)' : 'Part I (MCQ)'}</div>
            <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              {formatPt(part1Score.pts)} / {formatPt(part1Score.maxPts)}
            </div>
          </div>
          <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3">
            <div className="text-xs text-slate-500 dark:text-slate-400">{lang === 'vi' ? 'Phần II (Đúng/Sai)' : 'Part II (T/F)'}</div>
            <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              {formatPt(part2Score.pts)} / {formatPt(part2Score.maxPts)}
            </div>
          </div>
          <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3">
            <div className="text-xs text-slate-500 dark:text-slate-400">{lang === 'vi' ? 'Phần III (Trả lời ngắn)' : 'Part III (Short)'}</div>
            <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              {formatPt(part3Score.pts)} / {formatPt(part3Score.maxPts)}
            </div>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {lang === 'vi' ? 'Làm lại toàn bộ' : 'Reset all'}
          </button>
        </div>
      </section>
    </div>
  );
};
