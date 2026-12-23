import React, { useMemo, useState } from 'react';
import { RotateCcw, Layers } from 'lucide-react';
import {
  bigPow,
  binom,
  generateSubsetsBySize,
  formatBigIntPlainGrouped,
} from '../../lib/mathExact';
import { MathFormula } from '../RichText';
import { BigNumber } from '../BigNumber';

interface SubsetsCanvasProps {
  lang: 'vi' | 'en';
}

export const SubsetsCanvas: React.FC<SubsetsCanvasProps> = ({ lang }) => {
  const [n, setN] = useState(5);
  const [showSubsets, setShowSubsets] = useState(false);

  const rows = useMemo(() => {
    let cum = 0n;
    let maxVal = 0n;
    const list: { k: number; c: bigint; cum: bigint }[] = [];
    for (let k = 0; k <= n; k++) {
      const c = binom(n, k);
      cum += c;
      if (c > maxVal) maxVal = c;
      list.push({ k, c, cum });
    }
    return { list, total: cum, maxVal };
  }, [n]);

  const expectedTotal = useMemo(() => bigPow(2n, n), [n]);

  // Classic identities computed directly via BigInt loops
  const identities = useMemo(() => {
    let sumAlt = 0n;
    let sum2k = 0n;
    let sumNeg2k = 0n;
    for (let k = 0; k <= n; k++) {
      const c = binom(n, k);
      sumAlt += k % 2 === 0 ? c : -c;
      sum2k += c * bigPow(2n, k);
      sumNeg2k += c * (k % 2 === 0 ? bigPow(2n, k) : -bigPow(2n, k));
    }

    let sumEven2n = 0n;
    for (let k = 0; k <= 2 * n; k += 2) {
      sumEven2n += binom(2 * n, k);
    }

    return {
      sumAlt,
      sum2k,
      rhs3n: bigPow(3n, n),
      sumNeg2k,
      rhsNeg1n: n % 2 === 0 ? 1n : -1n,
      sumEven2n,
      rhsEven2n: n === 0 ? 1n : bigPow(2n, 2 * n - 1),
    };
  }, [n]);

  const subsetGroups = useMemo(() => {
    if (!showSubsets || n > 4) return null;
    return generateSubsetsBySize(n);
  }, [showSubsets, n]);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'vi'
              ? 'Số tập con và các tổng tổ hợp'
              : 'Number of Subsets & Combination Sums'}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {lang === 'vi'
              ? 'Điều chỉnh n để xem số tập con k phần tử C_n^k, tổng 2ⁿ, tổng đan dấu và kiểm chứng các tổng tổ hợp quen thuộc.'
              : 'Adjust n to explore k-element subsets C_n^k, total 2ⁿ, alternating sum, and verify common binomial identities.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setN(5);
            setShowSubsets(false);
          }}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Đặt lại' : 'Reset'}
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-4 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
        <label className="flex items-center gap-3 text-xs font-medium text-slate-700 dark:text-slate-200">
          <span>n = {n}</span>
          <input
            type="range"
            min={0}
            max={12}
            value={n}
            onChange={(e) => {
              const v = Number(e.target.value);
              setN(v);
              if (v > 4) setShowSubsets(false);
            }}
            className="w-36 sm:w-48 accent-sky-700 dark:accent-sky-500"
          />
        </label>

        {n <= 4 && (
          <button
            type="button"
            onClick={() => setShowSubsets((p) => !p)}
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
              showSubsets
                ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            {lang === 'vi' ? 'Liệt kê các tập con' : 'List all subsets'}
          </button>
        )}
      </div>

      {/* Bars per k */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 space-y-2">
        {rows.list.map((r) => {
          const widthPct = rows.maxVal > 0n ? Number((r.c * 100n) / rows.maxVal) : 0;
          return (
            <div key={r.k} className="grid grid-cols-[68px_1fr_92px] items-center gap-2 text-xs sm:text-sm">
              <div className="whitespace-nowrap">
                <MathFormula tex={`C_{${n}}^{${r.k}}`} />
              </div>
              <div className="h-5 rounded bg-slate-100 dark:bg-slate-900 overflow-hidden flex items-center">
                <div
                  className="h-full bg-sky-600 dark:bg-sky-500 rounded transition-all duration-200"
                  style={{ width: `${Math.max(2, widthPct)}%` }}
                />
              </div>
              <div className="text-right tabular-nums text-xs">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {formatBigIntPlainGrouped(r.c, lang)}
                </span>
                <span className="text-slate-400 dark:text-slate-500 ml-1">
                  ({formatBigIntPlainGrouped(r.cum, lang)})
                </span>
              </div>
            </div>
          );
        })}

        <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <span>
            {lang === 'vi' ? 'Tổng số tập con: ' : 'Total subsets: '}
            <strong className="tabular-nums text-sky-800 dark:text-sky-300">
              {formatBigIntPlainGrouped(rows.total, lang)}
            </strong>
            {' = '}
            <MathFormula tex={`2^{${n}}`} />{' '}
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
              {rows.total === expectedTotal ? '✓' : '✗'}
            </span>
          </span>
          {n >= 1 && (
            <span className="text-slate-600 dark:text-slate-300">
              {lang === 'vi' ? 'Chẵn = lẻ = ' : 'Even = odd = '}
              <MathFormula tex={`2^{${n - 1}} = ${formatBigIntPlainGrouped(bigPow(2n, n - 1), lang)}`} />
            </span>
          )}
        </div>
      </div>

      {/* Explicit subset chips for n <= 4 */}
      {subsetGroups && (
        <div className="rounded-lg border border-sky-200 dark:border-sky-800 bg-white dark:bg-slate-800 p-3 space-y-2">
          <div className="text-xs font-semibold text-sky-800 dark:text-sky-300">
            {lang === 'vi'
              ? `Tất cả ${1 << n} tập con của {${Array.from({ length: n }, (_, i) => i + 1).join(', ')}}`
              : `All ${1 << n} subsets of {${Array.from({ length: n }, (_, i) => i + 1).join(', ')}}`}
          </div>
          {subsetGroups.map((group, size) => (
            <div key={size} className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="w-16 shrink-0 font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                k = {size} ({group.length}):
              </span>
              {group.map((sub, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono text-slate-800 dark:text-slate-200"
                >
                  {sub.length === 0 ? '∅' : `{${sub.join(', ')}}`}
                </span>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Common combination sums */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 space-y-2 text-xs sm:text-sm">
        <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          {lang === 'vi' ? `Các tổng quen thuộc (n = ${n})` : `Common identities (n = ${n})`}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 py-1 border-b border-slate-100 dark:border-slate-700/60">
          <MathFormula tex={`C_{${n}}^{0} - C_{${n}}^{1} + C_{${n}}^{2} - \\cdots = ${identities.sumAlt.toString()}`} />
          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            {n >= 1 ? (identities.sumAlt === 0n ? '= 0 ✓' : '✗') : '= 1 (n = 0)'}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 py-1 border-b border-slate-100 dark:border-slate-700/60">
          <MathFormula tex={`\\sum_{k=0}^{${n}} C_{${n}}^{k}\\cdot 2^{k} = 3^{${n}}`} />
          <span className="text-xs">
            <BigNumber value={identities.sum2k} lang={lang} />{' '}
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
              {identities.sum2k === identities.rhs3n ? '✓' : '✗'}
            </span>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 py-1 border-b border-slate-100 dark:border-slate-700/60">
          <MathFormula tex={`\\sum_{k=0}^{${n}} C_{${n}}^{k}\\cdot (-2)^{k} = (-1)^{${n}}`} />
          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            = {identities.sumNeg2k.toString()} {identities.sumNeg2k === identities.rhsNeg1n ? '✓' : '✗'}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 py-1">
          <MathFormula tex={`C_{${2 * n}}^{0} + C_{${2 * n}}^{2} + \\cdots + C_{${2 * n}}^{${2 * n}} = 2^{${n === 0 ? 0 : 2 * n - 1}}`} />
          <span className="text-xs">
            <BigNumber value={identities.sumEven2n} lang={lang} />{' '}
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
              {identities.sumEven2n === identities.rhsEven2n ? '✓' : '✗'}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
};
