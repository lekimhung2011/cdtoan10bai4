import React, { useMemo, useState } from 'react';
import { RotateCcw, Search, TrendingUp } from 'lucide-react';
import {
  binom,
  coeffOfXk,
  findGreatestCoeff,
  formatRationalShort,
  formatRationalTex,
  parseRational,
  ratAdd,
  ratEqual,
  ratPow,
  ratSub,
  relativeBarHeights,
} from '../../lib/mathExact';
import { MathFormula } from '../RichText';

interface CoefCanvasProps {
  lang: 'vi' | 'en';
}

export const CoefCanvas: React.FC<CoefCanvasProps> = ({ lang }) => {
  const [rawA, setRawA] = useState('1');
  const [rawB, setRawB] = useState('2');
  const [n, setN] = useState(10);
  const [k, setK] = useState(4);
  const [showMaxModal, setShowMaxModal] = useState(false);
  const [showFindN, setShowFindN] = useState(false);
  const [targetStr, setTargetStr] = useState('90');
  const [targetK, setTargetK] = useState(2);

  const a = useMemo(() => parseRational(rawA), [rawA]);
  const b = useMemo(() => parseRational(rawB), [rawB]);
  const safeK = Math.min(Math.max(0, k), n);

  const coefVal = useMemo(() => {
    if (!a || !b) return null;
    return coeffOfXk(a, b, n, safeK);
  }, [a, b, n, safeK]);

  const combNK = useMemo(() => binom(n, n - safeK), [n, safeK]);

  const sumCoeffs = useMemo(() => (a && b ? ratPow(ratAdd(a, b), n) : null), [a, b, n]);
  const altCoeffs = useMemo(() => (a && b ? ratPow(ratSub(b, a), n) : null), [a, b, n]);

  const allCoeffs = useMemo(() => {
    if (!a || !b || n > 25) return null;
    return Array.from({ length: n + 1 }, (_, i) => ({
      k: i,
      val: coeffOfXk(a, b, n, i),
    }));
  }, [a, b, n]);

  const maxRes = useMemo(() => {
    if (!showMaxModal || !a || !b) return null;
    return findGreatestCoeff(a, b, n);
  }, [showMaxModal, a, b, n]);

  const maxBars = useMemo(() => (maxRes ? relativeBarHeights(maxRes.coeffs) : []), [maxRes]);

  const foundNs = useMemo(() => {
    if (!showFindN || !a || !b) return [];
    const target = parseRational(targetStr);
    if (!target) return [];
    const matches: number[] = [];
    const start = Math.max(0, targetK);
    for (let cand = start; cand <= 200; cand++) {
      if (ratEqual(coeffOfXk(a, b, cand, targetK), target)) {
        matches.push(cand);
      }
    }
    return matches;
  }, [showFindN, a, b, targetStr, targetK]);

  const handleReset = () => {
    setRawA('1');
    setRawB('2');
    setN(10);
    setK(4);
    setShowMaxModal(false);
    setShowFindN(false);
    setTargetStr('90');
    setTargetK(2);
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'vi' ? 'Máy tìm hệ số của x^k trong (ax + b)ⁿ' : 'Coefficient Finder for x^k in (ax + b)ⁿ'}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {lang === 'vi'
              ? 'Tính chính xác hệ số bằng BigInt, xem tổng các hệ số (x = 1), tìm hệ số lớn nhất hoặc dò ngược tìm n.'
              : 'Compute exact coefficients with BigInt, inspect the sum of coefficients (x = 1), find the greatest coefficient, or solve for n.'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Đặt lại' : 'Reset'}
        </button>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => {
            setRawA('1');
            setRawB('2');
            setN(10);
            setK(4);
            setShowMaxModal(false);
            setShowFindN(false);
          }}
          className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-sky-400 cursor-pointer"
        >
          {lang === 'vi' ? 'VD5: (x + 2)¹⁰, x⁴' : 'Ex 5: (x + 2)¹⁰, x⁴'}
        </button>
        <button
          type="button"
          onClick={() => {
            setRawA('2');
            setRawB('3');
            setN(10);
            setK(8);
            setShowMaxModal(false);
            setShowFindN(false);
          }}
          className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-sky-400 cursor-pointer"
        >
          {lang === 'vi' ? 'Bài 2.11: (2x + 3)¹⁰, x⁸' : 'Ex 2.11: (2x + 3)¹⁰, x⁸'}
        </button>
        <button
          type="button"
          onClick={() => {
            setRawA('-3');
            setRawB('2');
            setN(10);
            setK(7);
            setShowMaxModal(false);
            setShowFindN(false);
          }}
          className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-sky-400 cursor-pointer"
        >
          {lang === 'vi' ? 'LT3: (2 − 3x)¹⁰, x⁷' : 'Pr 3: (2 − 3x)¹⁰, x⁷'}
        </button>
        <button
          type="button"
          onClick={() => {
            setRawA('1');
            setRawB('2');
            setN(100);
            setK(33);
            setShowMaxModal(true);
            setShowFindN(false);
          }}
          className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-sky-400 cursor-pointer"
        >
          {lang === 'vi' ? 'Bài 2.18: (2 + x)¹⁰⁰' : 'Ex 2.18: (2 + x)¹⁰⁰'}
        </button>
        <button
          type="button"
          onClick={() => {
            setRawA('-3');
            setRawB('1');
            setTargetK(2);
            setTargetStr('90');
            setShowFindN(true);
            setShowMaxModal(false);
          }}
          className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-sky-400 cursor-pointer"
        >
          {lang === 'vi' ? 'Bài 2.12: Tìm n (1 − 3x)ⁿ' : 'Ex 2.12: Find n (1 − 3x)ⁿ'}
        </button>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
        <label className="space-y-1">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">a</span>
          <input
            type="text"
            value={rawA}
            onChange={(e) => setRawA(e.target.value)}
            className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm tabular-nums"
          />
        </label>
        <label className="space-y-1">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">b</span>
          <input
            type="text"
            value={rawB}
            onChange={(e) => setRawB(e.target.value)}
            className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm tabular-nums"
          />
        </label>
        <label className="space-y-1">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">n (1–200)</span>
          <input
            type="number"
            min={1}
            max={200}
            value={n}
            onChange={(e) => {
              const v = Math.min(200, Math.max(1, Math.floor(Number(e.target.value) || 1)));
              setN(v);
              if (k > v) setK(v);
            }}
            className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm tabular-nums"
          />
        </label>
        <label className="space-y-1">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">k (0–{n})</span>
          <input
            type="number"
            min={0}
            max={n}
            value={safeK}
            onChange={(e) => {
              const v = Math.min(n, Math.max(0, Math.floor(Number(e.target.value) || 0)));
              setK(v);
            }}
            className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm tabular-nums"
          />
        </label>
      </div>

      {/* Main result */}
      {a && b && coefVal && (
        <div className="rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 p-3 space-y-2">
          <div className="text-xs font-semibold text-sky-800 dark:text-sky-300">
            {lang === 'vi' ? `Hệ số của x^${safeK} trong (` : `Coefficient of x^${safeK} in (`}
            <MathFormula tex={`${formatRationalTex(a)}x + ${formatRationalTex(b, true)})^{${n}}`} />
          </div>
          <div className="overflow-x-auto py-1 text-sm">
            <MathFormula
              tex={`C_{${n}}^{${n - safeK}} \\cdot ${formatRationalTex(a, true)}^{${safeK}} \\cdot ${formatRationalTex(
                b,
                true
              )}^{${n - safeK}} = ${combNK.toString().length > 20 ? combNK.toString().slice(0, 6) + '\\dots' : combNK.toString()} \\cdot ${formatRationalShort(
                ratPow(a, safeK)
              ).shortTex} \\cdot ${formatRationalShort(ratPow(b, n - safeK)).shortTex} = ${
                formatRationalShort(coefVal, 30).shortTex
              }`}
              display
            />
          </div>
          <div className="text-xs text-slate-700 dark:text-slate-200">
            {lang === 'vi' ? 'Số hạng chứa ' : 'Term containing '}
            <MathFormula tex={`x^{${safeK}}`} />:{' '}
            <MathFormula tex={`${formatRationalShort(coefVal, 30).shortTex} x^{${safeK}}`} />
          </div>

          <div className="pt-2 border-t border-sky-200/80 dark:border-sky-800/80 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 dark:text-slate-200">
            <div className="overflow-x-auto">
              <span className="font-medium">
                {lang === 'vi' ? 'Tổng các hệ số (x = 1): ' : 'Sum of coefficients (x = 1): '}
              </span>
              {sumCoeffs && (
                <MathFormula
                  tex={`(a + b)^{${n}} = ${formatRationalShort(sumCoeffs, 24).shortTex}`}
                />
              )}
            </div>
            <div className="overflow-x-auto">
              <span className="font-medium">
                {lang === 'vi' ? 'Bậc chẵn − Bậc lẻ (x = −1): ' : 'Even − Odd sum (x = −1): '}
              </span>
              {altCoeffs && (
                <MathFormula
                  tex={`(b - a)^{${n}} = ${formatRationalShort(altCoeffs, 24).shortTex}`}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Action toggles */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setShowMaxModal((p) => !p)}
          className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
            showMaxModal
              ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Tìm hệ số lớn nhất' : 'Find greatest coefficient'}
        </button>

        <button
          type="button"
          onClick={() => setShowFindN((p) => !p)}
          className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
            showFindN
              ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Tìm n từ hệ số đích' : 'Find n from target'}
        </button>
      </div>

      {/* Greatest coefficient panel */}
      {showMaxModal && maxRes && (
        <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-white dark:bg-slate-800 p-3 space-y-2.5">
          <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">
            {lang === 'vi'
              ? 'Hệ số lớn nhất (xét |a|, |b| dương bằng tỉ số liên tiếp)'
              : 'Greatest coefficient (positive |a|, |b| via consecutive ratio)'}
          </div>
          {maxRes.firstRatioTex && (
            <div className="overflow-x-auto text-xs sm:text-sm space-y-1">
              <MathFormula tex={maxRes.firstRatioTex} display />
              <MathFormula tex={maxRes.inequalityTex} display />
            </div>
          )}
          <div className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
            ✓ {lang === 'vi' ? 'Lớn nhất tại ' : 'Greatest at '}
            <MathFormula tex={`k = ${maxRes.bestIndices.join(', ')}`} />
            {' · '}
            {lang === 'vi' ? 'giá trị ≈ ' : 'value = '}
            <MathFormula tex={formatRationalShort(maxRes.maxValue, 18).shortTex} />
          </div>

          <div className="flex items-end gap-[1px] h-24 pt-2 border-b border-slate-200 dark:border-slate-700 overflow-x-auto">
            {maxRes.coeffs.map((c, idx) => {
              const isBest = maxRes.bestIndices.includes(c.k);
              const pct = Math.round(maxBars[idx] * 100);
              return (
                <div
                  key={c.k}
                  title={`k = ${c.k}`}
                  className={`flex-1 min-w-[2px] rounded-t transition-colors ${
                    isBest
                      ? 'bg-amber-500 dark:bg-amber-400'
                      : 'bg-sky-300 dark:bg-sky-700/70'
                  }`}
                  style={{ height: `${pct}%` }}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Find n panel */}
      {showFindN && a && b && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 space-y-3">
          <div className="flex flex-wrap items-end gap-3">
            <label className="space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {lang === 'vi' ? 'Bậc k' : 'Power k'}
              </span>
              <input
                type="number"
                min={0}
                max={200}
                value={targetK}
                onChange={(e) => setTargetK(Math.max(0, Math.min(200, Number(e.target.value) || 0)))}
                className="w-24 min-h-[38px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm tabular-nums"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {lang === 'vi' ? 'Hệ số đích' : 'Target coefficient'}
              </span>
              <input
                type="text"
                value={targetStr}
                onChange={(e) => setTargetStr(e.target.value)}
                className="w-36 min-h-[38px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm tabular-nums"
              />
            </label>
          </div>
          <div className="text-sm">
            {foundNs.length > 0 ? (
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                ✓ {lang === 'vi' ? 'Tìm thấy n = ' : 'Found n = '}
                <span className="tabular-nums">{foundNs.join(', ')}</span>
              </span>
            ) : (
              <span className="text-slate-600 dark:text-slate-400 text-xs">
                {lang === 'vi'
                  ? `Không tìm thấy n ∈ [${targetK}; 200] cho hệ số đúng bằng ${targetStr}.`
                  : `No n ∈ [${targetK}, 200] produces coefficient ${targetStr}.`}
              </span>
            )}
          </div>
        </div>
      )}

      {/* All coefficients table for n <= 25 */}
      {allCoeffs && (
        <details className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <summary className="px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer select-none">
            {lang === 'vi' ? `Tất cả các hệ số (n = ${n} ≤ 25)` : `All coefficients (n = ${n} ≤ 25)`}
          </summary>
          <div className="max-h-64 overflow-y-auto border-t border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700/60">
            {allCoeffs.map((row) => (
              <div
                key={row.k}
                className={`flex items-center justify-between px-3 py-1.5 text-xs sm:text-sm tabular-nums ${
                  row.k === safeK ? 'bg-sky-50 dark:bg-sky-950/40 font-semibold' : ''
                }`}
              >
                <MathFormula tex={`x^{${row.k}}`} />
                <span className="overflow-x-auto pl-4">
                  <MathFormula tex={formatRationalShort(row.val, 24).shortTex} />
                </span>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
};
