import { PAGES } from '../pages/registry.js';
import { go } from '../lib/nav.js';

export default function BottomNav({ active }) {
  const i = Math.max(0, PAGES.findIndex((p) => p.id === active));
  return (
    <nav className="bnav" aria-label="Main" style={{ '--n': PAGES.length, '--i': i }}>
      <span className="bnav-pill" aria-hidden="true" />
      {PAGES.map((p) => {
        const Icon = p.icon;
        return (
          <button key={p.id} className="bnav-item" aria-current={p.id === active ? 'page' : undefined} onClick={() => go(p.id)}>
            <Icon size={22} aria-hidden="true" />
            <span>{p.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
