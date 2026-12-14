import { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import '../styles/settings.css';
import Dialog from '../components/Dialog.jsx';
import Segmented from '../components/Segmented.jsx';
import Select from '../components/Select.jsx';
import Slider from '../components/Slider.jsx';
import Toggle from '../components/Toggle.jsx';
import { Bar } from '../components/Charts.jsx';
import { useStore } from '../lib/store.js';
import { settingsStore, setSetting, DEFAULTS } from '../lib/settings.js';
import { ACCENTS } from '../lib/theme.js';
import { usage, isPersistent } from '../lib/storage.js';
import { toast } from '../lib/toast.js';
import DataPanel from '../components/DataPanel.jsx';

const THEMES = [{ value: 'auto', label: 'Auto' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'sepia', label: 'Sepia' }];
const FONTS = [{ value: 'serif', label: 'Serif' }, { value: 'sans', label: 'Sans' }];
const WIDTHS = [{ value: 'narrow', label: 'Narrow' }, { value: 'medium', label: 'Medium' }, { value: 'wide', label: 'Wide' }];
const MINLEN = [1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: n === 1 ? '1 letter' : n + ' letters' }));
const TOPN = [5, 10, 20, 30, 50].map((n) => ({ value: n, label: 'Top ' + n }));

function Row({ label, stack, children }) {
  return (
    <div className={'set-row' + (stack ? ' stack' : '')}>
      <span>{label}</span>
      {children}
    </div>
  );
}

export default function Settings() {
  const s = useStore(settingsStore);
  const [reset, setReset] = useState(false);
  const set = setSetting;
  const u = usage();

  return (
    <main className="page">
      <p className="eyebrow">Settings</p>
      <h1 className="display">Make it yours</h1>

      <section className="card set">
        <h2>Appearance</h2>
        <Row label="Theme" stack>
          <Segmented label="Theme" options={THEMES} value={s.theme} onChange={(v) => set('theme', v)} />
        </Row>
        <Row label="Accent color" stack>
          <div className="sw-wrap" role="radiogroup" aria-label="Accent color">
            {ACCENTS.map((a) => (
              <button key={a} type="button" role="radio" aria-checked={s.accent === a} aria-label={a} data-accent={a} className="sw" onClick={() => set('accent', a)}>
                {s.accent === a ? <Check size={16} aria-hidden="true" /> : null}
              </button>
            ))}
          </div>
        </Row>
        <Row label="Writing font" stack>
          <Segmented label="Writing font" options={FONTS} value={s.font} onChange={(v) => set('font', v)} />
        </Row>
        <Slider label="Text size" value={s.size} min={14} max={28} onChange={(v) => set('size', v)} format={(v) => v + ' px'} />
        <Slider label="Line spacing" value={s.leading} min={1.3} max={2.2} step={0.1} onChange={(v) => set('leading', v)} format={(v) => v.toFixed(1)} />
        <Row label="Editor width" stack>
          <Segmented label="Editor width" options={WIDTHS} value={s.width} onChange={(v) => set('width', v)} />
        </Row>
        <Row label="Reduce motion">
          <Toggle label="Reduce motion" checked={s.motion === 'reduced'} onChange={(v) => set('motion', v ? 'reduced' : 'auto')} />
        </Row>
      </section>

      <section className="card set">
        <h2>Writing</h2>
        <Row label="Spell check">
          <Toggle label="Spell check" checked={s.spell} onChange={(v) => set('spell', v)} />
        </Row>
        <Slider label="Autosave delay" value={s.delay} min={200} max={5000} step={100} onChange={(v) => set('delay', v)} format={(v) => v + ' ms'} />
        <Slider label="Reading speed" value={s.wpm} min={100} max={500} step={10} onChange={(v) => set('wpm', v)} format={(v) => v + ' wpm'} />
        <Slider label="Speaking speed" value={s.speakWpm} min={80} max={250} step={10} onChange={(v) => set('speakWpm', v)} format={(v) => v + ' wpm'} />
      </section>

      <section className="card set">
        <h2>Keywords</h2>
        <Row label="Ignore common words">
          <Toggle label="Ignore common words" checked={s.stop} onChange={(v) => set('stop', v)} />
        </Row>
        <Row label="Minimum length">
          <Select label="Minimum keyword length" options={MINLEN} value={s.minLen} onChange={(v) => set('minLen', v)} />
        </Row>
        <Row label="Keywords shown">
          <Select label="Keywords shown" options={TOPN} value={s.topN} onChange={(v) => set('topN', v)} />
        </Row>
      </section>

      <section className="card set">
        <h2>Storage</h2>
        <Bar
          label="Used on this device"
          value={(u.bytes / 1024).toFixed(1) + ' KB of 5 MB'}
          pct={u.bytes / u.limit}
          hint={isPersistent() ? 'Saved in this browser' : 'Browser storage is unavailable, changes last for this session'}
        />
        <Row label="Settings">
          <button className="btn ghost" onClick={() => setReset(true)}>
            <RotateCcw size={16} aria-hidden="true" /> Reset
          </button>
        </Row>
      </section>
      <DataPanel />
      <Dialog
        open={reset}
        title="Reset settings"
        onClose={() => setReset(false)}
        actions={
          <>
            <button className="btn ghost" onClick={() => setReset(false)}>
              Cancel
            </button>
            <button
              className="btn"
              onClick={() => {
                settingsStore.set({ ...DEFAULTS }, 200);
                setReset(false);
                toast('Settings reset');
              }}
            >
              Reset
            </button>
          </>
        }
      >
        All settings go back to their defaults. Your texts are not touched.
      </Dialog>
    </main>
  );
}
