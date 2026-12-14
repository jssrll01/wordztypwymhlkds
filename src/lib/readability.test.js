import { describe, it, expect } from 'vitest';
import { readability, syllables } from './readability.js';

describe('readability', () => {
  it('estimates syllables', () => {
    expect([syllables('the'), syllables('banana'), syllables('make'), syllables('water')]).toEqual([1, 3, 1, 2]);
  });
  it('scores simple text as very easy', () => {
    const r = readability('The cat sat. The dog ran.');
    expect([r.words, r.sentences, r.label]).toEqual([6, 2, 'Very easy']);
  });
  it('returns null without English words', () => {
    expect(readability('')).toBeNull();
    expect(readability('\u65e5\u672c\u8a9e')).toBeNull();
  });
});
