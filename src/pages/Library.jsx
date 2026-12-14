import { useMemo, useState } from 'react';
import { FolderOpen, PencilLine, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import '../styles/library.css';
import Dialog from '../components/Dialog.jsx';
import Segmented from '../components/Segmented.jsx';
import { useStore } from '../lib/store.js';
import { textStore, activeStore, draftStore, histStore, setText, addSnapshot, removeSnapshot, clearHistory, renameDraft, deleteDraft } from '../lib/docs.js';
import { analyze } from '../lib/analyze.js';
import { go } from '../lib/nav.js';
import { toast } from '../lib/toast.js';

const TABS = [{ value: 'drafts', label: 'Drafts' }, { value: 'history', label: 'History' }];
const when = (t) => new Date(t).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const quick = (t) => (t.length > 20000 ? { words: (t.match(/\S+/g) || []).length, chars: t.length } : analyze(t));

function stash(text, label) {
  if (!text.trim()) return;
  const r = quick(text);
  addSnapshot(text, label, r.words, r.chars);
}

export default function Library() {
  const { text } = useStore(textStore);
  const active = useStore(activeStore);
  const drafts = useStore(draftStore);
  const hist = useStore(histStore);
  const [tab, setTab] = useState('drafts');
  const [q, setQ] = useState('');
  const [dlg, setDlg] = useState(null);

  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    return k ? drafts.filter((d) => d.title.toLowerCase().includes(k) || d.text.toLowerCase().includes(k)) : drafts;
  }, [drafts, q]);

  const load = (t, id, label) => {
    stash(text, label);
    setText(t, 0);
    activeStore.set({ id }, 150);
    go('editor');
  };
  const fresh = () => {
    stash(text, 'Before new text');
    setText('', 0);
    activeStore.set({ id: '' }, 150);
    go('editor');
    toast('New text started');
  };
  const dropDraft = (d) => {
    deleteDraft(d.id);
    toast('Draft deleted', { action: { label: 'Undo', fn: () => draftStore.set((l) => [d, ...l], 150) }, ms: 8000 });
  };
  const dropSnap = (h) => {
    removeSnapshot(h.id);
    toast('Snapshot deleted', { action: { label: 'Undo', fn: () => histStore.set((l) => [h, ...l].sort((x, y) => y.at - x.at), 150) }, ms: 8000 });
  };
  const submit = () => {
    if (dlg.kind === 'rename') renameDraft(dlg.id, dlg.value);
    else {
      clearHistory();
      toast('History cleared');
    }
    setDlg(null);
  };
  const rename = dlg && dlg.kind === 'rename';

  return (
    <main className="page">
      <p className="eyebrow">Library</p>
      <h1 className="display">Drafts and history</h1>
      <div className="lib-bar">
        <Segmented label="Library section" options={TABS} value={tab} onChange={setTab} />
        {tab === 'drafts' ? (
          <div className="lib-search">
            <Search size={18} aria-hidden="true" />
            <input className="tf" aria-label="Search drafts" placeholder="Search drafts" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        ) : null}
        <div className="lib-row">
          <button className="btn ghost" onClick={fresh}>
            <Plus size={18} aria-hidden="true" /> New text
          </button>
          {tab === 'history' && hist.length ? (
            <button className="btn ghost" onClick={() => setDlg({ kind: 'clear' })}>
              <Trash2 size={18} aria-hidden="true" /> Clear history
            </button>
          ) : null}
        </div>
      </div>

      {tab === 'drafts' ? (
        list.length ? (
          list.map((d) => (
            <article className="lib-item card" key={d.id}>
              <div className="lib-main">
                <h3>
                  {d.title}
                  {active.id === d.id ? <em>Open</em> : null}
                </h3>
                <p>{d.text.slice(0, 160)}</p>
                <small>
                  {when(d.at)}, {d.words.toLocaleString()} words, {d.chars.toLocaleString()} characters
                </small>
              </div>
              <div className="lib-act">
                <button className="ib" aria-label={'Open ' + d.title} onClick={() => load(d.text, d.id, 'Before open')}>
                  <FolderOpen size={18} aria-hidden="true" />
                </button>
                <button className="ib" aria-label={'Rename ' + d.title} onClick={() => setDlg({ kind: 'rename', id: d.id, value: d.title })}>
                  <PencilLine size={18} aria-hidden="true" />
                </button>
                <button className="ib" aria-label={'Delete ' + d.title} onClick={() => dropDraft(d)}>
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))
        ) : (
          <p className="lib-empty">{drafts.length ? 'No drafts match your search.' : 'No drafts yet. Use Save in the Editor to keep one here.'}</p>
        )
      ) : hist.length ? (
        hist.map((h) => (
          <article className="lib-item card" key={h.id}>
            <div className="lib-main">
              <h3>{h.label}</h3>
              <p>{h.text.slice(0, 160)}</p>
              <small>
                {when(h.at)}, {h.words.toLocaleString()} words, {h.chars.toLocaleString()} characters
              </small>
            </div>
            <div className="lib-act">
              <button className="ib" aria-label="Restore this snapshot" onClick={() => load(h.text, '', 'Before restore')}>
                <RotateCcw size={18} aria-hidden="true" />
              </button>
              <button className="ib" aria-label="Delete this snapshot" onClick={() => dropSnap(h)}>
                <Trash2 size={18} aria-hidden="true" />
              </button>
            </div>
          </article>
        ))
      ) : (
        <p className="lib-empty">No snapshots yet. They are saved automatically while you write.</p>
      )}

      <Dialog
        open={!!dlg}
        title={rename ? 'Rename draft' : 'Clear history'}
        onClose={() => setDlg(null)}
        actions={
          <>
            <button className="btn ghost" onClick={() => setDlg(null)}>
              Cancel
            </button>
            <button className="btn" onClick={submit}>
              {rename ? 'Save' : 'Clear all'}
            </button>
          </>
        }
      >
        {rename ? (
          <input
            className="tf"
            aria-label="Draft title"
            maxLength={80}
            value={dlg.value}
            onChange={(e) => setDlg({ ...dlg, value: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
          />
        ) : (
          'This removes every saved snapshot. Your current text stays.'
        )}
      </Dialog>
    </main>
  );
}
