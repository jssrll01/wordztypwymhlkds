import { describe, it, expect } from 'vitest';
import { buildRe, countMatches, replaceAll, replaceFirst, CASES, CLEANS } from './tools.js';

const cs = (id) => CASES.find((x) => x[0] === id)[2];
const cl = (id) => CLEANS.find((x) => x[0] === id)[2];

describe('find and replace', () => {
  it('counts and respects case', () => {
    expect(countMatches('Cat cat CAT', buildRe('cat', {}))).toBe(3);
    expect(countMatches('Cat cat CAT', buildRe('cat', { cs: true }))).toBe(1);
  });
  it('whole word', () => {
    expect(countMatches('cat concat cat', buildRe('cat', { word: true }))).toBe(2);
  });
  it('escapes plain text, not regex', () => {
    expect(countMatches('a.b axb', buildRe('a.b', {}))).toBe(1);
    expect(countMatches('a.b axb', buildRe('a.b', { regex: true }))).toBe(2);
  });
  it('bad regex gives null', () => {
    expect(buildRe('(', { regex: true })).toBeNull();
    expect(buildRe('', {})).toBeNull();
  });
  it('replaces', () => {
    expect(replaceAll('a-a', buildRe('a', {}), '$&$&', false)).toBe('$&$&-$&$&');
    expect(replaceFirst('a-a', buildRe('a', {}), 'b', false)).toBe('b-a');
    expect(replaceAll('ab', buildRe('(a)', { regex: true }), '$1$1', true)).toBe('aab');
  });
});

describe('case', () => {
  it('converts', () => {
    expect(cs('upper')('aB')).toBe('AB');
    expect(cs('lower')('aB')).toBe('ab');
    expect(cs('title')("hELLO wORLD don't")).toBe("Hello World Don't");
    expect(cs('sentence')('hello world. HOW are you?')).toBe('Hello world. How are you?');
    expect(cs('swap')('aBc')).toBe('AbC');
  });
});

describe('cleanup', () => {
  it('lines', () => {
    expect(cl('trim')('  a \n b  ')).toBe('a\nb');
    expect(cl('spaces')('a   b\t\tc')).toBe('a b c');
    expect(cl('blank')('a\n\n  \nb')).toBe('a\nb');
    expect(cl('extra')('a\n\n\n\nb')).toBe('a\n\nb');
    expect(cl('dupes')('a\nb\na')).toBe('a\nb');
    expect(cl('asc')('b\na\nc')).toBe('a\nb\nc');
    expect(cl('desc')('b\na\nc')).toBe('c\nb\na');
    expect(cl('reverse')('a\nb')).toBe('b\na');
    expect(cl('number')('a\nb')).toBe('1. a\n2. b');
    expect(cl('join')('a\n b \n\nc')).toBe('a b c');
  });
  it('characters', () => {
    expect(cl('quotes')('\u201chi\u201d it\u2019s')).toBe('"hi" it\'s');
    expect(cl('html')('<b>bold</b> text')).toBe('bold text');
    expect(cl('emoji')('hi \u{1F44D}\u{1F3FD} there')).toBe('hi  there');
  });
});
