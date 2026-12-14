import { describe, it, expect } from 'vitest';
import { analyze, keywords, formatDuration } from './analyze.js';

[false, true].forEach((fb) => {
  const a = (t, o) => analyze(t, { fallback: fb, ...o });
  describe('rules, fallback ' + fb, () => {
    it('empty text', () => {
      const s = a('');
      expect([s.words, s.chars, s.sentences, s.paragraphs, s.lines]).toEqual([0, 0, 0, 0, 0]);
    });
    it('words', () => {
      expect(a("Don't stop well-known 3.5 and 1,000").words).toBe(7);
    });
    it('characters', () => {
      const s = a('a b\nc');
      expect(s.chars).toBe(4);
      expect(s.charsNoSpaces).toBe(3);
    });
    it('lines', () => {
      expect(a('a\nb\n').lines).toBe(2);
      expect(a('a\n\nb').lines).toBe(3);
    });
    it('paragraphs', () => {
      expect(a('a\nb\n\n\nc').paragraphs).toBe(2);
      expect(a('  \n').paragraphs).toBe(0);
    });
    it('sentences', () => {
      expect(a('Hello world. How are you? Fine!').sentences).toBe(3);
      expect(a('One\nTwo').sentences).toBe(2);
      expect(a('Version 3.5 is out.').sentences).toBe(1);
    });
    it('unique words ignore case', () => {
      const s = a('The the THE cat');
      expect([s.words, s.unique]).toEqual([4, 2]);
    });
    it('reading time', () => {
      expect(a('word '.repeat(238)).readSec).toBe(60);
      expect(a('word '.repeat(130), { wpm: 130 }).readSec).toBe(60);
    });
    if (!fb) {
      it('emoji with skin tone is one character', () => {
        expect(a('a\u{1F44D}\u{1F3FD}b').chars).toBe(3);
      });
    } else {
      it('each CJK character is a word', () => {
        expect(a('\u65e5\u672c\u8a9e').words).toBe(3);
      });
    }
  });
});

describe('extras', () => {
  it('handles long text', () => {
    expect(analyze('word '.repeat(200000)).words).toBe(200000);
  }, 20000);
  it('keywords skip stop words', () => {
    const k = keywords('apple apple banana the the');
    expect(k[0]).toEqual({ term: 'apple', count: 2, pct: 40 });
    expect(k.some((x) => x.term === 'the')).toBe(false);
  });
  it('keyword pairs', () => {
    const k = keywords('red apple red apple red apple', { phrase: 2, stop: false });
    expect(k[0].term).toBe('red apple');
    expect(k[0].count).toBe(3);
  });
  it('formats durations', () => {
    expect(formatDuration(0)).toBe('0 sec');
    expect(formatDuration(45)).toBe('45 sec');
    expect(formatDuration(120)).toBe('2 min');
    expect(formatDuration(125)).toBe('2 min 5 sec');
    expect(formatDuration(3660)).toBe('1 hr 1 min');
  });
});
