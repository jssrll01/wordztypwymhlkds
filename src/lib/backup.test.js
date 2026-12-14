import { describe, it, expect } from 'vitest';
import { makeBackup, parseBackup, applyBackup, wipeAll } from './backup.js';
import { textStore, draftStore, histStore, saveDraft, addSnapshot, setText } from './docs.js';

describe('backup', () => {
  it('round trips', () => {
    setText('hello world', 0);
    saveDraft('Note', 'draft body', 2, 10);
    addSnapshot('snap', 'Auto', 1, 4);
    const raw = JSON.stringify(makeBackup());
    wipeAll();
    expect(textStore.get().text).toBe('');
    expect(draftStore.get().length).toBe(0);
    applyBackup(parseBackup(raw));
    expect(textStore.get().text).toBe('hello world');
    expect(draftStore.get()[0].title).toBe('Note');
    expect(histStore.get()[0].text).toBe('snap');
  });
  it('rejects junk', () => {
    expect(parseBackup('nope')).toBeNull();
    expect(parseBackup('{"app":"other","v":1}')).toBeNull();
  });
  it('cleans odd records', () => {
    const raw = JSON.stringify({ app: 'wordz', v: 1, text: 5, drafts: [{ id: 'x', text: 'ok' }, { bad: 1 }], history: 'no', goals: { words: -4 }, prefs: { size: 99 } });
    const b = parseBackup(raw);
    expect(b.text).toBe('');
    expect(b.drafts.length).toBe(1);
    expect(b.drafts[0].title).toBe('Untitled');
    expect(b.history).toEqual([]);
    expect(b.goals.words).toBe(0);
    expect(b.prefs.size).toBe(18);
  });
});
