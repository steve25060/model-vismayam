import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import './index.css';

// Clean up legacy 30-day CacheFirst media cache from earlier deploys
if ('caches' in window) {
  void caches.delete('vismayam-media-v1').catch(() => {});
}

let isReloading = false;
let lastUpdateCheck = 0;
const UPDATE_CHECK_COOLDOWN_MS = 60_000;

// Check for new deployments immediately on load and whenever a returning visitor refocuses the tab
registerSW({
  immediate: true,
  onNeedReload() {
    if (isReloading) return;
    isReloading = true;
    window.location.reload();
  },
  onRegisteredSW(_swUrl, registration) {
    if (!registration) return;

    const checkForUpdate = () => {
      if (navigator.onLine === false) return;
      const now = Date.now();
      if (now - lastUpdateCheck < UPDATE_CHECK_COOLDOWN_MS) return;
      lastUpdateCheck = now;
      void registration.update().catch(() => {});
    };

    checkForUpdate();

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        checkForUpdate();
      }
    });

    window.addEventListener('online', checkForUpdate);
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
