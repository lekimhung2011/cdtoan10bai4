// Exact BigInt and Rational arithmetic engine (no floats, no eval / new Function)

export interface Rational {
  num: bigint;
  den: bigint; // always > 0
}

export type VarName = '' | 'x' | 'y';

export interface ParsedTerm {
  coeff: Rational;
  varName: VarName;
  raw: string;
}

export interface BigFormat {
  short: string;
  full: string;
  digits: number;
  isTruncated: boolean;
}

export function bigAbs(a: bigint): bigint {
  return a < 0n ? -a : a;
}

export function bigGcd(a: bigint, b: bigint): bigint {
  let x = bigAbs(a);
  let y = bigAbs(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

export function makeRational(num: bigint, den: bigint = 1n): Rational {
  if (den === 0n) {
    throw new Error('Division by zero in Rational');
  }
  if (num === 0n) {
    return { num: 0n, den: 1n };
  }
  const sign = den < 0n ? -1n : 1n;
  const n = num * sign;
  const d = den * sign;
  const g = bigGcd(n, d);
  return { num: n / g, den: d / g };
}

export const RAT_ZERO: Rational = { num: 0n, den: 1n };
export const RAT_ONE: Rational = { num: 1n, den: 1n };
export const RAT_NEG_ONE: Rational = { num: -1n, den: 1n };

export function ratAdd(a: Rational, b: Rational): Rational {
  return makeRational(a.num * b.den + b.num * a.den, a.den * b.den);
}

export function ratSub(a: Rational, b: Rational): Rational {
  return makeRational(a.num * b.den - b.num * a.den, a.den * b.den);
}

export function ratMul(a: Rational, b: Rational): Rational {
  return makeRational(a.num * b.num, a.den * b.den);
}

export function ratDiv(a: Rational, b: Rational): Rational {
  if (b.num === 0n) throw new Error('Division by zero');
  return makeRational(a.num * b.den, a.den * b.num);
}

export function ratPow(base: Rational, exp: number): Rational {
  if (exp < 0 || !Number.isInteger(exp)) {
    throw new Error('Exponent must be a non-negative integer');
  }
  if (exp === 0) return RAT_ONE;
  let result = RAT_ONE;
  let cur = base;
  let e = exp;
  while (e > 0) {
    if (e & 1) result = ratMul(result, cur);
    e >>= 1;
    if (e > 0) cur = ratMul(cur, cur);
  }
  return result;
}

export function ratIsZero(a: Rational): boolean {
  return a.num === 0n;
}

export function ratIsNeg(a: Rational): boolean {
  return a.num < 0n;
}

export function ratIsOne(a: Rational): boolean {
  return a.num === 1n && a.den === 1n;
}

export function ratIsNegOne(a: Rational): boolean {
  return a.num === -1n && a.den === 1n;
}

export function ratAbs(a: Rational): Rational {
  return { num: bigAbs(a.num), den: a.den };
}

export function ratCmp(a: Rational, b: Rational): number {
  const lhs = a.num * b.den;
  const rhs = b.num * a.den;
  return lhs < rhs ? -1 : lhs > rhs ? 1 : 0;
}

export function ratEqual(a: Rational, b: Rational): boolean {
  return a.num === b.num && a.den === b.den;
}

export function bigPow(base: bigint, exp: number): bigint {
  if (exp < 0) throw new Error('Negative exponent');
  let result = 1n;
  let cur = base;
  let e = exp;
  while (e > 0) {
    if (e & 1) result *= cur;
    e >>= 1;
    if (e > 0) cur *= cur;
  }
  return result;
}

export function factorial(n: number): bigint {
  if (n < 0 || !Number.isInteger(n)) throw new Error('Invalid factorial input');
  let res = 1n;
  for (let i = 2; i <= n; i++) {
    res *= BigInt(i);
  }
  return res;
}

export function binom(n: number, k: number): bigint {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0 || k > n) {
    return 0n;
  }
  const m = Math.min(k, n - k);
  let res = 1n;
  for (let i = 1; i <= m; i++) {
    res = (res * BigInt(n - m + i)) / BigInt(i);
  }
  return res;
}

// Build Pascal's triangle strictly by summing adjacent entries from the row above (NOT calling binom)
export function buildPascalTriangle(maxRow: number): bigint[][] {
  const rows: bigint[][] = [];
  for (let n = 0; n <= maxRow; n++) {
    const row: bigint[] = [];
    for (let k = 0; k <= n; k++) {
      if (k === 0 || k === n) {
        row.push(1n);
      } else {
        row.push(rows[n - 1][k - 1] + rows[n - 1][k]);
      }
    }
    rows.push(row);
  }
  return rows;
}

export function formatBigIntShort(val: bigint, maxDigits = 30): BigFormat {
  const isNeg = val < 0n;
  const absStr = bigAbs(val).toString();
  const digits = absStr.length;
  const full = (isNeg ? '−' : '') + absStr;
  if (digits <= maxDigits) {
    return { short: full, full, digits, isTruncated: false };
  }
  const prefix = absStr.slice(0, 6);
  const suffix = absStr.slice(-6);
  return {
    short: `${isNeg ? '−' : ''}${prefix}…${suffix}`,
    full,
    digits,
    isTruncated: true,
  };
}

export function formatBigIntGrouped(val: bigint, lang: 'vi' | 'en' = 'vi'): string {
  const isNeg = val < 0n;
  const absStr = bigAbs(val).toString();
  if (absStr.length <= 4) {
    return (isNeg ? '-' : '') + absStr;
  }
  const sep = lang === 'vi' ? '\\,' : '{,}';
  const grouped = absStr.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  return (isNeg ? '-' : '') + grouped;
}

export function formatBigIntPlainGrouped(val: bigint, lang: 'vi' | 'en' = 'vi'): string {
  const isNeg = val < 0n;
  const absStr = bigAbs(val).toString();
  const sep = lang === 'vi' ? ' ' : ',';
  const grouped = absStr.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  return (isNeg ? '−' : '') + grouped;
}

export function formatRationalTex(q: Rational, wrapNeg = false): string {
  if (q.num === 0n) return '0';
  const neg = q.num < 0n;
  const absNum = bigAbs(q.num);
  let core: string;
  if (q.den === 1n) {
    core = absNum.toString();
  } else {
    core = `\\dfrac{${absNum.toString()}}{${q.den.toString()}}`;
  }
  const signed = neg ? `-${core}` : core;
  return neg && wrapNeg ? `(${signed})` : signed;
}

export function formatRationalPlain(q: Rational): string {
  if (q.num === 0n) return '0';
  const neg = q.num < 0n;
  const absNum = bigAbs(q.num);
  const core = q.den === 1n ? absNum.toString() : `${absNum.toString()}/${q.den.toString()}`;
  return neg ? `−${core}` : core;
}

export function formatRationalShort(q: Rational, maxDigits = 30): {
  shortTex: string;
  fullTex: string;
  isTruncated: boolean;
  digits: number;
} {
  const neg = q.num < 0n;
  const nFmt = formatBigIntShort(bigAbs(q.num), maxDigits);
  const dFmt = formatBigIntShort(q.den, maxDigits);
  const isTruncated = nFmt.isTruncated || dFmt.isTruncated;
  const digits = Math.max(nFmt.digits, dFmt.digits);
  const fullTex = formatRationalTex(q, false);
  if (!isTruncated) {
    return { shortTex: fullTex, fullTex, isTruncated: false, digits };
  }
  const core =
    q.den === 1n ? nFmt.short : `\\dfrac{${nFmt.short}}{${dFmt.short}}`;
  return {
    shortTex: neg ? `-${core}` : core,
    fullTex,
    isTruncated: true,
    digits,
  };
}

export function parseRational(input: string): Rational | null {
  let s = input
    .trim()
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/\s+/g, '')
    .replace(/,/g, '.');
  if (!s) return null;
  if (s.startsWith('+')) s = s.slice(1);

  if (s.includes('/')) {
    const parts = s.split('/');
    if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
    const num = parseSingleDecimalOrInt(parts[0]);
    const den = parseSingleDecimalOrInt(parts[1]);
    if (!num || !den || den.num === 0n) return null;
    return ratDiv(num, den);
  }
  return parseSingleDecimalOrInt(s);
}

