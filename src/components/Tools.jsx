import { useMemo, useState } from 'react';
import '../styles/tools.css';
import Dialog from './Dialog.jsx';
import Segmented from './Segmented.jsx';
import { buildRe, countMatches, replaceAll, replaceFirst, CASES, CLEANS } from '../lib/tools.js';
import { toast } from '../lib/toast.js';

const TABS = [{ value: 'find', label: 'Find' }, { value: 'case', label: 'Case' }, { value: 'clean', label: 'Clean' }];
const FLAGS = [['cs', 'Match case'], ['word', 'Whole word'], ['regex', 'Regex']];

export default function Tools({ open, onClose, text, apply }) {
  const [tab, setTab] = useState('find');
  const [find, setFind] = useState('');
  const [rep, setRep] = useState('');
  const [o, setO] = useState({ cs: false, word: false, regex: false });
  const re = useMemo(() => buildRe(find, o), [find, o]);
  const count = useMemo(() => (open && tab === 'find' ? countMatches(text, re) : 0), [open, tab, text, re]);

  const run = (fn, msg) => {
    const out = fn(text);
    if (out === text) {
      toast('Nothing to change');
      return;
    }
    apply(out, msg);
    onClose();
  };

  const grid = (items) => (
    <div className="tl-grid">
      {items.map((it) => (
        <button key={it[0]} className="chip" onClick={() => run(it[2], it[1] + ' applied')}>
          {it[1]}
        </button>
      ))}
    </div>
  );

  const status = !find ? 'Type to search' : !re ? 'That pattern is not valid' : count + (count === 1 ? ' match' : ' matches');

  return (
    <Dialog open={open} title="Text tools" onClose={onClose} actions={<button className="btn ghost" onClick={onClose}>Close</button>}>
      <Segmented label="Tool" options={TABS} value={tab} onChange={setTab} />
      {tab === 'find' ? (
        <>
          <div className="tl-in">
            <input className="tf" aria-label="Find" placeholder="Find" value={find} onChange={(e) => setFind(e.target.value)} />
            <input className="tf" aria-label="Replace with" placeholder="Replace with" value={rep} onChange={(e) => setRep(e.target.value)} />
          </div>
          <div className="tl-chips">
            {FLAGS.map((f) => (
              <button key={f[0]} type="button" className="chip" aria-pressed={o[f[0]]} onClick={() => setO({ ...o, [f[0]]: !o[f[0]] })}>
                {f[1]}
              </button>
            ))}
          </div>
          <p className="tl-count" role="status">
            {status}
          </p>
          <div className="tl-row">
            <button className="btn ghost" disabled={!count} onClick={() => run((t) => replaceFirst(t, re, rep, o.regex), 'Replaced 1 match')}>
              Replace first
            </button>
            <button className="btn" disabled={!count} onClick={() => run((t) => replaceAll(t, re, rep, o.regex), 'Replaced ' + count + ' matches')}>
              Replace all
            </button>
          </div>
        </>
      ) : tab === 'case' ? (
        grid(CASES)
      ) : (
        grid(CLEANS)
      )}
    </Dialog>
  );
}
