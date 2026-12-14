import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource-variable/fraunces';
import './styles/base.css';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { installRestrictions } from './lib/restrictions.js';
import { loadPrefs, applyPrefs } from './lib/theme.js';

applyPrefs(loadPrefs());
installRestrictions();

window.addEventListener('vite:preloadError', () => {
  try {
    const last = Number(sessionStorage.getItem('sys7:reload') || 0);
    if (Date.now() - last < 10000) return;
    sessionStorage.setItem('sys7:reload', String(Date.now()));
  } catch (e) {
    // storage blocked, reload once anyway
  }
  window.location.reload();
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