function parseSingleDecimalOrInt(s: string): Rational | null {
  if (!/^-?(\d+(\.\d+)?|\.\d+)$/.test(s)) return null;
  const neg = s.startsWith('-');
  const body = neg ? s.slice(1) : s;
  if (!body.includes('.')) {
    return makeRational((neg ? -1n : 1n) * BigInt(body), 1n);
  }
  const [intPart, fracPart] = body.split('.');
  const scale = bigPow(10n, fracPart.length);
  const combined = BigInt((intPart || '0') + fracPart);
  return makeRational((neg ? -1n : 1n) * combined, scale);
}

export function parseBinomialTerm(input: string): ParsedTerm | null {
  let s = input
    .trim()
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/[·*×]/g, '')
    .replace(/\s+/g, '')
    .replace(/,/g, '.');
  if (s.startsWith('(') && s.endsWith(')')) {
    s = s.slice(1, -1);
  }
  if (!s) return null;

  let varName: VarName = '';
  let coeffStr = s;

  const lower = s.toLowerCase();
  if (lower.endsWith('x')) {
    varName = 'x';
    coeffStr = s.slice(0, -1);
  } else if (lower.endsWith('y')) {
    varName = 'y';
    coeffStr = s.slice(0, -1);
  }

  let coeff: Rational | null;
  if (coeffStr === '' || coeffStr === '+') {
    coeff = varName ? RAT_ONE : null;
  } else if (coeffStr === '-') {
    coeff = varName ? RAT_NEG_ONE : null;
  } else {
    coeff = parseRational(coeffStr);
  }

  if (!coeff) return null;
  return { coeff, varName, raw: input.trim() };
}

