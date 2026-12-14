import { useState } from 'react';
import { Download, RefreshCw, X } from 'lucide-react';
import '../styles/pwa.css';
import { usePwa } from '../lib/pwa.js';

export default function PwaBar() {
  const p = usePwa();
  const [hide, setHide] = useState(false);
  if (!p.hasUpdate && (!p.canInstall || hide)) return null;
  return (
    <div className="pwa" role="status">
      {p.hasUpdate ? (
        <>
          <span>A new version is ready</span>
          <button onClick={p.update}>
            <RefreshCw size={16} aria-hidden="true" /> Refresh
          </button>
        </>
      ) : (
        <>
          <span>Use Wordz like an app</span>
          <button onClick={p.install}>
            <Download size={16} aria-hidden="true" /> Install
          </button>
          <button className="pwa-x" aria-label="Dismiss" onClick={() => setHide(true)}>
            <X size={16} aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
