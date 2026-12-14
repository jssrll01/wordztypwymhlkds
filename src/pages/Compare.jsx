import { useEffect, useState } from 'react';
import { ArrowLeftRight, FileInput, Trash2 } from 'lucide-react';
import '../styles/compare.css';
import AnimatedNumber from '../components/AnimatedNumber.jsx';
import { createStore, useStore } from '../lib/store.js';
import { textStore } from '../lib/docs.js';
import { diffWords } from '../lib/diff.js';
import { toast } from '../lib/toast.js';

const cmp = createStore('compare', { a: '', b: '' }, (v) => !!v && typeof v.a === 'string' && typeof v.b === 'string');
const SHOW = 3000;
const SIDES = [['a', 'Original'], ['b', 'Revised']];

export default function Compare() {
  const { a, b } = useStore(cmp);
  const { text } = useStore(textStore);
  const [res, setRes] = useState(null);
  const [all, setAll] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setRes(diffWords(a, b, a.length + b.length > 400000 ? 150 : 1200)), 300);
    return () => clearTimeout(t);
  }, [a, b]);

  const put = (k, v) => cmp.set((s) => ({ ...s, [k]: v }), 400);
  const clear = () => {
    const prev = { a, b };
    cmp.set({ a: '', b: '' }, 200);
    toast('Both texts cleared', { action: { label: 'Undo', fn: () => cmp.set(prev, 200) }, ms: 8000 });
  };
  const r = res || { runs: [], added: 0, removed: 0, same: 0, similarity: 0, approx: false };
  const shown = all ? r.runs : r.runs.slice(0, SHOW);
  const stats = [['Added', r.added], ['Removed', r.removed], ['Unchanged', r.same]];

  return (
    <main className="page">
      <p className="eyebrow">Compare</p>
      <h1 className="display">What changed</h1>
      <div className="cmp-grid">
        {SIDES.map(([k, label]) => (
          <section className="card cmp-box" key={k}>
            <div className="cmp-top">
              <h2>{label}</h2>
              <button className="cmp-use" onClick={() => put(k, text)}>
                <FileInput size={16} aria-hidden="true" /> Use editor text
              </button>
            </div>
            <textarea
              className="cmp-area"
              aria-label={label + ' text'}
              placeholder={'Paste the ' + label.toLowerCase() + ' text'}
              value={k === 'a' ? a : b}
              onChange={(e) => put(k, e.target.value)}
            />
          </section>
        ))}
      </div>
      <div className="cmp-bar">
        <button className="btn ghost" onClick={() => cmp.set({ a: b, b: a }, 200)}>
          <ArrowLeftRight size={18} aria-hidden="true" /> Swap
        </button>
        <button className="btn ghost" onClick={clear}>
          <Trash2 size={18} aria-hidden="true" /> Clear
        </button>
      </div>
      <div className="cmp-tiles">
        {stats.map((t) => (
          <div className="cmp-tile" key={t[0]}>
            <b>
              <AnimatedNumber value={t[1]} />
            </b>
            <span>{t[0]}</span>
          </div>
        ))}
        <div className="cmp-tile">
          <b>
            <AnimatedNumber value={r.similarity} decimals={1} />%
          </b>
          <span>Similar</span>
        </div>
      </div>
      <section className="card cmp-res">
        {r.runs.length ? (
          <>
            <p className="cmp-key">
              <span className="df-add">Added</span> <span className="df-del">Removed</span> Unchanged
            </p>
            <p className="cmp-out">
              {shown.map((x, i) => (
                <span key={i} className={'df-' + x.t}>
                  {x.w}{' '}
                </span>
              ))}
            </p>
            {r.runs.length > SHOW && !all ? (
              <button className="btn ghost" onClick={() => setAll(true)}>
                Show all {r.runs.length.toLocaleString()} parts
              </button>
            ) : null}
            {r.approx ? <p className="cmp-note">Approximate result: these texts differ too much for an exact match.</p> : null}
          </>
        ) : (
          <p className="cmp-note">Add text to both sides to see added, removed and unchanged words.</p>
        )}
      </section>
    </main>
  );
}
