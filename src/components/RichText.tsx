import React, { useMemo } from 'react';
import katex from 'katex';

export function normalizeTex(tex: string): string {
  // Automatically convert \lim_{...} to \lim\limits_{...} so limits render underneath even inline
  return tex.replace(/\\lim(?!\\limits)\s*_/g, '\\lim\\limits_');
}

interface MathProps {
  tex: string;
  display?: boolean;
  className?: string;
}

export const MathFormula: React.FC<MathProps> = ({ tex, display = false, className = '' }) => {
  const rendered = useMemo(() => {
    const clean = normalizeTex(tex);
    try {
      const html = katex.renderToString(clean, {
        displayMode: display,
        throwOnError: true,
        strict: false,
        trust: false,
      });
      return { ok: true as const, html };
    } catch {
      return { ok: false as const, raw: tex };
    }
  }, [tex, display]);

  if (!rendered.ok) {
    return (
      <span
        className={`text-rose-600 dark:text-rose-400 font-mono text-sm ${
          display ? 'block my-2' : 'inline'
        } ${className}`}
      >
        {rendered.raw}
      </span>
    );
  }

  if (display) {
    return (
      <div
        className={`math-block-scroll my-1 ${className}`}
        dangerouslySetInnerHTML={{ __html: rendered.html }}
      />
    );
  }

  // Inline math MUST use a plain inline <span> — never inline-block, overflow-x, overflow:hidden, or align-middle
  return (
    <span
      className={`math-inline ${className}`}
      dangerouslySetInnerHTML={{ __html: rendered.html }}
    />
  );
};

interface TextSegment {
  type: 'text' | 'inline-math' | 'display-math';
  value: string;
}

function parseMathSegments(input: string): TextSegment[] {
  const segments: TextSegment[] = [];
  let i = 0;
  let buf = '';

  const flushText = () => {
    if (buf) {
      segments.push({ type: 'text', value: buf });
      buf = '';
    }
  };

  while (i < input.length) {
    // Escaped dollar \$
    if (input[i] === '\\' && input[i + 1] === '$') {
      buf += '$';
      i += 2;
      continue;
    }

    // Display math $$...$$
    if (input[i] === '$' && input[i + 1] === '$') {
      const closeIdx = input.indexOf('$$', i + 2);
      if (closeIdx !== -1) {
        flushText();
        segments.push({ type: 'display-math', value: input.slice(i + 2, closeIdx).trim() });
        i = closeIdx + 2;
        continue;
      }
    }

    // Inline math $...$
    if (input[i] === '$') {
      let closeIdx = -1;
      for (let j = i + 1; j < input.length; j++) {
        if (input[j] === '\\' && input[j + 1] === '$') {
          j++;
          continue;
        }
        if (input[j] === '$') {
          closeIdx = j;
          break;
        }
      }
      if (closeIdx !== -1) {
        flushText();
        segments.push({ type: 'inline-math', value: input.slice(i + 1, closeIdx) });
        i = closeIdx + 1;
        continue;
      }
    }

    buf += input[i];
    i++;
  }

  flushText();
  return segments;
}

function renderInlineRich(line: string, keyPrefix: string): React.ReactNode[] {
  const segs = parseMathSegments(line);
  return segs.map((seg, idx) => {
    if (seg.type === 'display-math') {
      return <MathFormula key={`${keyPrefix}-${idx}`} tex={seg.value} display />;
    }
    if (seg.type === 'inline-math') {
      return <MathFormula key={`${keyPrefix}-${idx}`} tex={seg.value} display={false} />;
    }
    return <React.Fragment key={`${keyPrefix}-${idx}`}>{seg.value}</React.Fragment>;
  });
}

function isMarkdownDividerRow(line: string): boolean {
  return /^\|[\s:|-]+\|$/.test(line.trim());
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

interface RichTextProps {
  text: string;
  className?: string;
  highlightLineIndex?: number | null;
  numberedLines?: boolean;
  inline?: boolean;
}

export const RichText: React.FC<RichTextProps> = ({
  text,
  className = '',
  highlightLineIndex = null,
  numberedLines = false,
  inline = false,
}) => {
  if (inline) {
    return <span className={className}>{renderInlineRich(text, 'inl')}</span>;
  }

  const rawLines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let stepCounter = 0;

  while (i < rawLines.length) {
    const trimmed = rawLines[i].trim();
    if (!trimmed) {
      i++;
      continue;
    }

    // Table block: consecutive lines starting with "|"
    if (trimmed.startsWith('|')) {
      const tableLines: string[] = [];
      while (i < rawLines.length && rawLines[i].trim().startsWith('|')) {
        tableLines.push(rawLines[i].trim());
        i++;
      }
      const cleanRows = tableLines.filter((l) => !isMarkdownDividerRow(l)).map(parseTableRow);
      if (cleanRows.length > 0) {
        const header = cleanRows[0];
        const body = cleanRows.slice(1);
        blocks.push(
          <div key={`tbl-${i}`} className="my-2.5 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full text-sm border-collapse">
              <thead className="bg-slate-100/80 dark:bg-slate-800/80">
                <tr>
                  {header.map((cell, cIdx) => (
                    <th
                      key={cIdx}
                      className="px-3 py-2 text-left font-semibold text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700 whitespace-nowrap"
                    >
                      {renderInlineRich(cell, `th-${i}-${cIdx}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {body.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="border-b last:border-b-0 border-slate-200/70 dark:border-slate-700/70"
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="px-3 py-2 text-slate-700 dark:text-slate-200 tabular-nums align-top"
                      >
                        {renderInlineRich(cell, `td-${i}-${rIdx}-${cIdx}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      continue;
    }

    // Check if this line is a Pascal row entry like "Hàng 0: $1$" or "Row 0: $1$"
    const isPascalRowLine = /^(Hàng|Row)\s+\d+\s*:/i.test(trimmed);
    const currentStepIdx = stepCounter++;
    const isHighlighted = highlightLineIndex === currentStepIdx;

    if (isPascalRowLine) {
      blocks.push(
        <div
          key={`row-${i}`}
          className={`px-3 py-1 rounded text-sm font-mono tabular-nums flex items-center gap-2 ${
            isHighlighted
              ? 'bg-sky-100/80 dark:bg-sky-900/40'
              : 'bg-slate-100/70 dark:bg-slate-800/50'
          }`}
        >
          {renderInlineRich(trimmed, `pr-${i}`)}
        </div>
      );
    } else if (numberedLines) {
      blocks.push(
        <div
          key={`line-${i}`}
          className={`flex items-start gap-2.5 px-2 py-1.5 rounded-md transition-colors ${
            isHighlighted ? 'bg-sky-100/80 dark:bg-sky-900/40' : ''
          }`}
        >
          <span className="shrink-0 mt-0.5 text-xs font-semibold text-sky-700 dark:text-sky-400 tabular-nums w-5 text-right">
            {currentStepIdx + 1}.
          </span>
          <div className="min-w-0 flex-1 overflow-x-auto leading-[1.75]">
            {renderInlineRich(trimmed, `ln-${i}`)}
          </div>
        </div>
      );
    } else {
      blocks.push(
        <div
          key={`p-${i}`}
          className={`leading-[1.75] ${
            isHighlighted ? 'bg-sky-100/80 dark:bg-sky-900/40 rounded px-2 py-1' : ''
          }`}
        >
          {renderInlineRich(trimmed, `p-${i}`)}
        </div>
      );
    }
    i++;
  }

  return <div className={`rich-prose space-y-1.5 ${className}`}>{blocks}</div>;
};

export const MathText = MathFormula;