export function formatTermBaseTex(term: ParsedTerm, wrapIfNegOrCompound = false): string {
  if (ratIsZero(term.coeff)) return '0';
  if (!term.varName) {
    return formatRationalTex(term.coeff, wrapIfNegOrCompound);
  }
  const isNeg = ratIsNeg(term.coeff);
  let body: string;
  if (ratIsOne(term.coeff)) {
    body = term.varName;
  } else if (ratIsNegOne(term.coeff)) {
    body = `-${term.varName}`;
  } else {
    body = `${formatRationalTex(term.coeff, false)}${term.varName}`;
  }
  if (wrapIfNegOrCompound && (isNeg || term.coeff.den !== 1n || !ratIsOne(term.coeff))) {
    return `(${body})`;
  }
  return body;
}

export function formatVarPowTex(varName: VarName, exp: number): string {
  if (!varName || exp === 0) return '';
  if (exp === 1) return varName;
  return `${varName}^{${exp}}`;
}

export interface ExpansionStep {
  k: number; // 0..n
  comb: bigint; // C_n^k
  coeff: Rational; // combined numeric coefficient
  xExp: number;
  yExp: number;
  formulaTex: string; // T_{k+1} = C_n^k * A^{n-k} * B^k
  valueTex: string; // simplified term
}

export interface ExpansionResult {
  steps: ExpansionStep[];
  polynomialTex: string;
  polynomialLatexRaw: string;
  pascalRow: bigint[];
  ascending: boolean;
}

function combineMonomial(
  varA: VarName,
  expA: number,
  varB: VarName,
  expB: number
): { xExp: number; yExp: number; monoTex: string } {
  let xExp = 0;
  let yExp = 0;
  if (varA === 'x') xExp += expA;
  if (varA === 'y') yExp += expA;
  if (varB === 'x') xExp += expB;
  if (varB === 'y') yExp += expB;
  const monoTex = `${formatVarPowTex('x', xExp)}${formatVarPowTex('y', yExp)}`;
  return { xExp, yExp, monoTex };
}

