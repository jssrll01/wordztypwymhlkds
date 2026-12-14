import { useEffect, useState } from 'react';

export function usePwa() {
  const [evt, setEvt] = useState(null);
  const [waiting, setWaiting] = useState(null);

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setEvt(e);
    };
    const onDone = () => setEvt(null);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onDone);
    let timer = 0;
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          const ready = (sw) => {
            if (sw.state === 'installed' && navigator.serviceWorker.controller) setWaiting(sw);
          };
          if (reg.waiting && navigator.serviceWorker.controller) setWaiting(reg.waiting);
          reg.addEventListener('updatefound', () => {
            const sw = reg.installing;
            if (sw) sw.addEventListener('statechange', () => ready(sw));
          });
          timer = setInterval(() => reg.update().catch(() => {}), 3600000);
        })
        .catch(() => {});
    }
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onDone);
      clearInterval(timer);
    };
  }, []);

  const install = async () => {
    if (!evt) return;
    evt.prompt();
    try {
      await evt.userChoice;
    } catch (e) {
      // dismissed
    }
    setEvt(null);
  };
  const update = () => {
    if (!waiting) return;
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
    waiting.postMessage('SKIP_WAITING');
  };
  return { canInstall: !!evt, install, hasUpdate: !!waiting, update };
}
