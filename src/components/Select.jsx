import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import '../styles/inputs.css';

export default function Select({ options, value, onChange, label }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const [up, setUp] = useState(false);
  const root = useRef(null);
  const idx = Math.max(0, options.findIndex((o) => o.value === value));

  useEffect(() => {
    if (!open) return undefined;
    const off = (e) => {
      if (root.current && !root.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', off);
    return () => document.removeEventListener('pointerdown', off);
  }, [open]);

  const show = () => {
    const r = root.current.getBoundingClientRect();
    setUp(window.innerHeight - r.bottom < 280);
    setHi(idx);
    setOpen(true);
  };
  const pick = (o) => {
    onChange(o.value);
    setOpen(false);
  };
  const key = (e) => {
    if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (open) setHi((hi + 1) % options.length);
      else show();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (open) setHi((hi + options.length - 1) % options.length);
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      pick(options[hi]);
    }
  };

  return (
    <div className={'sel' + (up ? ' sel-up' : '')} ref={root}>
      <button type="button" className="sel-btn" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={() => (open ? setOpen(false) : show())} onKeyDown={key}>
        <span>{options[idx].label}</span>
        <ChevronDown size={18} aria-hidden="true" />
      </button>
      {open ? (
        <ul className="sel-list" role="listbox" aria-label={label}>
          {options.map((o, i) => (
            <li
              key={String(o.value)}
              role="option"
              aria-selected={o.value === value}
              className={i === hi ? 'on' : ''}
              onPointerDown={(e) => {
                e.preventDefault();
                pick(o);
              }}
            >
              {o.label}
              {o.value === value ? <Check size={16} aria-hidden="true" /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
