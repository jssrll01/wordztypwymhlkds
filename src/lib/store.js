import { useSyncExternalStore } from 'react';
import { read, write } from './storage.js';

const all = new Set();
const watchers = new Set();
const bad = new Set();
let status = { state: 'saved', at: 0 };
let pending = 0;

function setStatus(state) {
  status = { state, at: Date.now() };
  watchers.forEach((f) => f());
}

export const saveStatus = {
  get: () => status,
  subscribe: (f) => {
    watchers.add(f);
    return () => watchers.delete(f);
  },
};

export function createStore(key, init, validate, norm) {
  const first = read(key, init, validate);
  let state = norm ? norm(first) : first;
  let timer = null;
  let dirty = false;
  const subs = new Set();
  const api = {
    get: () => state,
    subscribe: (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    set(next, delay = 400) {
      state = typeof next === 'function' ? next(state) : next;
      if (!dirty) pending++;
      dirty = true;
      setStatus('saving');
      subs.forEach((f) => f());
      clearTimeout(timer);
      timer = setTimeout(api.flush, delay);
    },
    flush() {
      clearTimeout(timer);
      if (!dirty) return;
      dirty = false;
      pending--;
      const r = write(key, state);
      if (r.ok) bad.delete(key);
      else bad.add(key);
      if (pending > 0) return;
      setStatus(bad.size ? 'error' : r.reason === 'memory' ? 'session' : 'saved');
    },
  };
  all.add(api);
  return api;
}

export function flushAll() {
  all.forEach((s) => s.flush());
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushAll);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushAll();
  });
}

export function useStore(s) {
  return useSyncExternalStore(s.subscribe, s.get);
}

export function useSaveStatus() {
  return useSyncExternalStore(saveStatus.subscribe, saveStatus.get);
}
