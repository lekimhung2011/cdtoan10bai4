import React, { useMemo, useState } from 'react';
import { RefreshCw, Lightbulb, Eye, CheckCircle2, XCircle, Flame } from 'lucide-react';
import {
  bigPow,
  binom,
  buildPascalTriangle,
  coeffOfXk,
  findGreatestCoeff,
  formatBigIntPlainGrouped,
  formatRationalShort,
  formatRationalTex,
  makeRational,
  parseRational,
  ratEqual,
  relativeBarHeights,
} from '../lib/mathExact';
import { ExpandCanvas } from './canvases/ExpandCanvas';
import { MathFormula } from './RichText';

interface SolverLabTabProps {
  lang: 'vi' | 'en';
}

type LabTool = 'expand' | 'maxcoef' | 'game-expand' | 'game-coef' | 'game-sum';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

interface ExpandQuiz {
  a: number;
  b: number;
  n: number;
  expected: bigint[]; // from x^n down to constant
  pascalRow: bigint[];
}

function makeExpandQuiz(): ExpandQuiz {
  const n = randInt(3, 6);
  const a = randInt(1, 3);
  let b = randInt(-3, 3);
  while (b === 0) b = randInt(-3, 3);
  const row = buildPascalTriangle(n)[n];
  const expected = row.map((c, k) => c * bigPow(BigInt(a), n - k) * bigPow(BigInt(b), k));
  return { a, b, n, expected, pascalRow: row };
}

interface CoefQuiz {
  a: number;
  b: number;
  n: number;
  k: number;
  expected: bigint;
}

function makeCoefQuiz(): CoefQuiz {
  const n = randInt(4, 12);
  let a = randInt(-3, 3);
  while (a === 0) a = randInt(-3, 3);
  let b = randInt(-3, 3);
  while (b === 0) b = randInt(-3, 3);
  const k = randInt(0, n);
  const expected = binom(n, n - k) * bigPow(BigInt(a), k) * bigPow(BigInt(b), n - k);
  return { a, b, n, k, expected };
}

type SumKind = 'all' | 'pow2' | 'alt' | 'even2n';

interface SumQuiz {
  kind: SumKind;
  n: number;
  tex: string;
  expected: bigint;
  hintVi: string;
  hintEn: string;
  solVi: string;
  solEn: string;
}

function makeSumQuiz(): SumQuiz {
  const kinds: SumKind[] = ['all', 'pow2', 'alt', 'even2n'];
  const kind = kinds[randInt(0, kinds.length - 1)];
  if (kind === 'all') {
    const n = randInt(3, 10);
    const ans = bigPow(2n, n);
    return {
      kind,
      n,
      tex: `C_{${n}}^0 + C_{${n}}^1 + C_{${n}}^2 + \\cdots + C_{${n}}^{${n}}`,
      expected: ans,
      hintVi: `Thay x = 1 vào khai triển (1 + x)^${n}.`,
      hintEn: `Substitute x = 1 into the expansion of (1 + x)^${n}.`,
      solVi: `(1 + 1)^${n} = 2^${n} = ${ans.toString()}.`,
      solEn: `(1 + 1)^${n} = 2^${n} = ${ans.toString()}.`,
    };
  }
  if (kind === 'pow2') {
    const n = randInt(2, 7);
    const ans = bigPow(3n, n);
    return {
      kind,
      n,
      tex: `C_{${n}}^0 + 2C_{${n}}^1 + 2^2C_{${n}}^2 + \\cdots + 2^{${n}}C_{${n}}^{${n}}`,
      expected: ans,
      hintVi: `Chọn a = 1, b = 2 trong (a + b)^${n}.`,
      hintEn: `Choose a = 1, b = 2 in (a + b)^${n}.`,
      solVi: `(1 + 2)^${n} = 3^${n} = ${ans.toString()}.`,
      solEn: `(1 + 2)^${n} = 3^${n} = ${ans.toString()}.`,
    };
  }
  if (kind === 'alt') {
    const n = randInt(3, 12);
    return {
      kind,
      n,
      tex: `C_{${n}}^0 - C_{${n}}^1 + C_{${n}}^2 - \\cdots + (${n % 2 === 0 ? '+' : '-'}1)C_{${n}}^{${n}}`,
      expected: 0n,
      hintVi: `Thay x = −1 vào khai triển (1 + x)^${n}.`,
      hintEn: `Substitute x = −1 into the expansion of (1 + x)^${n}.`,
      solVi: `(1 - 1)^${n} = 0^${n} = 0.`,
      solEn: `(1 - 1)^${n} = 0^${n} = 0.`,
    };
  }
  const n = randInt(2, 6);
  const ans = bigPow(2n, 2 * n - 1);
  return {
    kind,
    n,
    tex: `C_{${2 * n}}^0 + C_{${2 * n}}^2 + \\cdots + C_{${2 * n}}^{${2 * n}}`,
    expected: ans,
    hintVi: `Cộng khai triển (1 + 1)^${2 * n} và (1 − 1)^${2 * n}, rồi chia cho 2.`,
    hintEn: `Add the expansions of (1 + 1)^${2 * n} and (1 − 1)^${2 * n}, then divide by 2.`,
    solVi: `S = 2^{${2 * n} - 1} = 2^{${2 * n - 1}} = ${ans.toString()}.`,
    solEn: `S = 2^{${2 * n} - 1} = 2^{${2 * n - 1}} = ${ans.toString()}.`,
  };
}

