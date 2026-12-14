import { describe, it, expect } from 'vitest';
import { diffWords } from './diff.js';

describe('diffWords', () => {
  it('identical text', () => {
    const r = diffWords('a b c', 'a b c');
    expect([r.added, r.removed, r.same, r.similarity]).toEqual([0, 0, 3, 100]);
  });
  it('added, removed and unchanged', () => {
    const r = diffWords('the quick brown fox', 'the slow brown fox jumps');
    expect([r.added, r.removed, r.same]).toEqual([2, 1, 3]);
    expect(r.runs.map((x) => x.t)).toEqual(['same', 'del', 'add', 'same', 'add']);
    expect(r.runs[3].w).toBe('brown fox');
  });
  it('empty sides', () => {
    expect(diffWords('', 'a b')).toMatchObject({ added: 2, removed: 0, same: 0, similarity: 0 });
    expect(diffWords('a b', '')).toMatchObject({ added: 0, removed: 2 });
    expect(diffWords('', '').similarity).toBe(100);
  });
  it('ignores spacing differences', () => {
    expect(diffWords('a   b\nc', 'a b c').added).toBe(0);
  });
  it('marks approximate results past the limit', () => {
    expect(diffWords('a b c d e f', 'v w x y z', 1).approx).toBe(true);
  });
});
