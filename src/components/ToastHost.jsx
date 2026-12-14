import { useSyncExternalStore } from 'react';
import { X } from 'lucide-react';
import '../styles/toast.css';
import { toasts, dismiss } from '../lib/toast.js';

export default function ToastHost() {
  const list = useSyncExternalStore(toasts.subscribe, toasts.get);
  return (
    <div className="toasts" role="status" aria-live="polite">
      {list.map((t) => (
        <div className="toast" key={t.id}>
          <span>{t.message}</span>
          {t.action ? (
            <button
              className="toast-act"
              onClick={() => {
                t.action.fn();
                dismiss(t.id);
              }}
            >
              {t.action.label}
            </button>
          ) : null}
          <button className="toast-x" aria-label="Dismiss" onClick={() => dismiss(t.id)}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
