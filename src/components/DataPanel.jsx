import { useRef, useState } from 'react';
import { Download, FileUp, Trash2 } from 'lucide-react';
import '../styles/data.css';
import Dialog from './Dialog.jsx';
import { useStore } from '../lib/store.js';
import { textStore, setText, addSnapshot } from '../lib/docs.js';
import { download, stamp, readFile } from '../lib/files.js';
import { makeBackup, parseBackup, applyBackup, wipeAll } from '../lib/backup.js';
import { toast } from '../lib/toast.js';

export default function DataPanel() {
  const { text } = useStore(textStore);
  const file = useRef(null);
  const [dlg, setDlg] = useState(null);

  const out = (ext, mime) => {
    if (!text) {
      toast('Nothing to export');
      return;
    }
    download('wordz-' + stamp() + ext, text, mime);
    toast('Exported ' + ext);
  };
  const backup = () => {
    download('wordz-backup-' + stamp() + '.json', JSON.stringify(makeBackup(), null, 2), 'application/json');
    toast('Backup saved');
  };
  const pick = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const raw = await readFile(f);
      const b = /\.json$/i.test(f.name) ? parseBackup(raw) : null;
      if (b) {
        setDlg({ kind: 'restore', b });
        return;
      }
      addSnapshot(text, 'Before import', (text.match(/\S+/g) || []).length, text.length);
      setText(raw, 0);
      toast('Imported ' + f.name);
    } catch (err) {
      toast('Could not read that file');
    }
  };
  const confirm = () => {
    if (dlg.kind === 'restore') {
      applyBackup(dlg.b);
      toast('Backup restored');
    } else {
      wipeAll();
      toast('All saved data deleted');
    }
    setDlg(null);
  };
  const restore = dlg && dlg.kind === 'restore';

  return (
    <section className="card set">
      <h2>Your data</h2>
      <div className="dt-grid">
        <button className="btn ghost" onClick={() => out('.txt', 'text/plain')}>
          <Download size={18} aria-hidden="true" /> Text (.txt)
        </button>
        <button className="btn ghost" onClick={() => out('.md', 'text/markdown')}>
          <Download size={18} aria-hidden="true" /> Markdown (.md)
        </button>
        <button className="btn ghost" onClick={backup}>
          <Download size={18} aria-hidden="true" /> Full backup
        </button>
        <button className="btn ghost" onClick={() => file.current.click()}>
          <FileUp size={18} aria-hidden="true" /> Import file
        </button>
      </div>
      <input ref={file} type="file" hidden accept=".txt,.md,.markdown,.json,text/plain,application/json" onChange={pick} />
      <button className="btn ghost dt-wipe" onClick={() => setDlg({ kind: 'wipe' })}>
        <Trash2 size={18} aria-hidden="true" /> Delete all data
      </button>
      <Dialog
        open={!!dlg}
        title={restore ? 'Restore backup' : 'Delete all data'}
        onClose={() => setDlg(null)}
        actions={
          <>
            <button className="btn ghost" onClick={() => setDlg(null)}>
              Cancel
            </button>
            <button className="btn" onClick={confirm}>
              {restore ? 'Restore' : 'Delete'}
            </button>
          </>
        }
      >
        {restore
          ? 'This replaces your current text, drafts, history, goals and settings with the backup. Export a backup first if you want to keep them.'
          : 'This permanently deletes your text, drafts, history and goals from this device. Settings stay.'}
      </Dialog>
    </section>
  );
}
