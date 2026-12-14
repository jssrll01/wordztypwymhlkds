import { useEffect, useRef, useState } from 'react';
import { Check, ClipboardPaste, Copy, LoaderCircle, Save, Trash2, TriangleAlert, Wrench } from 'lucide-react';
import '../styles/editor.css';
import StatBar from '../components/StatBar.jsx';
import { useStore, useSaveStatus } from '../lib/store.js';
import { settingsStore } from '../lib/settings.js';
import { textStore, activeStore, setText, addSnapshot, saveDraft } from '../lib/docs.js';
import { useAnalysis } from '../lib/useAnalysis.js';
import { analyze, formatDuration } from '../lib/analyze.js';
import { toast } from '../lib/toast.js';
import Tools from '../components/Tools.jsx';

const SAVE = {
  saved: [Check, 'Saved'],
  saving: [LoaderCircle, 'Saving'],
  session: [TriangleAlert, 'Session only'],
  error: [TriangleAlert, 'Not saved'],
};

async function copyText(t) {
  try {
    await navigator.clipboard.writeText(t);
    return true;
  } catch (e) {
    try {
      const a = document.createElement('textarea');
      a.value = t;
      a.style.cssText = 'position:fixed;opacity:0;top:0';
      document.body.appendChild(a);
      a.select();
      const ok = document.execCommand('copy');
      a.remove();
      return ok;
    } catch (e2) {
      return false;
    }
  }
}

export default function Editor() {
  const s = useStore(settingsStore);
  const { text } = useStore(textStore);
  const active = useStore(activeStore);
  const { stats, busy } = useAnalysis(text, s);
  const save = useSaveStatus();
  const ref = useRef(null);
  const [sel, setSel] = useState(null);
  const [tools, setTools] = useState(false);
  const lastSnap = useRef(text);
  const live = useRef({ text, stats });

  useEffect(() => {
    live.current = { text, stats };
  });

  useEffect(() => {
    const t = setInterval(() => {
      const c = live.current;
      if (c.text !== lastSnap.current && addSnapshot(c.text, 'Auto', c.stats.words, c.stats.chars)) lastSnap.current = c.text;
    }, 120000);
    return () => clearInterval(t);
  }, []);

  const onSelect = (e) => {
    const { selectionStart: a, selectionEnd: b, value } = e.target;
    if (a === b) {
      setSel(null);
      return;
    }
    const part = value.slice(a, b);
    const r = part.length > 20000 ? { words: (part.match(/\S+/g) || []).length, chars: part.length } : analyze(part);
    setSel({ words: r.words, chars: r.chars });
  };

  const copy = async () => {
    if (!text) return toast('Nothing to copy');
    return toast((await copyText(text)) ? 'Copied to clipboard' : 'Copy failed');
  };

  const paste = async () => {
    try {
      const t = await navigator.clipboard.readText();
      if (!t) return toast('Clipboard is empty');
      const el = ref.current;
      const a = el ? el.selectionStart : text.length;
      const b = el ? el.selectionEnd : text.length;
      setText(text.slice(0, a) + t + text.slice(b), s.delay);
      return toast('Pasted');
    } catch (e) {
      return toast('Paste is blocked here. Use your keyboard paste.');
    }
  };

  const keep = () => {
    if (!text.trim()) return toast('Write something first');
    const id = saveDraft('', text, stats.words, stats.chars, active.id);
    activeStore.set({ id }, 150);
    return toast(active.id ? 'Draft updated' : 'Saved to Library');
  };

  const clear = () => {
    if (!text) return toast('Nothing to clear');
    const prev = text;
    addSnapshot(prev, 'Before clear', stats.words, stats.chars);
    lastSnap.current = prev;
    setText('', 0);
    setSel(null);
    toast('Text cleared', { action: { label: 'Undo', fn: () => setText(prev, 0) }, ms: 8000 });
    if (ref.current) ref.current.focus();
    return null;
  };

  const onApply = (out, msg) => {
    addSnapshot(text, 'Before tools', stats.words, stats.chars);
    lastSnap.current = text;
    setText(out, 0);
    setSel(null);
    toast(msg, { action: { label: 'Undo', fn: () => setText(text, 0) }, ms: 8000 });
  };
  const [Icon, label] = SAVE[save.state] || SAVE.saved;
  const font = s.font === 'serif' ? 'var(--font-write)' : 'var(--font-ui)';

  return (
    <main className={'page ed ed-' + s.width}>
      <header className="ed-head">
        <div>
          <p className="eyebrow">Wordz</p>
          <h1 className="ed-title">Write</h1>
        </div>
        <span className={'pill pill-' + save.state} role="status">
          <Icon size={14} aria-hidden="true" /> {label}
        </span>
      </header>
      <StatBar stats={stats} busy={busy} />
      <section className="ed-card card">
        <textarea
          ref={ref}
          className="ed-area"
          value={text}
          onChange={(e) => setText(e.target.value, s.delay)}
          onSelect={onSelect}
          placeholder="Start writing or paste your text here"
          spellCheck={s.spell}
          aria-label="Text editor"
          style={{ fontFamily: font, fontSize: s.size, lineHeight: s.leading }}
        />
        <div className="ed-foot">
          <span>{sel ? sel.words + ' words, ' + sel.chars + ' characters selected' : 'Select text to count it'}</span>
          <span>{busy ? 'Analyzing' : 'Speaking ' + formatDuration(stats.speakSec)}</span>
        </div>
      </section>
      <div className="ed-tools">
        <button className="btn" onClick={copy}>
          <Copy size={18} aria-hidden="true" /> <span>Copy</span>
        </button>
        <button className="btn ghost" onClick={paste}>
          <ClipboardPaste size={18} aria-hidden="true" /> <span>Paste</span>
        </button>
        <button className="btn ghost" onClick={keep}>
          <Save size={18} aria-hidden="true" /> <span>Save</span>
        </button>
        <button className="btn ghost" onClick={() => setTools(true)}>
          <Wrench size={18} aria-hidden="true" /> <span>Tools</span>
        </button>
        <button className="btn ghost" onClick={clear}>
          <Trash2 size={18} aria-hidden="true" /> <span>Clear</span>
        </button>
      </div>
      <Tools open={tools} onClose={() => setTools(false)} text={text} apply={onApply} />
    </main>
  );
}
