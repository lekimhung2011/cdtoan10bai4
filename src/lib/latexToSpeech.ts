// Converts LaTeX formulas and mixed math text into natural English speech text

const ONES = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

const ORDINAL_DENOM: Record<number, { singular: string; plural: string }> = {
  2: { singular: 'half', plural: 'halves' },
  3: { singular: 'third', plural: 'thirds' },
  4: { singular: 'fourth', plural: 'fourths' },
  5: { singular: 'fifth', plural: 'fifths' },
  6: { singular: 'sixth', plural: 'sixths' },
  7: { singular: 'seventh', plural: 'sevenths' },
  8: { singular: 'eighth', plural: 'eighths' },
  9: { singular: 'ninth', plural: 'ninths' },
  10: { singular: 'tenth', plural: 'tenths' },
};

const ORDINAL_POWER: Record<string, string> = {
  '2': 'squared',
  '3': 'cubed',
  '4': 'to the fourth',
  '5': 'to the fifth',
};

function chunkToWords(n: number): string {
  if (n < 20) return ONES[n];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const o = n % 10;
    return o === 0 ? TENS[t] : `${TENS[t]}-${ONES[o]}`;
  }
  const h = Math.floor(n / 100);
  const rem = n % 100;
  return rem === 0 ? `${ONES[h]} hundred` : `${ONES[h]} hundred ${chunkToWords(rem)}`;
}

export function integerToWords(raw: string): string {
  const clean = raw.replace(/[\s,]/g, '').replace(/\{,\}/g, '');
  if (!/^\d+$/.test(clean)) return raw;
  if (clean.length > 6) {
    // Larger than 999,999: read in groups of three digits from right
    const groups: string[] = [];
    for (let i = clean.length; i > 0; i -= 3) {
      groups.unshift(clean.slice(Math.max(0, i - 3), i));
    }
    return groups.map((g) => chunkToWords(Number(g))).join(', ');
  }
  const n = Number(clean);
  if (n === 0) return 'zero';
  if (n < 1000) return chunkToWords(n);
  const thousands = Math.floor(n / 1000);
  const rem = n % 1000;
  return rem === 0
    ? `${chunkToWords(thousands)} thousand`
    : `${chunkToWords(thousands)} thousand ${chunkToWords(rem)}`;
}

function readDecimal(numStr: string): string {
  const [intPart, fracPart] = numStr.split('.');
  const digits = fracPart
    .split('')
    .map((d) => ONES[Number(d)] ?? d)
    .join(' ');
  return `${integerToWords(intPart)} point ${digits}`;
}

function readBalancedGroup(s: string, openIdx: number): { content: string; endIdx: number } | null {
  const openChar = s[openIdx];
  const closeChar = openChar === '{' ? '}' : openChar === '(' ? ')' : ']';
  let depth = 0;
  for (let i = openIdx; i < s.length; i++) {
    if (s[i] === openChar && s[i - 1] !== '\\') depth++;
    else if (s[i] === closeChar && s[i - 1] !== '\\') {
      depth--;
      if (depth === 0) {
        return { content: s.slice(openIdx + 1, i), endIdx: i };
      }
    }
  }
  return null;
}

function replaceCommandWithArg(
  input: string,
  commandRegex: RegExp,
  replacer: (arg: string) => string
): string {
  let out = '';
  let idx = 0;
  while (idx < input.length) {
    commandRegex.lastIndex = idx;
    const m = commandRegex.exec(input);
    if (!m) {
      out += input.slice(idx);
      break;
    }
    out += input.slice(idx, m.index);
    const braceIdx = m.index + m[0].length - 1;
    const grp = readBalancedGroup(input, braceIdx);
    if (!grp) {
      out += m[0];
      idx = m.index + m[0].length;
    } else {
      out += replacer(grp.content);
      idx = grp.endIdx + 1;
    }
  }
  return out;
}

