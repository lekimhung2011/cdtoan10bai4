import React, { useMemo, useState } from 'react';
import { RotateCcw, CheckCircle2 } from 'lucide-react';
import {
  binom,
  bigPow,
  buildPascalTriangle,
  expandSymbolic,
  formatBigIntPlainGrouped,
} from '../../lib/mathExact';
import { MathFormula } from '../RichText';

interface PascalCanvasProps {
  lang: 'vi' | 'en';
}

const SYMMETRY_PALETTE = [
  'bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-900/50 dark:text-sky-100 dark:border-sky-600',
  'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-100 dark:border-emerald-600',
  'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/50 dark:text-amber-100 dark:border-amber-600',
  'bg-indigo-100 text-indigo-900 border-indigo-300 dark:bg-indigo-900/50 dark:text-indigo-100 dark:border-indigo-600',
  'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-900/50 dark:text-rose-100 dark:border-rose-600',
  'bg-teal-100 text-teal-900 border-teal-300 dark:bg-teal-900/50 dark:text-teal-100 dark:border-teal-600',
  'bg-orange-100 text-orange-900 border-orange-300 dark:bg-orange-900/50 dark:text-orange-100 dark:border-orange-600',
  'bg-cyan-100 text-cyan-900 border-cyan-300 dark:bg-cyan-900/50 dark:text-cyan-100 dark:border-cyan-600',
];

