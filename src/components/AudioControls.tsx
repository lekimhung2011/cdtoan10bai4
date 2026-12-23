import React from 'react';
import { Volume2, Square } from 'lucide-react';
import { isSpeechSynthesisSupported } from '../lib/speech';

interface AudioBarProps {
  lang: 'vi' | 'en';
  rate: number;
  onRateChange: (rate: number) => void;
  isPlaying: boolean;
  onStop: () => void;
  activeLabel?: string;
  progress?: { current: number; total: number } | null;
  buttons: {
    label: string;
    onPlay: () => void;
    active?: boolean;
  }[];
  compact?: boolean;
}

export const AudioBar: React.FC<AudioBarProps> = ({
  lang,
  rate,
  onRateChange,
  isPlaying,
  onStop,
  progress,
  buttons,
  compact = false,
}) => {
  if (lang !== 'en' || !isSpeechSynthesisSupported()) return null;

  return (
    <div className={`flex flex-wrap items-center gap-2 ${compact ? '' : 'mt-2'}`}>
      {buttons.map((btn, idx) => (
        <button
          key={idx}
          type="button"
          onClick={btn.active ? onStop : btn.onPlay}
          className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
            btn.active
              ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-600 dark:border-sky-600'
              : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700'
          }`}
          aria-label={btn.label}
        >
          {btn.active ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          <span>{btn.active ? 'Stop' : btn.label}</span>
        </button>
      ))}

      {isPlaying && (
        <button
          type="button"
          onClick={onStop}
          className="inline-flex items-center gap-1 min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800 cursor-pointer whitespace-nowrap shrink-0"
          aria-label="Stop audio"
        >
          <Square className="w-3 h-3" />
          <span>Stop</span>
        </button>
      )}

      <div className="inline-flex items-center gap-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
        {[0.8, 1, 1.2].map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => onRateChange(r)}
            className={`px-2 py-1 rounded text-[11px] font-semibold tabular-nums transition-colors cursor-pointer ${
              rate === r
                ? 'bg-sky-700 text-white dark:bg-sky-600'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
            aria-label={`Speed ${r}x`}
          >
            {r}×
          </button>
        ))}
      </div>

      {progress && progress.total > 1 && (
        <div className="flex items-center gap-2 min-w-[100px]">
          <div className="h-1.5 flex-1 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className="h-full bg-sky-600 dark:bg-sky-400 transition-all duration-200"
              style={{ width: `${Math.round(((progress.current + 1) / progress.total) * 100)}%` }}
            />
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
            {progress.current + 1}/{progress.total}
          </span>
        </div>
      )}
    </div>
  );
};
