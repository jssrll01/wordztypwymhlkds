// Pure text tools for the Tools sheet. Each one maps text to new text.
const lines = (t) => t.split(/\r\n|\r|\n/);
const join = (l) => l.join('\n');
const byLine = (f) => (t) => join(lines(t).map(f));

export function buildRe(find, o = {}) {
  if (!find) return null;
  const src = o.regex ? find : find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const i = o.cs ? '' : 'i';
  try {
    const body = o.word ? '(?<![\\p{L}\\p{N}_])(?:' + src + ')(?![\\p{L}\\p{N}_])' : src;
    return new RegExp(body, 'gu' + i);
  } catch (e) {
    try {
      return new RegExp(o.word ? '\\b(?:' + src + ')\\b' : src, 'g' + i);
    } catch (e2) {
      return null;
    }
  }
}

export function countMatches(text, re) {
  if (!re) return 0;
  const m = text.match(re);
  return m ? m.length : 0;
}

export const replaceAll = (text, re, rep, regex) => text.replace(re, regex ? rep : () => rep);

export function replaceFirst(text, re, rep, regex) {
  const one = new RegExp(re.source, re.flags.replace('g', ''));
  return text.replace(one, regex ? rep : () => rep);
}

export const CASES = [
  ['upper', 'UPPERCASE', (t) => t.toUpperCase()],
  ['lower', 'lowercase', (t) => t.toLowerCase()],
  ['title', 'Title Case', (t) => t.toLowerCase().replace(/(^|[^\p{L}\p{N}'\u2019])(\p{L})/gu, (m, a, b) => a + b.toUpperCase())],
  ['sentence', 'Sentence case', (t) => t.toLowerCase().replace(/(^|[.!?\u2026]\s+|\n)(\p{L})/gu, (m, a, b) => a + b.toUpperCase())],
  ['swap', 'sWAP cASE', (t) => Array.from(t, (c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join('')],
];

export const CLEANS = [
  ['trim', 'Trim each line', byLine((l) => l.trim())],
  ['spaces', 'Collapse spaces', byLine((l) => l.replace(/[ \t\u00a0]{2,}/g, ' '))],
  ['blank', 'Remove empty lines', (t) => join(lines(t).filter((l) => l.trim()))],
  ['extra', 'Limit blank lines to one', (t) => t.replace(/(?:\r?\n[ \t]*){3,}/g, '\n\n')],
  [
    'dupes',
    'Remove duplicate lines',
    (t) => {
      const seen = new Set();
      return join(
        lines(t).filter((l) => {
          if (seen.has(l)) return false;
          seen.add(l);
          return true;
        })
      );
    },
  ],
  ['asc', 'Sort A to Z', (t) => join(lines(t).sort((a, b) => a.localeCompare(b)))],
  ['desc', 'Sort Z to A', (t) => join(lines(t).sort((a, b) => b.localeCompare(a)))],
  ['reverse', 'Reverse line order', (t) => join(lines(t).reverse())],
  ['number', 'Number lines', (t) => join(lines(t).map((l, i) => i + 1 + '. ' + l))],
  ['join', 'Join into one line', (t) => lines(t).map((l) => l.trim()).filter(Boolean).join(' ')],
  ['quotes', 'Straighten quotes', (t) => t.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"')],
  ['html', 'Strip HTML tags', (t) => t.replace(/<[^>]*>/g, '')],
  ['emoji', 'Remove emoji', (t) => t.replace(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*/gu, '')],
];
