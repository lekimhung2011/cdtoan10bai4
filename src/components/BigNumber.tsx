import React, { useState } from 'react';
import { formatBigIntShort, formatBigIntPlainGrouped } from '../lib/mathExact';

interface BigNumberProps {
  value: bigint;
  lang: 'vi' | 'en';
  grouped?: boolean;
  maxDigits?: number;
  className?: string;
}

export const BigNumber: React.FC<BigNumberProps> = ({
  value,
  lang,
  grouped = true,
  maxDigits = 30,
  className = '',
}) => {
  const [expanded, setExpanded] = useState(false);
  const fmt = formatBigIntShort(value, maxDigits);

  if (!fmt.isTruncated) {
    return (
      <span className={`tabular-nums font-semibold ${className}`}>
        {grouped ? formatBigIntPlainGrouped(value, lang) : fmt.full}
      </span>
    );
  }

  return (
    <span className={`inline-flex flex-wrap items-center gap-1.5 ${className}`}>
      <span className="tabular-nums font-semibold break-all">
        {expanded ? fmt.full : fmt.short}
      </span>
      <span className="text-xs text-slate-500 dark:text-slate-400">
        ({fmt.digits} {lang === 'vi' ? 'chữ số' : 'digits'})
      </span>
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="text-xs font-medium text-sky-700 dark:text-sky-400 underline underline-offset-2 hover:text-sky-800 dark:hover:text-sky-300 cursor-pointer"
      >
        {expanded
          ? lang === 'vi'
            ? 'Thu gọn'
            : 'Collapse'
          : lang === 'vi'
            ? 'Xem đầy đủ'
            : 'Show full'}
      </button>
    </span>
  );
};
