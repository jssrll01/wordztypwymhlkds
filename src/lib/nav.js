import { useSyncExternalStore } from 'react';

const sub = (f) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};
const snap = () => window.location.hash.replace(/^#\/?/, '').split('?')[0] || '';

export const useRoute = () => useSyncExternalStore(sub, snap);

export function go(id) {
  if (snap() !== id) window.location.hash = '#/' + id;
}
