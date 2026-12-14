import { useEffect, useMemo, useState } from 'react';
import { analyze, keywords } from './analyze.js';

const SYNC_LIMIT = 20000;
export const ZERO = analyze('');
let worker = null;
let seq = 0;
const waiting = new Map();

function direct(text, o) {
  try {
    return { stats: analyze(text, o), kw: o.kw ? keywords(text, o.kw) : null };
  } catch (e) {
    return { error: String(e) };
  }
}

function getWorker() {
  if (worker !== null) return worker || null;
  try {
    worker = new Worker(new URL('./analysis.worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => {
      const cb = waiting.get(e.data.id);
      if (cb) {
        waiting.delete(e.data.id);
        cb(e.data);
      }
    };
    worker.onerror = () => {
      worker = false;
      waiting.forEach((cb) => cb({ retry: true }));
      waiting.clear();
    };
  } catch (e) {
    worker = false;
  }
  return worker || null;
}

function run(text, o) {
  return new Promise((resolve) => {
    const w = getWorker();
    if (!w) {
      resolve(direct(text, o));
      return;
    }
    const id = ++seq;
    waiting.set(id, (r) => resolve(r.retry ? direct(text, o) : r));
    w.postMessage({ id, text, o });
  });
}

export function useAnalysis(text, s, phrase = 0) {
  const o = useMemo(
    () => ({
      wpm: s.wpm,
      speakWpm: s.speakWpm,
      kw: phrase ? { top: s.topN, minLen: s.minLen, stop: s.stop, phrase, min: phrase > 1 ? 2 : 1 } : null,
    }),
    [s.wpm, s.speakWpm, s.topN, s.minLen, s.stop, phrase]
  );
  const small = text.length <= SYNC_LIMIT;
  const quick = useMemo(() => (small ? direct(text, o) : null), [text, o, small]);
  const [slow, setSlow] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (small) return undefined;
    let live = true;
    setBusy(true);
    const t = setTimeout(() => {
      run(text, o).then((r) => {
        if (!live) return;
        if (!r.error) setSlow(r);
        setBusy(false);
      });
    }, 250);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [text, o, small]);

  const r = small ? quick : slow;
  return { stats: r && r.stats ? r.stats : ZERO, kw: r && r.kw ? r.kw : [], busy: !small && busy };
}