function replaceFractions(input: string): string {
  let out = '';
  let idx = 0;
  const cmd = /\\d?frac\s*\{/g;
  while (idx < input.length) {
    cmd.lastIndex = idx;
    const m = cmd.exec(input);
    if (!m) {
      out += input.slice(idx);
      break;
    }
    out += input.slice(idx, m.index);
    const numGrp = readBalancedGroup(input, m.index + m[0].length - 1);
    if (!numGrp) {
      out += m[0];
      idx = m.index + m[0].length;
      continue;
    }
    let nextPos = numGrp.endIdx + 1;
    while (nextPos < input.length && input[nextPos] === ' ') nextPos++;
    if (input[nextPos] !== '{') {
      out += m[0];
      idx = m.index + m[0].length;
      continue;
    }
    const denGrp = readBalancedGroup(input, nextPos);
    if (!denGrp) {
      out += m[0];
      idx = m.index + m[0].length;
      continue;
    }
    const numRaw = numGrp.content.trim();
    const denRaw = denGrp.content.trim();
    if (/^\d+$/.test(numRaw) && /^\d+$/.test(denRaw)) {
      const numVal = Number(numRaw);
      const denVal = Number(denRaw);
      if (denVal >= 2 && denVal <= 10 && numVal <= 20) {
        const ord = ORDINAL_DENOM[denVal];
        out += ` ${integerToWords(numRaw)} ${numVal === 1 ? ord.singular : ord.plural} `;
        idx = denGrp.endIdx + 1;
        continue;
      }
    }
    out += ` ${convertTexFragment(numRaw)} over ${convertTexFragment(denRaw)} `;
    idx = denGrp.endIdx + 1;
  }
  return out;
}

function readSubOrSup(s: string, start: number): { value: string; nextIdx: number } | null {
  let i = start;
  while (i < s.length && s[i] === ' ') i++;
  if (i >= s.length) return null;
  if (s[i] === '{') {
    const grp = readBalancedGroup(s, i);
    if (!grp) return null;
    return { value: grp.content, nextIdx: grp.endIdx + 1 };
  }
  return { value: s[i], nextIdx: i + 1 };
}

function replaceCombinations(input: string): string {
  // Matches C_{...}^{...}, C_n^k, C_n^{n-k}, C^{...}_{...}
  let out = '';
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    const prev = i > 0 ? input[i - 1] : '';
    const isStandaloneC = ch === 'C' && !/[A-Za-z\\]/.test(prev);
    if (isStandaloneC && (input[i + 1] === '_' || input[i + 1] === '^')) {
      const firstType = input[i + 1];
      const first = readSubOrSup(input, i + 2);
      if (first && (input[first.nextIdx] === '_' || input[first.nextIdx] === '^')) {
        const secondType = input[first.nextIdx];
        if (secondType !== firstType) {
          const second = readSubOrSup(input, first.nextIdx + 1);
          if (second) {
            const nPart = firstType === '_' ? first.value : second.value;
            const kPart = firstType === '^' ? first.value : second.value;
            out += ` ${convertTexFragment(nPart)} choose ${convertTexFragment(kPart)} `;
            i = second.nextIdx;
            continue;
          }
        }
      }
    }
    out += ch;
    i++;
  }
  return out;
}