function formatSinglePolyTerm(
  coeff: Rational,
  monoTex: string,
  isFirst: boolean,
  maxDigits = 30
): string {
  if (ratIsZero(coeff)) return '';
  const neg = ratIsNeg(coeff);
  const absCoeff = ratAbs(coeff);
  const absFmt = formatRationalShort(absCoeff, maxDigits).shortTex;

  let magTex: string;
  if (!monoTex) {
    magTex = absFmt;
  } else if (ratIsOne(absCoeff)) {
    magTex = monoTex;
  } else {
    magTex = `${absFmt}${monoTex}`;
  }

  if (isFirst) {
    return neg ? `-${magTex}` : magTex;
  }
  return neg ? ` - ${magTex}` : ` + ${magTex}`;
}

export function expandBinomial(
  termA: ParsedTerm,
  termB: ParsedTerm,
  n: number,
  maxDigits = 30
): ExpansionResult {
  const row = buildPascalTriangle(n)[n];
  const steps: ExpansionStep[] = [];

  for (let k = 0; k <= n; k++) {
    const expA = n - k;
    const expB = k;
    const c = row[k];
    const coeff = ratMul(
      makeRational(c, 1n),
      ratMul(ratPow(termA.coeff, expA), ratPow(termB.coeff, expB))
    );
    const { xExp, yExp, monoTex } = combineMonomial(termA.varName, expA, termB.varName, expB);

    const parts: string[] = [`C_{${n}}^{${k}}`];
    if (expA > 0) {
      const aTex = formatTermBaseTex(termA, true);
      parts.push(expA === 1 ? aTex : `${aTex}^{${expA}}`);
    }
    if (expB > 0) {
      const bTex = formatTermBaseTex(termB, true);
      parts.push(expB === 1 ? bTex : `${bTex}^{${expB}}`);
    }
    const formulaTex = `T_{${k + 1}} = ${parts.join(' \\cdot ')}`;

    const valueTex = ratIsZero(coeff) ? '0' : formatSinglePolyTerm(coeff, monoTex, true, maxDigits);

    steps.push({ k, comb: c, coeff, xExp, yExp, formulaTex, valueTex });
  }

  // Merge like monomials (in case both terms have the same variable, e.g., x and 2x)
  const merged = new Map<string, { xExp: number; yExp: number; coeff: Rational }>();
  for (const s of steps) {
    const key = `${s.xExp}_${s.yExp}`;
    const existing = merged.get(key);
    if (existing) {
      existing.coeff = ratAdd(existing.coeff, s.coeff);
    } else {
      merged.set(key, { xExp: s.xExp, yExp: s.yExp, coeff: s.coeff });
    }
  }

  const nonZero = Array.from(merged.values()).filter((m) => !ratIsZero(m.coeff));

  // If termA is constant and termB has x/y (like (3 - 2x)^5 or (1 - 2x)^5), sort ascending in x (matches textbook!)
  // Otherwise sort descending in x (like (3x - 2)^4, (2x - 3y)^4, (x - 2y)^6)
  const ascending = !termA.varName && termB.varName !== '';
  nonZero.sort((u, v) => {
    if (ascending) {
      if (u.xExp !== v.xExp) return u.xExp - v.xExp;
      return u.yExp - v.yExp;
    }
    if (u.xExp !== v.xExp) return v.xExp - u.xExp;
    return v.yExp - u.yExp;
  });

  const buildPoly = (digitsCap: number) => {
    if (nonZero.length === 0) return '0';
    return nonZero
      .map((m, idx) => {
        const mono = `${formatVarPowTex('x', m.xExp)}${formatVarPowTex('y', m.yExp)}`;
        return formatSinglePolyTerm(m.coeff, mono, idx === 0, digitsCap);
      })
      .join('');
  };

  return {
    steps,
    polynomialTex: buildPoly(maxDigits),
    polynomialLatexRaw: buildPoly(10000),
    pascalRow: row,
    ascending,
  };
}

