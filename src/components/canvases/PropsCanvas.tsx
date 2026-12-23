import React, { useMemo, useState } from 'react';
import { RotateCcw, BookOpen, Table2 } from 'lucide-react';
import { binom, factorial, formatBigIntShort } from '../../lib/mathExact';
import { SGK_ITEMS } from '../../data/lessonData';
import { MathFormula, RichText } from '../RichText';
import { BigNumber } from '../BigNumber';

interface PropsCanvasProps {
  lang: 'vi' | 'en';
}

export const PropsCanvas: React.FC<PropsCanvasProps> = ({ lang }) => {
  const [n, setN] = useState(6);
  const [k, setK] = useState(2);
  const [showAllRow, setShowAllRow] = useState(false);
  const [showProof, setShowProof] = useState(false);

  const safeK = Math.min(k, n);
  const cnk = useMemo(() => binom(n, safeK), [n, safeK]);
  const cSym = useMemo(() => binom(n, n - safeK), [n, safeK]);
  const canPascal = n >= 1 && safeK >= 1 && safeK < n;
  const cPrevLeft = canPascal ? binom(n - 1, safeK - 1) : 0n;
  const cPrevRight = canPascal ? binom(n - 1, safeK) : 0n;
  const proofItem = useMemo(() => SGK_ITEMS.find((it) => it.id === 'cm-tinh-chat'), []);

  const rowTable = useMemo(() => {
    return Array.from({ length: n + 1 }, (_, i) => {
      const left = binom(n, i);
      const right = binom(n, n - i);
      return { k: i, left, right, ok: left === right };
    });
  }, [n]);

  const handleReset = () => {
    setN(6);
    setK(2);
    setShowAllRow(false);
    setShowProof(false);
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'vi' ? 'Kiểm tra tính chất của C_n^k' : 'Verify Properties of C_n^k'}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {lang === 'vi'
              ? 'Chọn n (0 đến 30) và k (0 đến n) để kiểm chứng tính đối xứng, hệ thức Pascal và công thức giai thừa bằng số nguyên lớn chính xác.'
              : 'Choose n (0 to 30) and k (0 to n) to check symmetry, Pascal’s identity, and the factorial formula using exact big integers.'}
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

      {/* Selectors */}
      <div className="flex flex-wrap items-center gap-4 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
        <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
          <span>n = {n}</span>
          <input
            type="range"
            min={0}
            max={30}
            value={n}
            onChange={(e) => {
              const v = Number(e.target.value);
              setN(v);
              if (k > v) setK(v);
            }}
            className="w-28 sm:w-40 accent-sky-700 dark:accent-sky-500"
          />
        </label>

        <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
          <span>k = {safeK}</span>
          <input
            type="range"
            min={0}
            max={n}
            value={safeK}
            onChange={(e) => setK(Number(e.target.value))}
            className="w-28 sm:w-40 accent-sky-700 dark:accent-sky-500"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAllRow((p) => !p)}
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium border cursor-pointer whitespace-nowrap ${
              showAllRow
                ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            {lang === 'vi' ? 'Duyệt cả hàng n' : 'Browse full row n'}
          </button>

          <button
            type="button"
            onClick={() => setShowProof((p) => !p)}
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium border cursor-pointer whitespace-nowrap ${
              showProof
                ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            {lang === 'vi' ? 'Xem chứng minh' : 'Show proof'}
          </button>
        </div>
      </div>

      {/* 3 Property cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Card 1: Symmetry */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 space-y-2">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
            {lang === 'vi' ? '1. Đối xứng' : '1. Symmetry'}
          </div>
          <div className="text-sm leading-[1.7] space-y-1">
            <div>
              <MathFormula tex={`C_{${n}}^{${safeK}} = `} />
              <BigNumber value={cnk} lang={lang} />
            </div>
            <div>
              <MathFormula tex={`C_{${n}}^{${n - safeK}} = `} />
              <BigNumber value={cSym} lang={lang} />
            </div>
          </div>
          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {cnk === cSym
              ? `✓ ${lang === 'vi' ? 'Bằng nhau' : 'Equal'}`
              : `✗ ${lang === 'vi' ? 'Không bằng nhau' : 'Not equal'}`}
          </div>
        </div>

        {/* Card 2: Pascal Identity */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 space-y-2">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
            {lang === 'vi' ? '2. Hệ thức Pascal' : '2. Pascal’s Identity'}
          </div>
          {canPascal ? (
            <>
              <div className="text-sm leading-[1.7] space-y-1">
                <div>
                  <MathFormula tex={`C_{${n - 1}}^{${safeK - 1}} + C_{${n - 1}}^{${safeK}}`} />
                  {' = '}
                  <BigNumber value={cPrevLeft} lang={lang} />
                  {' + '}
                  <BigNumber value={cPrevRight} lang={lang} />
                </div>
                <div>
                  {'= '}
                  <BigNumber value={cPrevLeft + cPrevRight} lang={lang} />
                  {' · '}
                  <MathFormula tex={`C_{${n}}^{${safeK}} = `} />
                  <BigNumber value={cnk} lang={lang} />
                </div>
              </div>
              <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {cPrevLeft + cPrevRight === cnk
                  ? `✓ ${lang === 'vi' ? 'Hệ thức đúng' : 'Identity holds'}`
                  : '✗'}
              </div>
            </>
          ) : (
            <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {safeK === n && n >= 1 ? (
                <>
                  <MathFormula tex={`C_{${n - 1}}^{${n - 1}} + C_{${n - 1}}^{${n}} = 1 + 0 = 1 = C_{${n}}^{${n}}`} />
                  <div className="mt-1 text-emerald-700 dark:text-emerald-400 font-medium">
                    ✓ {lang === 'vi' ? 'Quy ước C_{n-1}^n = 0' : 'With C_{n-1}^n = 0'}
                  </div>
                </>
              ) : (
                <span>
                  {lang === 'vi'
                    ? 'Cần n ≥ 1 và k ≥ 1 để áp dụng hệ thức Pascal.'
                    : 'Requires n ≥ 1 and k ≥ 1 for Pascal’s identity.'}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Card 3: Factorial formula */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 space-y-2">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
            {lang === 'vi' ? '3. Công thức giai thừa' : '3. Factorial Formula'}
          </div>
          <div className="text-sm leading-[1.8] overflow-x-auto py-1">
            {n <= 12 ? (
              <MathFormula
                tex={`\\dfrac{${n}!}{${safeK}!\\cdot ${n - safeK}!} = \\dfrac{${factorial(n).toString()}}{${factorial(
                  safeK
                ).toString()} \\cdot ${factorial(n - safeK).toString()}} = ${cnk.toString()}`}
              />
            ) : (
              <div className="space-y-1">
                <MathFormula tex={`\\dfrac{${n}!}{${safeK}!\\cdot ${n - safeK}!}`} />
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'vi'
                    ? '(Giai thừa lớn; giá trị tính bằng rút gọn trực tiếp)'
                    : '(Large factorial; computed directly via exact reduction)'}
                </div>
                <div>
                  {'= '}
                  <BigNumber value={cnk} lang={lang} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Browse all row n */}
      {showAllRow && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <table className="w-full text-xs sm:text-sm border-collapse">
            <thead className="bg-slate-100 dark:bg-slate-900">
              <tr>
                <th className="px-3 py-2 text-left font-semibold border-b border-slate-200 dark:border-slate-700">k</th>
                <th className="px-3 py-2 text-left font-semibold border-b border-slate-200 dark:border-slate-700">
                  <MathFormula tex={`C_{${n}}^{k}`} />
                </th>
                <th className="px-3 py-2 text-left font-semibold border-b border-slate-200 dark:border-slate-700">
                  <MathFormula tex={`C_{${n}}^{${n}-k}`} />
                </th>
                <th className="px-3 py-2 text-center font-semibold border-b border-slate-200 dark:border-slate-700">
                  {lang === 'vi' ? 'Kiểm tra' : 'Check'}
                </th>
              </tr>
            </thead>
            <tbody>
              {rowTable.map((r) => (
                <tr
                  key={r.k}
                  className={`border-b last:border-b-0 border-slate-200/70 dark:border-slate-700/70 ${
                    r.k === safeK ? 'bg-sky-50 dark:bg-sky-950/30' : ''
                  }`}
                >
                  <td className="px-3 py-1.5 tabular-nums font-medium">{r.k}</td>
                  <td className="px-3 py-1.5 tabular-nums">{formatBigIntShort(r.left).short}</td>
                  <td className="px-3 py-1.5 tabular-nums">{formatBigIntShort(r.right).short}</td>
                  <td className="px-3 py-1.5 text-center text-emerald-700 dark:text-emerald-400 font-semibold">
                    {r.ok ? '✓' : '✗'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Proof from SGK cm-tinh-chat */}
      {showProof && proofItem && (
        <div className="rounded-lg border border-sky-200 dark:border-sky-800 bg-white dark:bg-slate-800 p-3 space-y-2">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
            {proofItem.name[lang]} ({lang === 'vi' ? `Trang ${proofItem.page}` : `Page ${proofItem.page}`})
          </div>
          <RichText text={proofItem.solution[lang]} className="text-sm text-slate-700 dark:text-slate-200" numberedLines />
        </div>
      )}
    </div>
  );
};