function convertTexFragment(raw: string): string {
  let s = raw.trim();
  if (!s) return '';

  // Remove spacing & formatting commands
  s = s.replace(/\\(,|;|!|:|quad|qquad|limits|left|right|displaystyle|textstyle)/g, ' ');
  s = s.replace(/\\text\{([^}]*)\}/g, ' $1 ');
  s = s.replace(/\\mathrm\{([^}]*)\}/g, ' $1 ');
  s = s.replace(/\\widehat\{([^}]*)\}/g, ' $1 ');
  s = s.replace(/\\triangle/g, '');

  // Decimal comma in Vietnamese LaTeX 4{,}9 -> 4.9, thousands 13\,440 or 13{,}440 -> 13440
  s = s.replace(/(\d)\{,\}(\d{3})(?!\d)/g, '$1$2');
  s = s.replace(/(\d)\{,\}(\d)/g, '$1.$2');
  s = s.replace(/(\d)\s+(\d{3})(?!\d)/g, '$1$2');

  // Check marks and special glyphs
  s = s.replace(/✓/g, ' correct ');
  s = s.replace(/✗/g, ' incorrect ');
  s = s.replace(/•/g, ', ');

  // Intervals with semicolon: [a; b], (a; b), [a; b), (a; b]
  s = s.replace(/(\[|\()([^\]()]+);([^\]()]+)(\]|\))/g, (_m, open, a, b, close) => {
    const aSpoken = convertTexFragment(a);
    const bSpoken = convertTexFragment(b);
    if (open === '[' && close === ']') {
      return ` the closed interval from ${aSpoken} to ${bSpoken} `;
    }
    if (open === '(' && close === ')') {
      if (b.includes('\\infty') || a.includes('\\infty')) {
        return ` the open interval from ${aSpoken} to ${bSpoken} `;
      }
      return ` the open interval from ${aSpoken} to ${bSpoken} `;
    }
    if (open === '[' && close === ')') {
      return b.includes('\\infty')
        ? ` the interval from ${aSpoken}, included, to ${bSpoken} `
        : ` the interval from ${aSpoken}, included, to ${bSpoken}, excluded `;
    }
    return a.includes('\\infty')
      ? ` the interval from ${aSpoken} to ${bSpoken}, included `
      : ` the interval from ${aSpoken}, excluded, to ${bSpoken}, included `;
  });

  // Sets \{ ... \}
  s = s.replace(/\\\{([^}]*)\\\}/g, (_m, inner) => {
    const items = inner.replace(/;/g, ' and ').replace(/,/g, ' ');
    return ` the set containing ${convertTexFragment(items)} `;
  });

  // Summation \sum_{k=0}^{n}
  s = s.replace(
    /\\sum\s*_\{([^}]+)\}\s*\^\{([^}]+)\}/g,
    (_m, low, high) => ` the sum from ${convertTexFragment(low)} to ${convertTexFragment(high)} of `
  );
  s = s.replace(
    /\\sum\s*_([^\s^]+)\s*\^([^\s]+)/g,
    (_m, low, high) => ` the sum from ${convertTexFragment(low)} to ${convertTexFragment(high)} of `
  );

  // Square roots & fractions
  s = replaceCommandWithArg(s, /\\sqrt\s*\{/g, (arg) => ` the square root of ${convertTexFragment(arg)} `);
  s = replaceFractions(s);

  // Combinations C_n^k -> "n choose k"
  s = replaceCombinations(s);

  // Percent
  s = s.replace(/\\%/g, ' percent ');

  // Common LaTeX symbols
  s = s.replace(/\\cdots|\\dots|\\ldots/g, ' dot dot dot ');
  s = s.replace(/\\mathbb\{R\}/g, ' the set of real numbers ');
  s = s.replace(/\\setminus/g, ' excluding ');
  s = s.replace(/\+\\infty/g, ' plus infinity ');
  s = s.replace(/-\\infty/g, ' minus infinity ');
  s = s.replace(/\\infty/g, ' infinity ');
  s = s.replace(/\\notin/g, ' does not belong to ');
  s = s.replace(/\\in/g, ' belongs to ');
  s = s.replace(/\\forall/g, ' for all ');
  s = s.replace(/\\exists/g, ' there exists ');
  s = s.replace(/\\Rightarrow/g, ' implies ');
  s = s.replace(/\\iff|\\Leftrightarrow/g, ' if and only if ');
  s = s.replace(/\\to|\\rightarrow/g, ' goes to ');
  s = s.replace(/\\ne|\\neq/g, ' is not equal to ');
  s = s.replace(/\\le|\\leq/g, ' is less than or equal to ');
  s = s.replace(/\\ge|\\geq/g, ' is greater than or equal to ');
  s = s.replace(/\\pm/g, ' plus or minus ');
  s = s.replace(/\\cdot|\\times/g, ' times ');
  s = s.replace(/\\approx/g, ' is approximately ');
  s = s.replace(/\\lim/g, ' limit ');

  // Function notation: f(x), g(x), S(x), T(x), P(x), P(1)
  s = s.replace(/\b([fgShTP])\(([^()]+)\)/g, (_m, fn, arg) => ` ${fn} of ${convertTexFragment(arg)} `);

  // Parenthesized expression with exponent: (a + b)^n
  s = s.replace(/\(([^()]+)\)\s*\^\s*\{([^}]+)\}/g, (_m, inner, exp) => {
    const expWords = ORDINAL_POWER[exp.trim()] ?? `to the power ${convertTexFragment(exp)}`;
    return ` ${convertTexFragment(inner)}, ${expWords} `;
  });
  s = s.replace(/\(([^()]+)\)\s*\^\s*([A-Za-z0-9]+)/g, (_m, inner, exp) => {
    const expWords = ORDINAL_POWER[exp.trim()] ?? `to the power ${convertTexFragment(exp)}`;
    return ` ${convertTexFragment(inner)}, ${expWords} `;
  });

  // Superscripts x^{n-k}, 2^{2021}, x^2, x^3, x^4
  s = s.replace(/\^\s*\{([^}]+)\}/g, (_m, exp) => {
    const trimmed = exp.trim();
    if (ORDINAL_POWER[trimmed]) return ` ${ORDINAL_POWER[trimmed]} `;
    return ` to the power ${convertTexFragment(trimmed)} `;
  });
  s = s.replace(/\^\s*([A-Za-z0-9])/g, (_m, exp) => {
    if (ORDINAL_POWER[exp]) return ` ${ORDINAL_POWER[exp]} `;
    return ` to the power ${convertTexFragment(exp)} `;
  });

  // Subscripts T_{k+1}, x_1, a_{100}
  s = s.replace(/_\s*\{([^}]+)\}/g, (_m, sub) => ` sub ${convertTexFragment(sub)} `);
  s = s.replace(/_\s*([A-Za-z0-9])/g, (_m, sub) => ` sub ${convertTexFragment(sub)} `);

  // Factorial: n!, (n - k)!, 5!
  s = s.replace(/(\([^()]+\)|[A-Za-z0-9]+)!/g, (_m, base) => ` ${convertTexFragment(base)} factorial `);

  // Keep implied multiplication readable between "choose ..." and a variable term like a^n or b^k
  s = s.replace(/(choose\s+[^+\-=<>,]+?)\s+([abxy]\b(?:\s+(?:to|squared|cubed))?)/g, '$1 times $2');

  // Keep implied multiplication between consecutive factorials in denominators (e.g. k!(n-k)!)
  s = s.replace(/factorial\s+(?!(?:over|times|plus|minus|equals|is|to|and|of|by|in)\b)(?=[A-Za-z0-9(])/g, 'factorial times ');

  // Separate adjacent digits and letters so integers convert properly (e.g. 810x -> 810 x, 2n -> 2 n)
  s = s.replace(/(\d)([A-Za-z])/g, '$1 $2');

  // Protect hyphens inside English compound numbers (twenty-one, forty-three, ...)
  const compoundNum = /\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)-(one|two|three|four|five|six|seven|eight|nine)\b/g;
  s = s.replace(compoundNum, '$1__HYPH__$2');

  // Relational & arithmetic operators
  s = s.replace(/=/g, ' equals ');
  s = s.replace(/</g, ' is less than ');
  s = s.replace(/>/g, ' is greater than ');
  s = s.replace(/\+/g, ' plus ');
  // Leading or post-paren minus => "negative", otherwise "minus"
  s = s.replace(/(^|[(,=]\s*|equals\s+|plus\s+|times\s+|from\s+|of\s+)[-\u2212]/g, '$1 negative ');
  s = s.replace(/[-\u2212]/g, ' minus ');

  // Restore compound number hyphens
  s = s.replace(/__HYPH__/g, '-');

  // Remove remaining parentheses cleanly
  s = s.replace(/[()]/g, ' ');

  // Strip any unknown backslash commands silently (never say "backslash")
  s = s.replace(/\\[a-zA-Z]+/g, ' ');
  s = s.replace(/[{}]/g, ' ');

  // Decimals and integers
  s = s.replace(/\b\d+\.\d+\b/g, (m) => ` ${readDecimal(m)} `);
  s = s.replace(/\b\d+\b/g, (m) => ` ${integerToWords(m)} `);

  // Clean up whitespace & punctuation
  return s
    .replace(/\s+,/g, ',')
    .replace(/,\s*,+/g, ',')
    .replace(/\s+/g, ' ')
    .trim();
}