export function expandSymbolic(n: number): {
  pascalRow: bigint[];
  terms: { k: number; comb: bigint; tex: string }[];
  fullTex: string;
} {
  const pascalRow = buildPascalTriangle(n)[n];
  const terms = pascalRow.map((c, k) => {
    const expA = n - k;
    const expB = k;
    const aPart = expA === 0 ? '' : expA === 1 ? 'a' : `a^{${expA}}`;
    const bPart = expB === 0 ? '' : expB === 1 ? 'b' : `b^{${expB}}`;
    const cPart = c === 1n ? '' : c.toString();
    return {
      k,
      comb: c,
      tex: `${cPart}${aPart}${bPart}`,
    };
  });
  return {
    pascalRow,
    terms,
    fullTex: terms.map((t) => t.tex).join(' + '),
  };
}

// Coefficient of x^k in (a*x + b)^n: C_n^{n-k} * a^k * b^{n-k}
export function coeffOfXk(a: Rational, b: Rational, n: number, k: number): Rational {
  if (k < 0 || k > n) return RAT_ZERO;
  const c = binom(n, n - k);
  return ratMul(makeRational(c, 1n), ratMul(ratPow(a, k), ratPow(b, n - k)));
}

export interface MaxCoeffResult {
  bestIndices: number[];
  maxValue: Rational;
  coeffs: { k: number; val: Rational; log10: number }[];
  inequalityTex: string;
  firstRatioTex: string;
}

// For (b + a*x)^n with a > 0, b > 0: coefficient of x^k is a_k = C_n^k * a^k * b^{n-k}
// Ratio a_{k+1}/a_k = ((n - k) * a) / ((k + 1) * b)
export function findGreatestCoeff(a: Rational, b: Rational, n: number): MaxCoeffResult {
  const absA = ratAbs(a);
  const absB = ratAbs(b);
  if (ratIsZero(absA) || ratIsZero(absB)) {
    const onlyK = ratIsZero(absA) ? 0 : n;
    const val = ratIsZero(absA) ? ratPow(absB, n) : ratPow(absA, n);
    return {
      bestIndices: [onlyK],
      maxValue: val,
      coeffs: Array.from({ length: n + 1 }, (_, k) => ({
        k,
        val: k === onlyK ? val : RAT_ZERO,
        log10: k === onlyK ? approxLog10Rat(val) : -Infinity,
      })),
      inequalityTex: '',
      firstRatioTex: '',
    };
  }

  const coeffs: { k: number; val: Rational; log10: number }[] = [];
  let maxVal: Rational = RAT_ZERO;
  let bestIndices: number[] = [];

  for (let k = 0; k <= n; k++) {
    const val = coeffOfXk(absA, absB, n, k);
    const log10 = approxLog10Rat(val);
    coeffs.push({ k, val, log10 });
    if (k === 0) {
      maxVal = val;
      bestIndices = [0];
    } else {
      const cmp = ratCmp(val, maxVal);
      if (cmp > 0) {
        maxVal = val;
        bestIndices = [k];
      } else if (cmp === 0) {
        bestIndices.push(k);
      }
    }
  }

  // Exact ratio threshold: (n - k) * a >= (k + 1) * b  <=>  k <= (n*a - b)/(a + b)
  const threshold = ratDiv(ratSub(ratMul(makeRational(BigInt(n)), absA), absB), ratAdd(absA, absB));
  const aStr = formatRationalTex(absA);
  const bStr = formatRationalTex(absB);
  const firstRatioTex = `\\dfrac{a_{k+1}}{a_k} = \\dfrac{(${n} - k) \\cdot ${aStr}}{(k + 1) \\cdot ${bStr}}`;
  const inequalityTex = `a_{k+1} \\ge a_k \\iff k \\le ${formatRationalTex(threshold)}`;

  return { bestIndices, maxValue: maxVal, coeffs, inequalityTex, firstRatioTex };
}

