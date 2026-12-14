import { describe, it, expect } from 'vitest';
import { write } from './storage.js';
import { createStore } from './store.js';
import { DEFAULTS, normalize } from './settings.js';
import { textStore, histStore, draftStore, addSnapshot, saveDraft, deleteDraft, setText } from './docs.js';

describe('store', () => {
  it('sets, notifies and unsubscribes', () => {
    const s = createStore('t1', { n: 1 });
    let hits = 0;
    const off = s.subscribe(() => hits++);
    s.set({ n: 2 }, 0);
    s.set((v) => ({ n: v.n + 1 }), 0);
    expect(s.get().n).toBe(3);
    expect(hits).toBe(2);
    off();
    s.set({ n: 9 }, 0);
    expect(hits).toBe(2);
    s.flush();
  });
  it('reloads what was saved', () => {
    const a = createStore('t2', { n: 0 });
    a.set({ n: 7 }, 0);
    a.flush();
    expect(createStore('t2', { n: 0 }).get().n).toBe(7);
  });
  it('rejects invalid saved data', () => {
    write('t3', { bad: true });
    expect(createStore('t3', { ok: 1 }, (v) => 'ok' in v).get().ok).toBe(1);
  });
});

describe('settings', () => {
  it('clamps and defaults', () => {
    const n = normalize({ size: 99, theme: 'x', accent: 'rose', wpm: 300 });
    expect([n.size, n.theme, n.accent, n.wpm]).toEqual([DEFAULTS.size, 'auto', 'rose', 300]);
    expect(normalize(null)).toEqual(DEFAULTS);
  });
});

describe('docs', () => {
  it('stores text', () => {
    setText('abc', 0);
    expect(textStore.get().text).toBe('abc');
  });
  it('snapshots skip blanks and duplicates', () => {
    expect(addSnapshot('hello', 'Auto', 1, 5)).toBe(true);
    expect(addSnapshot('hello', 'Auto', 1, 5)).toBe(false);
    expect(addSnapshot('   ', 'Auto')).toBe(false);
    expect(histStore.get().length).toBe(1);
  });
  it('caps history at 40', () => {
    for (let i = 0; i < 60; i++) addSnapshot('t' + i, 'Auto', 1, 2);
    expect(histStore.get().length).toBe(40);
    expect(histStore.get()[0].text).toBe('t59');
  });
  it('drafts save, update, keep a custom title and delete', () => {
    const id = saveDraft('', 'First line\nmore', 2, 14);
    expect(draftStore.get()[0].title).toBe('First line');
    saveDraft('Renamed', 'x', 1, 1, id);
    saveDraft('', 'y', 1, 1, id);
    expect(draftStore.get().length).toBe(1);
    expect(draftStore.get()[0].title).toBe('Renamed');
    deleteDraft(id);
    expect(draftStore.get().length).toBe(0);
  });
});