export function latexToSpeech(tex: string): string {
  // Handle mixed text containing $...$ or $$...$$ as well as bare LaTeX
  if (!tex.includes('$')) {
    return convertTexFragment(tex);
  }
  const parts = tex.split(/(\$\$[\s\S]*?\$\$|\$[^$]*\$)/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) {
        const inner = part.startsWith('$$') ? part.slice(2, -2) : part.slice(1, -1);
        return ` ${convertTexFragment(inner)} `;
      }
      return part
        .replace(/✓/g, ' correct ')
        .replace(/✗/g, ' incorrect ')
        .replace(/•/g, '. ')
        .replace(/\{,\}/g, ',')
        .replace(/[\u2212\u2013]/g, ' minus ');
    })
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Convert markdown table lines ("| col | col |") into natural spoken rows
export function textLinesToSpeechSegments(rawText: string): string[] {
  const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean);
  const segments: string[] = [];
  let i = 0;

  while (i < lines.length) {
    if (lines[i].startsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      const parseRow = (l: string) =>
        l
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const rows = tableLines.filter((l) => !/^\|[\s:|-]+\|$/.test(l)).map(parseRow);
      if (rows.length >= 2) {
        const headers = rows[0].map((h) => latexToSpeech(h));
        for (let r = 1; r < rows.length; r++) {
          const rowDesc = rows[r]
            .map((cell, cIdx) => `${headers[cIdx] || `Column ${cIdx + 1}`}: ${latexToSpeech(cell)}`)
            .join(', ');
          segments.push(rowDesc);
        }
      } else {
        rows.forEach((r) => segments.push(r.map((c) => latexToSpeech(c)).join(', ')));
      }
    } else {
      const spoken = latexToSpeech(lines[i]);
      if (spoken) segments.push(spoken);
      i++;
    }
  }
  return segments;
}

// 12 built-in verification test cases (logged only in development console when explicitly invoked)
export function runLatexToSpeechTests(): { input: string; output: string }[] {
  const cases = [
    String.raw`C_n^k = C_n^{n-k}`,
    String.raw`C_{n-1}^{k-1} + C_{n-1}^k = C_n^k`,
    String.raw`C_{10}^4`,
    String.raw`C_{2021}^{2021}`,
    String.raw`(a + b)^n = C_n^0a^n + C_n^1a^{n-1}b + \cdots + C_n^nb^n`,
    String.raw`T_{k+1} = C_n^ka^{n-k}b^k`,
    String.raw`\dfrac{n!}{k!\,(n - k)!}`,
    String.raw`(3 - 2x)^5 = 243 - 810x + 1080x^2`,
    String.raw`2^n = C_n^0 + C_n^1 + \cdots + C_n^n`,
    String.raw`2^{2n-1}`,
    String.raw`\sum_{k=0}^{n} C_n^k 2^k = 3^n`,
    String.raw`x^4`,
  ];
  const results = cases.map((input) => ({ input, output: latexToSpeech(input) }));
  if (typeof console !== 'undefined') {
    console.debug('[latexToSpeech self-test]', results);
  }
  return results;
}