export const SolverLabTab: React.FC<SolverLabTabProps> = ({ lang }) => {
  const [tool, setTool] = useState<LabTool>('expand');

  // Greatest coeff tool state
  const [mcA, setMcA] = useState('1');
  const [mcB, setMcB] = useState('2');
  const [mcN, setMcN] = useState(100);

  const mcParsedA = useMemo(() => parseRational(mcA), [mcA]);
  const mcParsedB = useMemo(() => parseRational(mcB), [mcB]);
  const mcRes = useMemo(() => {
    if (!mcParsedA || !mcParsedB || mcParsedA.num <= 0n || mcParsedB.num <= 0n) return null;
    return findGreatestCoeff(mcParsedA, mcParsedB, Math.min(200, Math.max(1, mcN)));
  }, [mcParsedA, mcParsedB, mcN]);
  const mcBars = useMemo(() => (mcRes ? relativeBarHeights(mcRes.coeffs) : []), [mcRes]);

  // Game 1: Practice Expanding
  const [expQuiz, setExpQuiz] = useState<ExpandQuiz>(() => makeExpandQuiz());
  const [expInputs, setExpInputs] = useState<string[]>(() => Array(7).fill(''));
  const [expChecked, setExpChecked] = useState<boolean[] | null>(null);
  const [expHint, setExpHint] = useState(false);
  const [expSol, setExpSol] = useState(false);
  const [expStreak, setExpStreak] = useState(0);

  const nextExpQuiz = () => {
    const q = makeExpandQuiz();
    setExpQuiz(q);
    setExpInputs(Array(q.n + 1).fill(''));
    setExpChecked(null);
    setExpHint(false);
    setExpSol(false);
  };

  const checkExpQuiz = () => {
    const flags = expQuiz.expected.map((exp, idx) => {
      const r = parseRational(expInputs[idx] || '');
      return r !== null && ratEqual(r, makeRational(exp, 1n));
    });
    setExpChecked(flags);
    if (flags.every(Boolean)) {
      setExpStreak((s) => s + 1);
    } else {
      setExpStreak(0);
    }
  };

  // Game 2: Practice Coefficient of x^k
  const [coefQuiz, setCoefQuiz] = useState<CoefQuiz>(() => makeCoefQuiz());
  const [coefInput, setCoefInput] = useState('');
  const [coefStatus, setCoefStatus] = useState<'idle' | 'ok' | 'bad'>('idle');
  const [coefHint, setCoefHint] = useState(false);
  const [coefSol, setCoefSol] = useState(false);
  const [coefStreak, setCoefStreak] = useState(0);

  const nextCoefQuiz = () => {
    setCoefQuiz(makeCoefQuiz());
    setCoefInput('');
    setCoefStatus('idle');
    setCoefHint(false);
    setCoefSol(false);
  };

  const checkCoefQuiz = () => {
    const r = parseRational(coefInput);
    if (r !== null && ratEqual(r, makeRational(coefQuiz.expected, 1n))) {
      setCoefStatus('ok');
      setCoefStreak((s) => s + 1);
    } else {
      setCoefStatus('bad');
      setCoefStreak(0);
    }
  };

  // Game 3: Practice Binomial Sums
  const [sumQuiz, setSumQuiz] = useState<SumQuiz>(() => makeSumQuiz());
  const [sumInput, setSumInput] = useState('');
  const [sumStatus, setSumStatus] = useState<'idle' | 'ok' | 'bad'>('idle');
  const [sumHint, setSumHint] = useState(false);
  const [sumSol, setSumSol] = useState(false);
  const [sumStreak, setSumStreak] = useState(0);

  const nextSumQuiz = () => {
    setSumQuiz(makeSumQuiz());
    setSumInput('');
    setSumStatus('idle');
    setSumHint(false);
    setSumSol(false);
  };

  const checkSumQuiz = () => {
    const r = parseRational(sumInput);
    if (r !== null && ratEqual(r, makeRational(sumQuiz.expected, 1n))) {
      setSumStatus('ok');
      setSumStreak((s) => s + 1);
    } else {
      setSumStatus('bad');
      setSumStreak(0);
    }
  };

  const toolButtons: { id: LabTool; label: string }[] = [
    { id: 'expand', label: lang === 'vi' ? 'Máy khai triển (n ≤ 20)' : 'Expander (n ≤ 20)' },
    { id: 'maxcoef', label: lang === 'vi' ? 'Tìm hệ số lớn nhất' : 'Greatest coefficient' },
    { id: 'game-expand', label: lang === 'vi' ? 'Luyện khai triển' : 'Practice expanding' },
    { id: 'game-coef', label: lang === 'vi' ? 'Luyện hệ số x^k' : 'Practice x^k coeff' },
    { id: 'game-sum', label: lang === 'vi' ? 'Luyện tổng tổ hợp' : 'Practice sums' },
  ];

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {toolButtons.map((tb) => (
          <button
            key={tb.id}
            type="button"
            onClick={() => setTool(tb.id)}
            className={`min-h-[42px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tool === tb.id
                ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600 dark:border-sky-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {/* Tool 1: Free Expander (up to n = 20) */}
      {tool === 'expand' && (
        <ExpandCanvas
          lang={lang}
          maxN={20}
          allowCopyLatex
          titleOverride={
            lang === 'vi'
              ? 'Máy khai triển tự do (n tới 20)'
              : 'Free Binomial Expander (up to n = 20)'
          }
        />
      )}

      {/* Tool 2: Greatest Coefficient Explorer */}
      {tool === 'maxcoef' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {lang === 'vi' ? 'Tìm hệ số lớn nhất của (b + ax)ⁿ' : 'Find the Greatest Coefficient of (b + ax)ⁿ'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {lang === 'vi'
                  ? 'So sánh tỉ số a_{k+1}/a_k = ((n − k)a) / ((k + 1)b) bằng số nguyên lớn chính xác (a, b dương).'
                  : 'Compares consecutive ratio a_{k+1}/a_k = ((n − k)a) / ((k + 1)b) with exact BigInt arithmetic (positive a, b).'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMcA('1');
                setMcB('2');
                setMcN(100);
              }}
              className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-sky-400 cursor-pointer whitespace-nowrap"
            >
              {lang === 'vi' ? 'Mẫu: (2 + x)¹⁰⁰' : 'Sample: (2 + x)¹⁰⁰'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {lang === 'vi' ? 'Hệ số a của x (a > 0)' : 'Coefficient a of x (a > 0)'}
              </span>
              <input
                type="text"
                value={mcA}
                onChange={(e) => setMcA(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-sm tabular-nums"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {lang === 'vi' ? 'Hằng số b (b > 0)' : 'Constant b (b > 0)'}
              </span>
              <input
                type="text"
                value={mcB}
                onChange={(e) => setMcB(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-sm tabular-nums"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {lang === 'vi' ? 'Số mũ n (1–200)' : 'Exponent n (1–200)'}
              </span>
              <input
                type="number"
                min={1}
                max={200}
                value={mcN}
                onChange={(e) =>
                  setMcN(Math.min(200, Math.max(1, Math.floor(Number(e.target.value) || 1))))
                }
                className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-sm tabular-nums"
              />
            </label>
          </div>

          {!mcRes ? (
            <div className="rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-700 dark:text-rose-300">
              {lang === 'vi'
                ? 'Vui lòng nhập a > 0 và b > 0 hợp lệ (nguyên, thập phân hoặc phân số).'
                : 'Please enter valid positive numbers for a and b.'}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 p-4 space-y-2 text-sm">
                <div className="overflow-x-auto">
                  <MathFormula tex={mcRes.firstRatioTex} display />
                  <MathFormula tex={mcRes.inequalityTex} display />
                </div>
                <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                  ✓ {lang === 'vi' ? 'Hệ số lớn nhất đạt tại ' : 'Greatest coefficient at '}
                  <MathFormula tex={`k = ${mcRes.bestIndices.join(', ')}`} />
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-300 overflow-x-auto">
                  {lang === 'vi' ? 'Giá trị lớn nhất: ' : 'Maximum value: '}
                  <MathFormula tex={formatRationalShort(mcRes.maxValue, 26).shortTex} />
                  {' · '}
                  <MathFormula
                    tex={`a_k = C_{${mcN}}^{k} \\cdot ${formatRationalTex(mcParsedA!)}^{k} \\cdot ${formatRationalTex(
                      mcParsedB!
                    )}^{${mcN}-k}`}
                  />
                </div>
              </div>

              {/* Bar Chart */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{lang === 'vi' ? 'Biểu đồ tỉ lệ hệ số a_k' : 'Relative size of coefficients a_k'}</span>
                  <span>
                    {lang === 'vi'
                      ? `k = 0 … ${mcN} (cột vàng là lớn nhất)`
                      : `k = 0 … ${mcN} (amber bar is maximum)`}
                  </span>
                </div>
                <div className="h-44 flex items-end gap-[2px] border-b border-slate-300 dark:border-slate-600 pt-2 overflow-x-auto">
                  {mcRes.coeffs.map((c, idx) => {
                    const isBest = mcRes.bestIndices.includes(c.k);
                    const pct = Math.max(1, Math.round(mcBars[idx] * 100));
                    return (
                      <div
                        key={c.k}
                        title={`k = ${c.k}`}
                        className={`flex-1 min-w-[3px] rounded-t transition-colors ${
                          isBest
                            ? 'bg-amber-500 dark:bg-amber-400'
                            : 'bg-sky-500/75 dark:bg-sky-600/75'
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    );
                  })}
                </div>
                <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>k = 0</span>
                  <span>k = {Math.round(mcN / 2)}</span>
                  <span>k = {mcN}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Game 1: Practice Expanding */}
      {tool === 'game-expand' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {lang === 'vi' ? 'Luyện khai triển nhị thức' : 'Practice Binomial Expansion'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'vi'
                  ? `Nhập các hệ số từ x^${expQuiz.n} giảm dần về hằng số.`
                  : `Enter each coefficient from x^${expQuiz.n} down to the constant term.`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                <Flame className="w-4 h-4" />
                {lang === 'vi' ? `Liên tiếp: ${expStreak}` : `Streak: ${expStreak}`}
              </span>
              <button
                type="button"
                onClick={nextExpQuiz}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {lang === 'vi' ? 'Bài mới' : 'New problem'}
              </button>
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 text-center">
            <MathFormula
              tex={`(${expQuiz.a === 1 ? '' : expQuiz.a}x ${expQuiz.b >= 0 ? '+' : '-'} ${Math.abs(
                expQuiz.b
              )})^{${expQuiz.n}}`}
              display
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {expQuiz.expected.map((expVal, k) => {
              const power = expQuiz.n - k;
              const status = expChecked ? expChecked[k] : null;
              return (
                <label key={k} className="space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center justify-between">
                    <MathFormula tex={power === 0 ? '\\text{hằng số}' : power === 1 ? 'x' : `x^{${power}}`} />
                    {status === true && <span className="text-emerald-600 font-bold">✓</span>}
                    {status === false && <span className="text-rose-600 font-bold">✗</span>}
                  </span>
                  <input
                    type="text"
                    value={expInputs[k] ?? ''}
                    onChange={(e) => {
                      const next = [...expInputs];
                      next[k] = e.target.value;
                      setExpInputs(next);
                    }}
                    placeholder="?"
                    className={`w-full min-h-[42px] px-3 rounded-lg border text-sm tabular-nums bg-white dark:bg-slate-900 ${
                      status === true
                        ? 'border-emerald-500 ring-1 ring-emerald-400'
                        : status === false
                          ? 'border-rose-500 ring-1 ring-rose-400'
                          : 'border-slate-300 dark:border-slate-600'
                    }`}
                  />
                  {status === false && (
                    <div className="text-[11px] text-rose-600 dark:text-rose-400 tabular-nums">
                      {lang === 'vi' ? 'Đáp án: ' : 'Ans: '}
                      {expVal.toString()}
                    </div>
                  )}
                </label>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={checkExpQuiz}
              className="min-h-[42px] px-5 rounded-lg text-sm font-semibold bg-sky-700 text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 cursor-pointer"
            >
              {lang === 'vi' ? 'Kiểm tra' : 'Check'}
            </button>
            <button
              type="button"
              onClick={() => setExpHint((p) => !p)}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-lg text-xs font-medium border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200 cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Gợi ý' : 'Hint'}
            </button>
            <button
              type="button"
              onClick={() => setExpSol((p) => !p)}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Xem lời giải' : 'Show solution'}
            </button>
          </div>

          {expHint && (
            <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-xs sm:text-sm">
              {lang === 'vi' ? `Hàng ${expQuiz.n} của tam giác Pascal: ` : `Row ${expQuiz.n} of Pascal’s triangle: `}
              <strong className="tabular-nums">{expQuiz.pascalRow.map((v) => v.toString()).join(', ')}</strong>
            </div>
          )}

          {expSol && (
            <div className="rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 p-3 space-y-1.5 text-xs sm:text-sm overflow-x-auto">
              {expQuiz.expected.map((val, k) => (
                <div key={k}>
                  <MathFormula
                    tex={`T_{${k + 1}} = C_{${expQuiz.n}}^{${k}} (${expQuiz.a}x)^{${expQuiz.n - k}} (${expQuiz.b})^{${k}} = ${val.toString()}${
                      expQuiz.n - k === 0 ? '' : expQuiz.n - k === 1 ? 'x' : `x^{${expQuiz.n - k}}`
                    }`}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Game 2: Practice Coefficient of x^k */}
      {tool === 'game-coef' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {lang === 'vi' ? 'Luyện tìm hệ số của x^k' : 'Practice Finding the Coefficient of x^k'}
            </h3>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                <Flame className="w-4 h-4" />
                {lang === 'vi' ? `Liên tiếp: ${coefStreak}` : `Streak: ${coefStreak}`}
              </span>
              <button
                type="button"
                onClick={nextCoefQuiz}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {lang === 'vi' ? 'Bài mới' : 'New problem'}
              </button>
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 text-center text-sm sm:text-base">
            {lang === 'vi' ? 'Tìm hệ số của ' : 'Find the coefficient of '}
            <MathFormula tex={`x^{${coefQuiz.k}}`} />
            {lang === 'vi' ? ' trong khai triển ' : ' in '}
            <MathFormula
              tex={`(${coefQuiz.a === 1 ? '' : coefQuiz.a === -1 ? '-' : coefQuiz.a}x ${
                coefQuiz.b >= 0 ? '+' : '-'
              } ${Math.abs(coefQuiz.b)})^{${coefQuiz.n}}`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={coefInput}
              onChange={(e) => setCoefInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && checkCoefQuiz()}
              placeholder={lang === 'vi' ? 'Nhập hệ số...' : 'Enter coefficient...'}
              className="w-48 min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm tabular-nums"
            />
            <button
              type="button"
              onClick={checkCoefQuiz}
              className="min-h-[44px] px-5 rounded-lg text-sm font-semibold bg-sky-700 text-white hover:bg-sky-800 cursor-pointer"
            >
              {lang === 'vi' ? 'Kiểm tra' : 'Check'}
            </button>
            <button
              type="button"
              onClick={() => setCoefHint((p) => !p)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg text-xs font-medium border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200 cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Gợi ý' : 'Hint'}
            </button>
            <button
              type="button"
              onClick={() => setCoefSol((p) => !p)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Xem lời giải' : 'Show solution'}
            </button>
          </div>

          {coefStatus === 'ok' && (
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              {lang === 'vi' ? 'Chính xác!' : 'Correct!'}
            </div>
          )}
          {coefStatus === 'bad' && (
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600 dark:text-rose-400">
              <XCircle className="w-4 h-4" />
              {lang === 'vi' ? 'Chưa đúng, hãy thử lại hoặc xem gợi ý.' : 'Not quite, try again or check the hint.'}
            </div>
          )}

          {coefHint && (
            <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-sm overflow-x-auto">
              <MathFormula
                tex={`C_{${coefQuiz.n}}^{${coefQuiz.n - coefQuiz.k}} \\cdot (${coefQuiz.a})^{${coefQuiz.k}} \\cdot (${coefQuiz.b})^{${coefQuiz.n - coefQuiz.k}}`}
              />
            </div>
          )}

          {coefSol && (
            <div className="rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 p-3 text-sm overflow-x-auto">
              <MathFormula
                tex={`C_{${coefQuiz.n}}^{${coefQuiz.n - coefQuiz.k}} (${coefQuiz.a})^{${coefQuiz.k}} (${coefQuiz.b})^{${
                  coefQuiz.n - coefQuiz.k
                }} = ${binom(coefQuiz.n, coefQuiz.n - coefQuiz.k).toString()} \\cdot ${bigPow(
                  BigInt(coefQuiz.a),
                  coefQuiz.k
                ).toString()} \\cdot ${bigPow(BigInt(coefQuiz.b), coefQuiz.n - coefQuiz.k).toString()} = ${formatBigIntPlainGrouped(
                  coefQuiz.expected,
                  lang
                )}`}
              />
            </div>
          )}
        </div>
      )}

      {/* Game 3: Practice Combination Sums */}
      {tool === 'game-sum' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {lang === 'vi' ? 'Luyện tính tổng tổ hợp' : 'Practice Binomial Sums'}
            </h3>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                <Flame className="w-4 h-4" />
                {lang === 'vi' ? `Liên tiếp: ${sumStreak}` : `Streak: ${sumStreak}`}
              </span>
              <button
                type="button"
                onClick={nextSumQuiz}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {lang === 'vi' ? 'Bài mới' : 'New problem'}
              </button>
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 text-center overflow-x-auto">
            <MathFormula tex={sumQuiz.tex} display />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={sumInput}
              onChange={(e) => setSumInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && checkSumQuiz()}
              placeholder={lang === 'vi' ? 'Nhập giá trị tổng...' : 'Enter the sum...'}
              className="w-48 min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm tabular-nums"
            />
            <button
              type="button"
              onClick={checkSumQuiz}
              className="min-h-[44px] px-5 rounded-lg text-sm font-semibold bg-sky-700 text-white hover:bg-sky-800 cursor-pointer"
            >
              {lang === 'vi' ? 'Kiểm tra' : 'Check'}
            </button>
            <button
              type="button"
              onClick={() => setSumHint((p) => !p)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg text-xs font-medium border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200 cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Gợi ý' : 'Hint'}
            </button>
            <button
              type="button"
              onClick={() => setSumSol((p) => !p)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Xem lời giải' : 'Show solution'}
            </button>
          </div>

          {sumStatus === 'ok' && (
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              {lang === 'vi' ? 'Chính xác!' : 'Correct!'}
            </div>
          )}
          {sumStatus === 'bad' && (
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600 dark:text-rose-400">
              <XCircle className="w-4 h-4" />
              {lang === 'vi' ? 'Chưa đúng, hãy thử lại.' : 'Not quite, try again.'}
            </div>
          )}

          {sumHint && (
            <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-sm">
              {lang === 'vi' ? sumQuiz.hintVi : sumQuiz.hintEn}
            </div>
          )}

          {sumSol && (
            <div className="rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 p-3 text-sm">
              {lang === 'vi' ? sumQuiz.solVi : sumQuiz.solEn}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
