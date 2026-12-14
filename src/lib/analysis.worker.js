import { analyze, keywords } from './analyze.js';

self.onmessage = (e) => {
  const { id, text, o } = e.data;
  try {
    self.postMessage({ id, stats: analyze(text, o), kw: o.kw ? keywords(text, o.kw) : null });
  } catch (err) {
    self.postMessage({ id, error: String(err) });
  }
};
