import { useRef } from 'react';
import '../styles/inputs.css';

export default function Slider({ value, min, max, step = 1, onChange, label, format }) {
  const ref = useRef(null);
  const pct = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const snap = (v) => {
    const s = Math.round((v - min) / step) * step + min;
    return Math.max(min, Math.min(max, Math.round(s * 1000) / 1000));
  };
  const fromX = (x) => {
    const r = ref.current.getBoundingClientRect();
    return snap(min + ((x - r.left) / r.width) * (max - min));
  };
  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    onChange(fromX(e.clientX));
  };
  const move = (e) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) onChange(fromX(e.clientX));
  };
  const key = (e) => {
    const d = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step, PageUp: step * 10, PageDown: -step * 10 }[e.key];
    if (d) {
      e.preventDefault();
      onChange(snap(value + d));
    } else if (e.key === 'Home') onChange(min);
    else if (e.key === 'End') onChange(max);
  };
  return (
    <div className="sl">
      <div className="sl-top">
        <span>{label}</span>
        <b>{format ? format(value) : value}</b>
      </div>
      <div
        className="sl-track"
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onPointerDown={down}
        onPointerMove={move}
        onKeyDown={key}
      >
        <i style={{ transform: 'scaleX(' + pct + ')' }} />
        <u style={{ left: pct * 100 + '%' }} />
      </div>
    </div>
  );
}
