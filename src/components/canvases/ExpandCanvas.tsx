import React, { useMemo, useState } from 'react';
import { RotateCcw, Copy, Check } from 'lucide-react';
import {
  expandBinomial,
  expandSymbolic,
  formatTermBaseTex,
  parseBinomialTerm,
} from '../../lib/mathExact';
import { MathFormula } from '../RichText';

interface ExpandCanvasProps {
  lang: 'vi' | 'en';
  maxN?: number;
  allowCopyLatex?: boolean;
  titleOverride?: string;
}

const PRESETS = [
  { label: '(3 − 2x)⁵', a: '3', b: '-2x', n: 5, sym: false },
  { label: '(3x − 2)⁴', a: '3x', b: '-2', n: 4, sym: false },
  { label: '(2x − 3y)⁴', a: '2x', b: '-3y', n: 4, sym: false },
  { label: '(x − 1)⁵', a: 'x', b: '-1', n: 5, sym: false },
  { label: '(1 − 2x)⁵', a: '1', b: '-2x', n: 5, sym: false },
  { label: '(x − 2y)⁶', a: 'x', b: '-2y', n: 6, sym: false },
  { label: '(2x − 1)⁴', a: '2x', b: '-1', n: 4, sym: false },
  { label: '(a + b)⁷', a: 'a', b: 'b', n: 7, sym: true },
];

