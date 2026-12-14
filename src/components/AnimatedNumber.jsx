import { useEffect, useRef, useState } from 'react';

const still = () => document.documentElement.dataset.motion === 'reduced' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function AnimatedNumber({ value, decimals = 0, ms = 420 }) {
  const [shown, setShown] = useState(0);
  const at = useRef(0);
  useEffect(() => {
    const from = at.current;
    if (still() || Math.abs(value - from) <= 2) {
      at.current = value;
      setShown(value);
      return undefined;
    }
    let raf = 0;
    let t0 = 0;
    const step = (t) => {
      if (!t0) t0 = t;
      const p = Math.min(1, (t - t0) / ms);
      const v = from + (value - from) * (1 - Math.pow(1 - p, 3));
      at.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  const n = decimals ? shown : Math.round(shown);
  return <span className="num">{n.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}</span>;
}
