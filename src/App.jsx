import './lib/issues.js';
import { Suspense, lazy, useEffect } from 'react';
import './styles/shell.css';
import Skeleton from './components/Skeleton.jsx';
import BottomNav from './components/BottomNav.jsx';
import ToastHost from './components/ToastHost.jsx';
import PwaBar from './components/PwaBar.jsx';
import { PAGES } from './pages/registry.js';
import { useRoute } from './lib/nav.js';
import { useStore } from './lib/store.js';
import { settingsStore } from './lib/settings.js';
import { applyPrefs } from './lib/theme.js';

const loaded = {};
const view = (p) => loaded[p.id] || (loaded[p.id] = lazy(p.load));

export default function App() {
  const s = useStore(settingsStore);
  const route = useRoute();
  const page = PAGES.find((p) => p.id === route) || PAGES[0];
  const Page = view(page);

  useEffect(() => {
    const apply = () => applyPrefs({ theme: s.theme, accent: s.accent });
    apply();
    document.documentElement.dataset.motion = s.motion;
    if (s.theme !== 'auto') return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [s.theme, s.accent, s.motion]);

  return (
    <div className="shell">
      <Suspense fallback={<Skeleton />}>
        <Page key={page.id} />
      </Suspense>
      <BottomNav active={page.id} />
      <PwaBar />
      <ToastHost />
    </div>
  );
}