export const ExpandCanvas: React.FC<ExpandCanvasProps> = ({
  lang,
  maxN = 12,
  allowCopyLatex = false,
  titleOverride,
}) => {
  const [rawA, setRawA] = useState('3');
  const [rawB, setRawB] = useState('-2x');
  const [n, setN] = useState(5);
  const [method, setMethod] = useState<'pascal' | 'comb'>('comb');
  const [symbolic, setSymbolic] = useState(false);
  const [copied, setCopied] = useState(false);

  const parsedA = useMemo(() => parseBinomialTerm(rawA), [rawA]);
  const parsedB = useMemo(() => parseBinomialTerm(rawB), [rawB]);

  const symResult = useMemo(() => expandSymbolic(Math.min(maxN, Math.max(1, n))), [n, maxN]);

  const result = useMemo(() => {
    if (symbolic || !parsedA || !parsedB) return null;
    const clampedN = Math.min(maxN, Math.max(1, n));
    return expandBinomial(parsedA, parsedB, clampedN);
  }, [symbolic, parsedA, parsedB, n, maxN]);

  const handleReset = () => {
    setRawA('3');
    setRawB('-2x');
    setN(5);
    setMethod('comb');
    setSymbolic(false);
  };

  const handleCopyLatex = async () => {
    const tex = symbolic
      ? `(a + b)^{${n}} = ${symResult.fullTex}`
      : result && parsedA && parsedB
        ? `(${formatTermBaseTex(parsedA)} + ${formatTermBaseTex(parsedB, true)})^{${n}} = ${result.polynomialLatexRaw}`
        : '';
    if (!tex) return;
    try {
      await navigator.clipboard.writeText(tex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {titleOverride ||
              (lang === 'vi'
                ? 'Máy khai triển nhị thức Newton'
                : 'Newton Binomial Expander')}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {lang === 'vi'
              ? 'Nhập hạng tử A và B (hệ số nguyên, thập phân hoặc phân số nhân với x, y hoặc hằng số). Chọn cách dùng tam giác Pascal hoặc công thức C_n^k.'
              : 'Enter terms A and B (integer, decimal, or fraction coefficients times x, y, or constant). Switch between Pascal’s triangle and C_n^k formula.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {allowCopyLatex && (
            <button
              type="button"
              onClick={handleCopyLatex}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200 hover:bg-sky-100 cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied
                ? lang === 'vi'
                  ? 'Đã chép'
                  : 'Copied'
                : lang === 'vi'
                  ? 'Chép LaTeX'
                  : 'Copy LaTeX'}
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {lang === 'vi' ? 'Đặt lại' : 'Reset'}
          </button>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setSymbolic(p.sym);
              setRawA(p.sym ? 'a' : p.a);
              setRawB(p.sym ? 'b' : p.b);
              setN(Math.min(maxN, p.n));
            }}
            className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-sky-400 hover:text-sky-700 dark:hover:text-sky-300 cursor-pointer whitespace-nowrap"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
        <label className="space-y-1">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {lang === 'vi' ? 'Hạng tử A' : 'Term A'}
          </span>
          <input
            type="text"
            value={symbolic ? 'a' : rawA}
            disabled={symbolic}
            onChange={(e) => setRawA(e.target.value)}
            placeholder="3, 2x, 1/2x"
            className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-60"
          />
        </label>

        <label className="space-y-1">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {lang === 'vi' ? 'Hạng tử B' : 'Term B'}
          </span>
          <input
            type="text"
            value={symbolic ? 'b' : rawB}
            disabled={symbolic}
            onChange={(e) => setRawB(e.target.value)}
            placeholder="-2x, -3y, -1"
            className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-60"
          />
        </label>

        <label className="space-y-1">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {lang === 'vi' ? `Số mũ n (1–${maxN})` : `Exponent n (1–${maxN})`}
          </span>
          <input
            type="number"
            min={1}
            max={maxN}
            value={n}
            onChange={(e) => {
              const val = Math.floor(Number(e.target.value));
              if (!Number.isNaN(val)) setN(Math.min(maxN, Math.max(1, val)));
            }}
            className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm tabular-nums text-slate-900 dark:text-slate-100"
          />
        </label>

        <div className="space-y-1">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300 block">
            {lang === 'vi' ? 'Phương pháp & chế độ' : 'Method & mode'}
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setMethod('pascal')}
              className={`min-h-[40px] px-2.5 rounded-lg text-xs font-medium border cursor-pointer ${
                method === 'pascal'
                  ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
              }`}
            >
              Pascal
            </button>
            <button
              type="button"
              onClick={() => setMethod('comb')}
              className={`min-h-[40px] px-2.5 rounded-lg text-xs font-medium border cursor-pointer ${
                method === 'comb'
                  ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
              }`}
            >
              <MathFormula tex="C_n^k" />
            </button>
            <button
              type="button"
              onClick={() => setSymbolic((p) => !p)}
              className={`min-h-[40px] px-2.5 rounded-lg text-xs font-medium border cursor-pointer ${
                symbolic
                  ? 'bg-amber-600 text-white border-amber-600 dark:bg-amber-500'
                  : 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
              }`}
            >
              (a + b)ⁿ
            </button>
          </div>
        </div>
      </div>

      {/* Invalid input hint */}
      {!symbolic && (!parsedA || !parsedB) && (
        <div className="rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-700 dark:text-rose-300">
          {lang === 'vi'
            ? 'Không đọc được hạng tử. Hãy nhập dạng số hữu tỉ nhân với x, y hoặc hằng số (ví dụ: 3, −2x, 1/2y).'
            : 'Invalid term format. Enter a rational coefficient times x, y, or a constant (e.g., 3, −2x, 1/2y).'}
        </div>
      )}

      {/* Pascal row display when method = pascal */}
      {method === 'pascal' && (symbolic || result) && (
        <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-xs sm:text-sm overflow-x-auto">
          <span className="font-semibold text-amber-900 dark:text-amber-200">
            {lang === 'vi' ? `Hàng ${n} của tam giác Pascal: ` : `Row ${n} of Pascal’s triangle: `}
          </span>
          <span className="tabular-nums font-semibold text-slate-800 dark:text-slate-100">
            {(symbolic ? symResult.pascalRow : result!.pascalRow).map((v) => v.toString()).join(', ')}
          </span>
        </div>
      )}

      {/* Symbolic expansion */}
      {symbolic && (
        <div className="rounded-lg border border-sky-200 dark:border-sky-800 bg-white dark:bg-slate-800 p-3 space-y-2">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
            {lang === 'vi' ? `Khai triển tổng quát (a + b)^${n}` : `General expansion (a + b)^${n}`}
          </div>
          <MathFormula tex={`(a + b)^{${n}} = ${symResult.fullTex}`} display />
        </div>
      )}

      {/* Numeric term-by-term table + polynomial result */}
      {!symbolic && result && parsedA && parsedB && (
        <>
          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
            <table className="w-full text-xs sm:text-sm border-collapse">
              <thead className="bg-slate-100 dark:bg-slate-900">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold border-b border-slate-200 dark:border-slate-700 whitespace-nowrap">
                    k
                  </th>
                  <th className="px-3 py-2 text-left font-semibold border-b border-slate-200 dark:border-slate-700">
                    {lang === 'vi' ? 'Biểu thức số hạng' : 'Term formula'}
                  </th>
                  <th className="px-3 py-2 text-left font-semibold border-b border-slate-200 dark:border-slate-700">
                    {lang === 'vi' ? 'Giá trị' : 'Value'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.steps.map((s) => (
                  <tr
                    key={s.k}
                    className="border-b last:border-b-0 border-slate-200/70 dark:border-slate-700/70"
                  >
                    <td className="px-3 py-2 tabular-nums text-slate-500 dark:text-slate-400">{s.k}</td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {method === 'pascal' ? (
                        <MathFormula
                          tex={`T_{${s.k + 1}} = ${s.comb.toString()}${
                            n - s.k > 0
                              ? ` \\cdot ${formatTermBaseTex(parsedA, true)}${n - s.k > 1 ? `^{${n - s.k}}` : ''}`
                              : ''
                          }${
                            s.k > 0
                              ? ` \\cdot ${formatTermBaseTex(parsedB, true)}${s.k > 1 ? `^{${s.k}}` : ''}`
                              : ''
                          }`}
                        />
                      ) : (
                        <MathFormula tex={s.formulaTex} />
                      )}
                    </td>
                    <td className="px-3 py-2 font-semibold text-sky-900 dark:text-sky-200 whitespace-nowrap">
                      <MathFormula tex={s.valueTex} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 p-3 space-y-1">
            <div className="text-xs font-semibold text-sky-800 dark:text-sky-300">
              {lang === 'vi' ? 'Đa thức đã rút gọn:' : 'Simplified polynomial:'}
            </div>
            <MathFormula
              tex={`(${formatTermBaseTex(parsedA)} ${
                parsedB.coeff.num < 0n ? '-' : '+'
              } ${formatTermBaseTex({
                ...parsedB,
                coeff: { num: parsedB.coeff.num < 0n ? -parsedB.coeff.num : parsedB.coeff.num, den: parsedB.coeff.den },
              })})^{${n}} = ${result.polynomialTex}`}
              display
            />
          </div>
        </>
      )}
    </div>
  );
};