function approxLog10Rat(q: Rational): number {
  const n = bigAbs(q.num);
  const d = q.den;
  if (n === 0n) return -Infinity;
  const approxLog10Big = (x: bigint): number => {
    const s = x.toString();
    const head = Number(s.slice(0, 12));
    return Math.log10(head) + (s.length - Math.min(12, s.length));
  };
  return approxLog10Big(n) - approxLog10Big(d);
}

// Compute bar heights in [0, 1] safely even for huge BigInts (like (2+x)^100)
export function relativeBarHeights(coeffs: { k: number; val: Rational }[]): number[] {
  let maxVal = RAT_ZERO;
  for (const c of coeffs) {
    if (ratCmp(c.val, maxVal) > 0) maxVal = c.val;
  }
  if (ratIsZero(maxVal)) return coeffs.map(() => 0);

  return coeffs.map((c) => {
    if (ratIsZero(c.val)) return 0;
    const ratio = ratDiv(c.val, maxVal);
    // ratio is in (0, 1]; compute scaled integer percentage in [0, 1000] using BigInt
    const scaled = Number((ratio.num * 1000n) / ratio.den) / 1000;
    return Math.max(0.015, Math.min(1, scaled));
  });
}

// Generate all subsets of {1, 2, ..., n} grouped by size k (only call for n <= 4)
export function generateSubsetsBySize(n: number): number[][][] {
  const groups: number[][][] = Array.from({ length: n + 1 }, () => []);
  const total = 1 << n;
  for (let mask = 0; mask < total; mask++) {
    const subset: number[] = [];
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) subset.push(i + 1);
    }
    groups[subset.length].push(subset);
  }
  return groups;
}

// Check numeric / fraction short answer matching Section 6 spec
export function checkShortAnswer(
  userInput: string,
  expectedAnswer: string,
  acceptedAnswers: string[]
): boolean {
  const norm = (s: string) =>
    s
      .trim()
      .replace(/[\u2212\u2013\u2014]/g, '-')
      .replace(/,/g, '.')
      .replace(/\s+/g, '');

  const u = norm(userInput);
  if (!u) return false;
  if (acceptedAnswers.some((a) => norm(a).toLowerCase() === u.toLowerCase())) {
    return true;
  }

  const parseNum = (s: string): number | null => {
    if (s.includes('/')) {
      const parts = s.split('/');
      if (parts.length !== 2) return null;
      const num = Number(parts[0]);
      const den = Number(parts[1]);
      if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
      return num / den;
    }
    const val = Number(s);
    return Number.isFinite(val) ? val : null;
  };

  const uNum = parseNum(u);
  const eNum = parseNum(norm(expectedAnswer));
  if (uNum !== null && eNum !== null) {
    return Math.abs(uNum - eNum) <= 0.01;
  }
  return false;
}

export function normalizeUserMathInput(raw: string): string {
  // Convert plain text shorthand inside free text into clean LaTeX when sending to AI tutor
  // Only convert standalone patterns outside already-delimited $...$ blocks
  const parts = raw.split(/(\$\$[\s\S]*?\$\$|\$[^$]*\$)/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part; // already LaTeX
      let t = part;
      t = t.replace(/\bsqrt\(([^()]+)\)/gi, '$\\sqrt{$1}$');
      t = t.replace(/>=/g, ' $\\ge$ ');
      t = t.replace(/<=/g, ' $\\le$ ');
      t = t.replace(/!=/g, ' $\\ne$ ');
      // Simple variable^power like x^2, a^{n-1}
      t = t.replace(/\b([a-zA-Z0-9)]+)\^(\{[^}]+\}|-?\d+|[a-zA-Z])\b/g, (_m, base, exp) => {
        return `$${base}^${exp.startsWith('{') ? exp : `{${exp}}`}$`;
      });
      return t;
    })
    .join('');
}
