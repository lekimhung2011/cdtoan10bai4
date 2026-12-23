import React, { useState } from 'react';
import { X, Copy, Check, Printer, Volume2 } from 'lucide-react';
import { FORMULA_SHEET, UI_STRINGS } from '../data/lessonData';
import { MathFormula, RichText } from './RichText';
import { speakText } from '../lib/speech';
import { latexToSpeech } from '../lib/latexToSpeech';

interface FormulaDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: 'vi' | 'en';
}

export const FormulaDrawer: React.FC<FormulaDrawerProps> = ({ open, onClose, lang }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!open) return null;

  const handleCopy = async (key: string, tex: string) => {
    try {
      await navigator.clipboard.writeText(tex);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] no-print"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        id="formula-print-area"
        className="relative z-10 w-full max-w-xl bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col"
        aria-label={UI_STRINGS.formulaSheet[lang]}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.formulaSheet[lang]}
          </h2>
          <div className="flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'In / PDF' : 'Print / PDF'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {FORMULA_SHEET.map((grp, gIdx) => (
            <section
              key={gIdx}
              className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden"
            >
              <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 font-bold text-sm text-slate-900 dark:text-slate-100">
                {grp.group[lang]}
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {grp.rows.map((row, rIdx) => {
                  const key = `${gIdx}-${rIdx}`;
                  const tex = row.tex[lang];
                  const isLong = tex.length > 36 || tex.includes('\\begin');
                  return (
                    <div key={key} className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                          <RichText text={row.name[lang]} inline />
                        </div>
                        <div className="flex items-center gap-1.5 no-print shrink-0">
                          {lang === 'en' && (
                            <button
                              type="button"
                              onClick={() => speakText(latexToSpeech(row.name.en), 0.95)}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                              aria-label={`Read name: ${row.name.en}`}
                              title="Read name"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopy(key, tex)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            {copiedKey === key ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            {copiedKey === key
                              ? lang === 'vi'
                                ? 'Đã chép'
                                : 'Copied'
                              : 'LaTeX'}
                          </button>
                        </div>
                      </div>
                      <div className="overflow-x-auto py-1 text-slate-900 dark:text-slate-100">
                        <MathFormula tex={tex} display={isLong} />
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        <RichText text={row.note[lang]} inline />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </aside>
    </div>
  );
};
