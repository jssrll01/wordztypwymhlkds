// Wordz counting rules
// Character: one user perceived grapheme. "With spaces" skips line breaks only,
//   "no spaces" skips all whitespace. ASCII text takes a fast path.
// Word: an Intl.Segmenter word like segment. Apostrophes and decimal points stay
//   inside a word, hyphens split it. The fallback regex follows the same rules
//   and counts each Han, Hiragana or Katakana character as one word.
// Sentence: counted line by line, so a line break always ends a sentence.
//   A sentence needs at least one letter or digit.
// Paragraph: a run of non blank lines. Blank lines separate paragraphs.
// Line: a break separated row. One trailing break adds nothing. Empty text is 0.

export const READ_WPM = 238;
export const SPEAK_WPM = 130;

const cache = {};
function seg(g) {
  if (typeof Intl === 'undefined' || typeof Intl.Segmenter !== 'function') return null;
  if (cache[g] === undefined) {
    try {
      cache[g] = new Intl.Segmenter(undefined, { granularity: g });
    } catch (e) {
      cache[g] = null;
    }
  }
  return cache[g];
}

const CJK = '\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}';
const ALNUM = '(?:(?![' + CJK + '])[\\p{L}\\p{M}\\p{N}])+';
const WORD_RE = new RegExp('[' + CJK + ']|\\p{N}+(?:[.,]\\p{N}+)+|' + ALNUM + "(?:['\\u2019.]" + ALNUM + ')*', 'gu');
let SPLIT_RE;
try {
  SPLIT_RE = new RegExp('(?<=[.!?\\u2026\\u3002\\uff01\\uff1f]["\'\\u201d\\u2019)\\]]*)\\s+|(?<=[\\u3002\\uff01\\uff1f])', 'u');
} catch (e) {
  SPLIT_RE = /[.!?\u2026\u3002\uff01\uff1f]+["'\u201d\u2019)\]]*(?:\s+|$)/;
}
const HAS_WORD = /[\p{L}\p{N}]/u;
const ASCII = /^[\x00-\x7f]*$/;

export function tokenize(text, fallback) {
  const s = !fallback && seg('word');
  const out = [];
  if (s) {
    for (const p of s.segment(text)) if (p.isWordLike) out.push(p.segment);
  } else {
    const m = text.match(WORD_RE);
    if (m) for (const w of m) out.push(w);
  }
  return out;
}

function graphemes(str, fallback) {
  if (!str) return 0;
  if (ASCII.test(str)) return str.length;
  const s = !fallback && seg('grapheme');
  let n = 0;
  if (s) for (const p of s.segment(str)) n++;
  else for (const c of str) n++;
  return n;
}

function lineList(text) {
  if (!text) return [];
  const l = text.split(/\r\n|\r|\n/);
  if (l.length > 1 && l[l.length - 1] === '') l.pop();
  return l;
}

function countSentences(lines, fallback) {
  const s = !fallback && seg('sentence');
  let n = 0;
  for (const line of lines) {
    if (!HAS_WORD.test(line)) continue;
    if (s) {
      for (const p of s.segment(line)) if (HAS_WORD.test(p.segment)) n++;
    } else {
      for (const p of line.split(SPLIT_RE)) if (HAS_WORD.test(p)) n++;
    }
  }
  return n;
}

export function analyze(text, o = {}) {
  const t = typeof text === 'string' ? text : '';
  const fb = !!o.fallback;
  const words = tokenize(t, fb);
  const lines = lineList(t);
  let paragraphs = 0;
  let prev = false;
  for (const l of lines) {
    const on = /\S/.test(l);
    if (on && !prev) paragraphs++;
    prev = on;
  }
  const seen = new Set();
  let longest = '';
  let total = 0;
  for (const w of words) {
    seen.add(w.toLowerCase());
    total += w.length;
    if (w.length > longest.length) longest = w;
  }
  const n = words.length;
  const sentences = countSentences(lines, fb);
  const rate = (wpm) => (n ? Math.max(1, Math.round((n / wpm) * 60)) : 0);
  return {
    words: n,
    chars: graphemes(t.replace(/[\r\n]/g, ''), fb),
    charsNoSpaces: graphemes(t.replace(/\s/g, ''), fb),
    sentences,
    paragraphs,
    lines: lines.length,
    unique: seen.size,
    avgWordLen: n ? total / n : 0,
    wordsPerSentence: sentences ? n / sentences : 0,
    longest,
    readSec: rate(o.wpm || READ_WPM),
    speakSec: rate(o.speakWpm || SPEAK_WPM),
    bytes: new TextEncoder().encode(t).length,
  };
}

const STOP = new Set(
  'a an the and or but if of to in on at by for with from as is are was were be been being am it its this that these those i you he she we they me him her us them my your his our their not no so than then there here what which who whom will would can could should may might do does did have has had just also very into about over under up down out off too all any some such only own same how when where why more most other each both few'.split(' ')
);

export function keywords(text, o = {}) {
  const { top = 25, min = 1, stop = true, minLen = 2, phrase = 1, fallback = false } = o;
  const words = tokenize(typeof text === 'string' ? text : '', fallback).map((w) => w.toLowerCase());
  const n = Math.max(1, Math.min(3, phrase | 0));
  const map = new Map();
  for (let i = 0; i + n <= words.length; i++) {
    const a = words[i];
    const z = words[i + n - 1];
    if (n === 1) {
      if (a.length < minLen || (stop && STOP.has(a))) continue;
    } else if (stop && (STOP.has(a) || STOP.has(z))) continue;
    const k = n === 1 ? a : words.slice(i, i + n).join(' ');
    map.set(k, (map.get(k) || 0) + 1);
  }
  const total = words.length || 1;
  return [...map]
    .filter((e) => e[1] >= min)
    .sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1))
    .slice(0, top)
    .map((e) => ({ term: e[0], count: e[1], pct: Math.round((e[1] / total) * 1000) / 10 }));
}

export function formatDuration(sec) {
  const s = Math.max(0, Math.round(sec || 0));
  if (s < 60) return s + ' sec';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h) return h + ' hr' + (m ? ' ' + m + ' min' : '');
  return m + ' min' + (r ? ' ' + r + ' sec' : '');
}
