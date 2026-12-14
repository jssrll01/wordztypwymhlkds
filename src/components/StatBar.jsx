import AnimatedNumber from './AnimatedNumber.jsx';
import { formatDuration } from '../lib/analyze.js';

export default function StatBar({ stats, busy }) {
  const items = [
    ['Words', stats.words],
    ['Characters', stats.chars],
    ['No spaces', stats.charsNoSpaces],
    ['Sentences', stats.sentences],
    ['Paragraphs', stats.paragraphs],
    ['Lines', stats.lines],
  ];
  return (
    <div className="stats" aria-label="Live statistics" aria-busy={busy}>
      {items.map((it) => (
        <div className="stat" key={it[0]}>
          <b>
            <AnimatedNumber value={it[1]} />
          </b>
          <span>{it[0]}</span>
        </div>
      ))}
      <div className="stat">
        <b>{formatDuration(stats.readSec)}</b>
        <span>Reading</span>
      </div>
    </div>
  );
}
