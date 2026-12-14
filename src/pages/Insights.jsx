import { useMemo, useState } from 'react';
import { Copy } from 'lucide-react';
import '../styles/insights.css';
import AnimatedNumber from '../components/AnimatedNumber.jsx';
import Segmented from '../components/Segmented.jsx';
import NumberField from '../components/NumberField.jsx';
import { Bar } from '../components/Charts.jsx';
import { useStore } from '../lib/store.js';
import { settingsStore } from '../lib/settings.js';
import { textStore, goalStore } from '../lib/docs.js';
import { useAnalysis } from '../lib/useAnalysis.js';
import { formatDuration } from '../lib/analyze.js';
import { readability, LIMIT } from '../lib/readability.js';
import { toast } from '../lib/toast.js';

const PHRASES = [
  { value: 1, label: 'Words' },
  { value: 2, label: 'Pairs' },
  { value: 3, label: 'Triples' },
];

function goalBar(label, unit, now, goal) {
  const hint = !goal ? 'Set a goal below' : now >= goal ? 'Goal reached' : goal - now + ' ' + unit + ' to go';
  return <Bar label={label} value={goal ? now + ' / ' + goal : 'Not set'} pct={goal ? now / goal : 0} hint={hint} />;
}

export default function Insights() {
  const s = useStore(settingsStore);
  const { text } = useStore(textStore);
  const goals = useStore(goalStore);
  const [n, setN] = useState(1);
  const { stats, kw, busy } = useAnalysis(text, s, n);
  const rd = useMemo(() => readability(text), [text]);
  const tiles = [
    ['Words', stats.words, 0],
    ['Characters', stats.chars, 0],
    ['Sentences', stats.sentences, 0],
    ['Paragraphs', stats.paragraphs, 0],
    ['Unique words', stats.unique, 0],
    ['Lines', stats.lines, 0],
    ['Avg word length', stats.avgWordLen, 1],
    ['Words per sentence', stats.wordsPerSentence, 1],
  ];
  const top = kw.length ? kw[0].count : 1;

  const copyList = async () => {
    const rows = kw.map((k) => k.term + '\t' + k.count + '\t' + k.pct + '%').join('\n');
    try {
      await navigator.clipboard.writeText(rows);
      toast('Keyword list copied');
    } catch (e) {
      toast('Copy failed');
    }
  };

  return (
    <main className="page">
      <p className="eyebrow">Insights</p>
      <h1 className="display">Your text, measured</h1>
      {!stats.words ? <p className="ins-empty">Write or paste text in the Editor to see insights.</p> : null}
      {busy ? <p className="ins-empty">Analyzing a long text</p> : null}
      <div className="tiles">
        {tiles.map((t) => (
          <div className="tile" key={t[0]}>
            <b>
              <AnimatedNumber value={t[1]} decimals={t[2]} />
            </b>
            <span>{t[0]}</span>
          </div>
        ))}
      </div>

      <section className="card ins">
        <h2>Time and size</h2>
        <div className="row"><span>Reading time</span><span>{formatDuration(stats.readSec)}</span></div>
        <div className="row"><span>Speaking time</span><span>{formatDuration(stats.speakSec)}</span></div>
        <div className="row"><span>Longest word</span><span className="ins-long">{stats.longest || 'None'}</span></div>
        <div className="row"><span>Size</span><span>{stats.bytes.toLocaleString()} bytes</span></div>
      </section>

      <section className="card ins">
        <h2>Writing goals</h2>
        {goalBar('Word goal', 'words', stats.words, goals.words)}
        {goalBar('Character goal', 'characters', stats.chars, goals.chars)}
        <NumberField label="Word goal" value={goals.words} step={100} onChange={(v) => goalStore.set({ ...goals, words: v }, 300)} />
        <NumberField label="Character goal" value={goals.chars} step={500} onChange={(v) => goalStore.set({ ...goals, chars: v }, 300)} />
      </section>

      <section className="card ins">
        <h2>Readability</h2>
        {rd ? (
          <>
            <div className="ins-score">
              <b>
                <AnimatedNumber value={rd.ease} decimals={1} />
              </b>
              <span>{rd.label}</span>
            </div>
            <Bar label="Reading ease" value={rd.ease + ' / 100'} pct={rd.ease / 100} hint={'Grade level ' + rd.grade + ', ' + rd.sentences + ' sentences'} />
            {rd.sampled ? <p className="ins-note">Scored on the first {LIMIT.toLocaleString()} characters.</p> : null}
          </>
        ) : (
          <p className="ins-note">Scores need English text.</p>
        )}
      </section>

      <section className="card ins">
        <div className="ins-head">
          <h2>Keywords</h2>
          <button className="btn ghost" onClick={copyList} disabled={!kw.length}>
            <Copy size={16} aria-hidden="true" /> Copy
          </button>
        </div>
        <Segmented label="Keyword length" options={PHRASES} value={n} onChange={setN} />
        {kw.length ? (
          kw.map((k) => <Bar key={k.term} label={k.term} value={k.count + ' (' + k.pct + '%)'} pct={k.count / top} />)
        ) : (
          <p className="ins-note">No repeated terms yet.</p>
        )}
      </section>
    </main>
  );
}