export const PascalCanvas: React.FC<PascalCanvasProps> = ({ lang }) => {
  const [maxN, setMaxN] = useState(6);
  const [selected, setSelected] = useState<{ n: number; k: number } | null>({ n: 5, k: 2 });
  const [showComb, setShowComb] = useState(false);
  const [showSymmetry, setShowSymmetry] = useState(false);
  const [highlightRow, setHighlightRow] = useState<number | null>(null);
  const [verified, setVerified] = useState<boolean | null>(null);

  // Build strictly by adding adjacent entries from the row above
  const rows = useMemo(() => buildPascalTriangle(maxN), [maxN]);

  const handleReset = () => {
    setMaxN(6);
    setSelected({ n: 5, k: 2 });
    setShowComb(false);
    setShowSymmetry(false);
    setHighlightRow(null);
    setVerified(null);
  };

  const handleQuickRow = (r: number) => {
    if (maxN < r) setMaxN(r);
    setHighlightRow(r);
    setSelected(null);
  };

  const handleVerifyWithBinom = () => {
    let ok = true;
    for (let n = 0; n <= maxN; n++) {
      for (let k = 0; k <= n; k++) {
        if (rows[n][k] !== binom(n, k)) {
          ok = false;
          break;
        }
      }
      if (!ok) break;
    }
    setVerified(ok);
  };

  const activeParents = useMemo(() => {
    if (!selected || selected.n === 0 || selected.k === 0 || selected.k === selected.n) {
      return [] as { n: number; k: number }[];
    }
    return [
      { n: selected.n - 1, k: selected.k - 1 },
      { n: selected.n - 1, k: selected.k },
    ];
  }, [selected]);

  const selectedIsParent = (n: number, k: number) =>
    activeParents.some((p) => p.n === n && p.k === k);

  const highlightExpansion = useMemo(() => {
    if (highlightRow === null) return null;
    const rowVals = rows[highlightRow] || buildPascalTriangle(highlightRow)[highlightRow];
    const sym = expandSymbolic(highlightRow);
    return { rowVals, sym };
  }, [highlightRow, rows]);

  const cellTextClass =
    maxN >= 11
      ? 'text-[10px] sm:text-xs min-w-[28px] sm:min-w-[34px] px-1 py-0.5'
      : maxN >= 8
        ? 'text-[11px] sm:text-xs min-w-[30px] sm:min-w-[38px] px-1.5 py-1'
        : 'text-xs sm:text-sm min-w-[34px] sm:min-w-[42px] px-2 py-1';

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'vi' ? 'Mô phỏng tương tác: Tam giác Pascal' : 'Interactive Canvas: Pascal’s Triangle'}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {lang === 'vi'
              ? 'Chạm vào một ô bất kì để xem hai ô cha cộng thành ô đó. Mỗi hàng n cho đúng các hệ số của (a + b)ⁿ và có tổng bằng 2ⁿ.'
              : 'Tap any cell to highlight the two parent cells above that add up to it. Row n gives the coefficients of (a + b)ⁿ and sums to 2ⁿ.'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Đặt lại' : 'Reset'}
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-4 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
        <label className="flex items-center gap-3 text-xs font-medium text-slate-700 dark:text-slate-200">
          <span className="whitespace-nowrap">
            {lang === 'vi' ? `Số hàng cuối N = ${maxN}` : `Last row N = ${maxN}`}
          </span>
          <input
            type="range"
            min={2}
            max={14}
            value={maxN}
            onChange={(e) => {
              const v = Number(e.target.value);
              setMaxN(v);
              if (selected && selected.n > v) setSelected(null);
              if (highlightRow !== null && highlightRow > v) setHighlightRow(null);
              setVerified(null);
            }}
            className="w-28 sm:w-36 accent-sky-700 dark:accent-sky-500"
            aria-label="Last row N"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowComb((p) => !p)}
            className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
              showComb
                ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600 dark:border-sky-600'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
            }`}
          >
            {lang === 'vi' ? 'Hiện dạng C_n^k' : 'Show C_n^k form'}
          </button>

          <button
            type="button"
            onClick={() => setShowSymmetry((p) => !p)}
            className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
              showSymmetry
                ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600 dark:border-sky-600'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
            }`}
          >
            {lang === 'vi' ? 'Tô màu đối xứng' : 'Color symmetry'}
          </button>

          <button
            type="button"
            onClick={handleVerifyWithBinom}
            className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 cursor-pointer whitespace-nowrap inline-flex items-center gap-1"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {lang === 'vi' ? 'Kiểm tra bằng C_n^k' : 'Verify with C_n^k'}
          </button>
        </div>
      </div>

      {/* Quick row buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {lang === 'vi' ? 'Chọn nhanh:' : 'Quick rows:'}
        </span>
        {[6, 7, 8].map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => handleQuickRow(r)}
            className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
              highlightRow === r
                ? 'bg-amber-600 text-white border-amber-600 dark:bg-amber-500 dark:border-amber-500'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
            }`}
          >
            {lang === 'vi' ? `Hàng ${r}` : `Row ${r}`}
          </button>
        ))}
        {verified === true && (
          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            ✓ {lang === 'vi' ? 'Mọi ô khớp công thức C_n^k' : 'All cells match C_n^k'}
          </span>
        )}
      </div>

      {/* Triangle canvas */}
      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3">
        <div className="min-w-max mx-auto flex flex-col gap-1.5">
          {rows.map((row, n) => {
            const isRowLit = highlightRow === n;
            const rowSum = bigPow(2n, n);
            return (
              <div
                key={n}
                className={`grid grid-cols-[54px_1fr_92px] items-center gap-2 rounded-md px-1 py-0.5 transition-colors ${
                  isRowLit ? 'bg-amber-50/90 dark:bg-amber-950/40 ring-1 ring-amber-300 dark:ring-amber-700' : ''
                }`}
              >
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                  {lang === 'vi' ? `Hàng ${n}` : `Row ${n}`}
                </span>

                <div className="flex items-center justify-center gap-1 sm:gap-1.5">
                  {row.map((val, k) => {
                    const isSelected = selected?.n === n && selected?.k === k;
                    const isParent = selectedIsParent(n, k);
                    const symGroup = Math.min(k, n - k) % SYMMETRY_PALETTE.length;

                    let styleClass =
                      'bg-slate-50 text-slate-800 border-slate-200 hover:border-sky-400 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700';

                    if (showSymmetry && !isSelected && !isParent) {
                      styleClass = SYMMETRY_PALETTE[symGroup];
                    }
                    if (isParent) {
                      styleClass =
                        'bg-amber-100 text-amber-950 border-amber-500 ring-2 ring-amber-400/60 dark:bg-amber-900/60 dark:text-amber-100 dark:border-amber-400 font-bold';
                    }
                    if (isSelected) {
                      styleClass =
                        'bg-sky-700 text-white border-sky-800 ring-2 ring-sky-400/70 dark:bg-sky-500 dark:border-sky-300 font-bold';
                    }

                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => {
                          setSelected({ n, k });
                          setHighlightRow(null);
                        }}
                        className={`rounded-md border text-center tabular-nums transition-all cursor-pointer select-none ${cellTextClass} ${styleClass}`}
                        aria-label={`Row ${n}, position ${k}, value ${val.toString()}`}
                      >
                        {showComb ? (
                          <MathFormula tex={`C_{${n}}^{${k}}`} />
                        ) : (
                          <span>{val.toString()}</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <span className="text-[11px] text-right text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                  Σ = {formatBigIntPlainGrouped(rowSum, lang)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected cell readout */}
      {selected && rows[selected.n] && (
        <div className="rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 p-3 text-sm flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="font-semibold text-sky-900 dark:text-sky-100 leading-[1.7]">
              <MathFormula tex={`C_{${selected.n}}^{${selected.k}} = ${rows[selected.n][selected.k].toString()}`} />
              <span className="ml-2 text-xs font-normal text-sky-700 dark:text-sky-300">
                ({lang === 'vi' ? `hàng ${selected.n}, vị trí ${selected.k}` : `row ${selected.n}, index ${selected.k}`})
              </span>
            </div>
            {activeParents.length === 2 ? (
              <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 tabular-nums leading-[1.7]">
                {lang === 'vi' ? 'Tổng hai ô cha: ' : 'Sum of parent cells: '}
                <strong className="text-amber-800 dark:text-amber-300">
                  {rows[selected.n - 1][selected.k - 1].toString()}
                </strong>
                {' + '}
                <strong className="text-amber-800 dark:text-amber-300">
                  {rows[selected.n - 1][selected.k].toString()}
                </strong>
                {' = '}
                <strong className="text-sky-800 dark:text-sky-300">
                  {rows[selected.n][selected.k].toString()}
                </strong>
                <span className="ml-2 text-slate-500 dark:text-slate-400">
                  (<MathFormula tex={`C_{${selected.n - 1}}^{${selected.k - 1}} + C_{${selected.n - 1}}^{${selected.k}} = C_{${selected.n}}^{${selected.k}}`} />)
                </span>
              </div>
            ) : (
              <div className="text-xs text-slate-600 dark:text-slate-300">
                {lang === 'vi'
                  ? 'Ô nằm ở rìa của tam giác nên luôn bằng 1 (không phải tổng của hai ô phía trên).'
                  : 'This cell lies on the outer edge of the triangle, so it is always 1 (not a sum of two cells above).'}
              </div>
            )}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300">
            <MathFormula tex={`C_{${selected.n}}^{${selected.k}} = C_{${selected.n}}^{${selected.n - selected.k}} = ${rows[selected.n][selected.k].toString()}`} />
          </div>
        </div>
      )}

      {/* Highlighted quick row expansion */}
      {highlightRow !== null && highlightExpansion && (
        <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3 space-y-2">
          <div className="text-sm font-semibold text-amber-900 dark:text-amber-100">
            {lang === 'vi' ? `Hàng ${highlightRow}: ` : `Row ${highlightRow}: `}
            <span className="tabular-nums font-bold">
              {highlightExpansion.rowVals.map((v) => v.toString()).join(', ')}
            </span>
          </div>
          <div className="overflow-x-auto py-1 text-sm text-slate-800 dark:text-slate-100">
            <MathFormula tex={`(a + b)^{${highlightRow}} = `} />
            {highlightExpansion.sym.terms.map((t, idx) => (
              <React.Fragment key={t.k}>
                {idx > 0 && <span> + </span>}
                <span className="font-semibold text-sky-800 dark:text-sky-300">
                  {t.comb === 1n ? '' : t.comb.toString()}
                </span>
                <MathFormula
                  tex={`${highlightRow - t.k === 0 ? '' : highlightRow - t.k === 1 ? 'a' : `a^{${highlightRow - t.k}}`}${
                    t.k === 0 ? '' : t.k === 1 ? 'b' : `b^{${t.k}}`
                  }`}
                />
              </React.Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
