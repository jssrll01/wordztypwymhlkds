import { createStore } from './store.js';
import { THEMES, ACCENTS } from './theme.js';

export const DEFAULTS = {
  theme: 'auto',
  accent: 'violet',
  font: 'serif',
  size: 18,
  leading: 1.7,
  width: 'medium',
  spell: true,
  delay: 800,
  wpm: 238,
  speakWpm: 130,
  motion: 'auto',
  stop: true,
  minLen: 2,
  topN: 20,
};

const num = (v, lo, hi, d) => (typeof v === 'number' && v >= lo && v <= hi ? v : d);
const pick = (v, list, d) => (list.includes(v) ? v : d);

export function normalize(p) {
  const o = p && typeof p === 'object' ? p : {};
  const D = DEFAULTS;
  return {
    theme: pick(o.theme, [...THEMES, 'auto'], D.theme),
    accent: pick(o.accent, ACCENTS, D.accent),
    font: pick(o.font, ['serif', 'sans'], D.font),
    size: num(o.size, 14, 28, D.size),
    leading: num(o.leading, 1.3, 2.2, D.leading),
    width: pick(o.width, ['narrow', 'medium', 'wide'], D.width),
    spell: o.spell !== false,
    delay: num(o.delay, 200, 5000, D.delay),
    wpm: num(o.wpm, 100, 500, D.wpm),
    speakWpm: num(o.speakWpm, 80, 250, D.speakWpm),
    motion: pick(o.motion, ['auto', 'reduced'], D.motion),
    stop: o.stop !== false,
    minLen: num(o.minLen, 1, 6, D.minLen),
    topN: num(o.topN, 5, 50, D.topN),
  };
}

export const settingsStore = createStore('prefs', DEFAULTS, (v) => !!v && typeof v === 'object', normalize);

export function setSetting(key, value) {
  settingsStore.set((s) => normalize({ ...s, [key]: value }), 200);
}
