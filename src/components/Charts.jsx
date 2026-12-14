import '../styles/controls.css';

export function Bar({ label, value, pct, hint }) {
  const p = Math.max(0, Math.min(1, pct || 0));
  return (
    <div className="bar">
      <div className="bar-top">
        <span>{label}</span>
        <b>{value}</b>
      </div>
      <div className="bar-track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)}>
        <i style={{ transform: 'scaleX(' + p + ')' }} />
      </div>
      {hint ? <small>{hint}</small> : null}
    </div>
  );
}
