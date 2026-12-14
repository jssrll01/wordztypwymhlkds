import { read, write } from './storage.js';

export const THEMES = ['light', 'dark', 'sepia'];
export const ACCENTS = ['violet', 'blue', 'teal', 'rose', 'amber', 'green'];
const COLORS = { light: '#f7f6f3', dark: '#141416', sepia: '#f3ead8' };

export function resolveTheme(t) {
  if (THEMES.includes(t)) return t;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function loadPrefs() {
  const p = read('prefs', null, (v) => !!v && typeof v === 'object') || {};
  return {
    theme: THEMES.includes(p.theme) ? p.theme : 'auto',
    accent: ACCENTS.includes(p.accent) ? p.accent : 'violet',
  };
}

export function applyPrefs(p) {
  const root = document.documentElement;
  const t = resolveTheme(p.theme);
  root.dataset.theme = t;
  root.dataset.accent = p.accent;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', COLORS[t]);
}

export function savePrefs(p) {
  return write('prefs', p);
}
