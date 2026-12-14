import { Minus, Plus } from 'lucide-react';
import '../styles/controls.css';

export default function NumberField({ label, value, step = 100, max = 1e7, onChange }) {
  const set = (v) => onChange(Math.max(0, Math.min(max, Math.round(v) || 0)));
  return (
    <div className="nf">
      <span>{label}</span>
      <div className="nf-box">
        <button type="button" aria-label={'Decrease ' + label} onClick={() => set(value - step)}>
          <Minus size={16} aria-hidden="true" />
        </button>
        <input
          inputMode="numeric"
          aria-label={label}
          placeholder="Off"
          value={value || ''}
          onChange={(e) => set(parseInt(e.target.value.replace(/\D/g, ''), 10))}
        />
        <button type="button" aria-label={'Increase ' + label} onClick={() => set(value + step)}>
          <Plus size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
