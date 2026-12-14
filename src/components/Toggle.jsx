import '../styles/inputs.css';

export default function Toggle({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className="tg" onClick={() => onChange(!checked)}>
      <i />
    </button>
  );
}
