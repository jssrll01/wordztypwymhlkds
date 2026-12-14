// English readability (Flesch). Syllables are estimated, so scores are a guide.
// Texts over LIMIT characters are scored on their first LIMIT characters.
export const LIMIT = 100000;
const EN = /[A-Za-z]+(?:['\u2019][A-Za-z]+)*/g;
let BREAK;
try {
  BREAK = new RegExp('(?<=[.!?\\u2026]["\')\\]]*)\\s+|\\n+');
} catch (e) {
  BREAK = /[.!?\u2026]+["')\]]*\s+|\n+/;
}
const LABELS = [[90, 'Very easy'], [80, 'Easy'], [70, 'Fairly easy'], [60, 'Plain'], [50, 'Fairly hard'], [30, 'Hard'], [0, 'Very hard']];

export function syllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const m = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '').match(/[aeiouy]{1,2}/g);
  return m ? m.length : 1;
}

export function readability(text) {
  const t = typeof text === 'string' ? text.slice(0, LIMIT) : '';
  const w = t.match(EN);
  if (!w) return null;
  const sentences = Math.max(1, t.split(BREAK).filter((x) => /[A-Za-z0-9]/.test(x)).length);
  let syl = 0;
  for (const x of w) syl += syllables(x);
  const wps = w.length / sentences;
  const spw = syl / w.length;
  const ease = Math.max(0, Math.min(100, 206.835 - 1.015 * wps - 84.6 * spw));
  const grade = Math.max(0, 0.39 * wps + 11.8 * spw - 15.59);
  return {
    words: w.length,
    sentences,
    syllables: syl,
    ease: Math.round(ease * 10) / 10,
    grade: Math.round(grade * 10) / 10,
    label: LABELS.find((l) => ease >= l[0])[1],
    sampled: text.length > LIMIT,
  };
}
