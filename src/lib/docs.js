import { createStore } from './store.js';

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const goodItem = (h) => isObj(h) && typeof h.id === 'string' && typeof h.text === 'string';
const num = (v) => (typeof v === 'number' && v >= 0 && v <= 1e7 ? Math.floor(v) : 0);
const MAX_HIST = 40;
const MAX_CHARS = 1500000;

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const textStore = createStore('text', { text: '', at: 0 }, (v) => isObj(v) && typeof v.text === 'string');
export const histStore = createStore('hist', [], Array.isArray, (a) => a.filter(goodItem));
export const draftStore = createStore('drafts', [], Array.isArray, (a) => a.filter(goodItem));
export const goalStore = createStore('goals', { words: 0, chars: 0 }, isObj, (g) => ({ words: num(g.words), chars: num(g.chars) }));
export const activeStore = createStore('active', { id: '' }, isObj, (a) => ({ id: typeof a.id === 'string' ? a.id : '' }));

function fit(list) {
  const out = [];
  let size = 0;
  for (const h of list.slice(0, MAX_HIST)) {
    size += h.text.length;
    if (size > MAX_CHARS && out.length) break;
    out.push(h);
  }
  return out;
}

export function setText(text, delay) {
  textStore.set({ text, at: Date.now() }, delay);
}

export function addSnapshot(text, label, words, chars) {
  if (!text || !text.trim()) return false;
  const h = histStore.get();
  if (h[0] && h[0].text === text) return false;
  const rec = { id: uid(), at: Date.now(), label: label || 'Snapshot', text, words: num(words), chars: num(chars) };
  histStore.set(fit([rec, ...h]), 150);
  return true;
}

export function removeSnapshot(id) {
  histStore.set((h) => h.filter((x) => x.id !== id), 150);
}

export function clearHistory() {
  histStore.set([], 150);
}

const titleOf = (text) => (text.trim().split(/\r?\n/)[0] || '').slice(0, 60);

export function saveDraft(title, text, words, chars, id) {
  const cur = id ? draftStore.get().find((d) => d.id === id) : null;
  const name = (title || '').trim() || (cur && cur.title) || titleOf(text) || 'Untitled';
  const rec = { title: name, text, words: num(words), chars: num(chars), at: Date.now() };
  if (cur) {
    draftStore.set((l) => l.map((d) => (d.id === id ? { ...d, ...rec } : d)), 150);
    return id;
  }
  const nid = uid();
  draftStore.set((l) => [{ id: nid, ...rec }, ...l], 150);
  return nid;
}

export function renameDraft(id, title) {
  const t = (title || '').trim();
  if (t) draftStore.set((l) => l.map((d) => (d.id === id ? { ...d, title: t } : d)), 150);
}

export function deleteDraft(id) {
  draftStore.set((l) => l.filter((d) => d.id !== id), 150);
  if (activeStore.get().id === id) activeStore.set({ id: '' }, 150);
}
