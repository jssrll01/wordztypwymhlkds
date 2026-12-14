import { textStore, histStore, draftStore, goalStore, activeStore } from './docs.js';
import { settingsStore, normalize } from './settings.js';

const n = (v) => (typeof v === 'number' && v >= 0 && v <= 1e7 ? Math.floor(v) : 0);
const str = (v, d, max) => (typeof v === 'string' && v ? v.slice(0, max) : d);

function items(v, cap) {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x) => x && typeof x === 'object' && typeof x.id === 'string' && typeof x.text === 'string')
    .slice(0, cap)
    .map((x) => ({
      id: x.id,
      text: x.text,
      at: typeof x.at === 'number' && x.at > 0 ? x.at : Date.now(),
      words: n(x.words),
      chars: n(x.chars),
      title: str(x.title, 'Untitled', 80),
      label: str(x.label, 'Imported', 40),
    }));
}

export function makeBackup() {
  return {
    app: 'wordz',
    v: 1,
    at: new Date().toISOString(),
    text: textStore.get().text,
    drafts: draftStore.get(),
    history: histStore.get(),
    goals: goalStore.get(),
    prefs: settingsStore.get(),
  };
}

export function parseBackup(raw) {
  let o;
  try {
    o = JSON.parse(raw);
  } catch (e) {
    return null;
  }
  if (!o || o.app !== 'wordz' || o.v !== 1) return null;
  const g = o.goals && typeof o.goals === 'object' ? o.goals : {};
  return {
    text: typeof o.text === 'string' ? o.text : '',
    drafts: items(o.drafts, 500),
    history: items(o.history, 40),
    goals: { words: n(g.words), chars: n(g.chars) },
    prefs: normalize(o.prefs),
  };
}

export function applyBackup(b) {
  textStore.set({ text: b.text, at: Date.now() }, 100);
  draftStore.set(b.drafts, 100);
  histStore.set(b.history, 100);
  goalStore.set(b.goals, 100);
  activeStore.set({ id: '' }, 100);
  settingsStore.set(b.prefs, 100);
}

export function wipeAll() {
  textStore.set({ text: '', at: 0 }, 0);
  draftStore.set([], 0);
  histStore.set([], 0);
  goalStore.set({ words: 0, chars: 0 }, 0);
  activeStore.set({ id: '' }, 0);
}
