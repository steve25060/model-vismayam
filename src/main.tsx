import { Component, StrictMode, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import './index.css';

// Clean up legacy 30-day CacheFirst media cache from earlier deploys
if ('caches' in window) {
  void caches.delete('vismayam-media-v1').catch(() => {});
}

const UPDATE_CHECK_COOLDOWN_MS = 60_000;
const RELOAD_CIRCUIT_BREAKER_MS = 30_000;
const SW_RELOAD_TS_KEY = 'vismayam_sw_last_reload_ts';

let lastUpdateCheck = 0;
let swListenersController: AbortController | null = null;

function safeReloadWithCooldown(): void {
  const now = Date.now();
  try {
    const lastReload = Number(window.sessionStorage.getItem(SW_RELOAD_TS_KEY) || '0');
    if (Number.isFinite(lastReload) && now - lastReload < RELOAD_CIRCUIT_BREAKER_MS) {
      return;
    }
    window.sessionStorage.setItem(SW_RELOAD_TS_KEY, String(now));
  } catch {
    // Proceed if sessionStorage is unavailable in restricted contexts
  }
  window.location.reload();
}

// Check for new deployments when a returning visitor refocuses the tab or reconnects
registerSW({
  immediate: true,
  onNeedReload() {
    safeReloadWithCooldown();
  },
  onRegisteredSW(_swUrl, registration) {
    if (!registration) return;

    swListenersController?.abort();
    swListenersController = new AbortController();
    const { signal } = swListenersController;

    const checkForUpdate = () => {
      if (navigator.onLine === false) return;
      const now = Date.now();
      if (now - lastUpdateCheck < UPDATE_CHECK_COOLDOWN_MS) return;
      lastUpdateCheck = now;
      void registration.update().catch(() => {});
    };

    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.visibilityState === 'visible') {
          checkForUpdate();
        }
      },
      { signal },
    );

    window.addEventListener('online', checkForUpdate, { signal });
  },
});

class RootErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('[RootErrorBoundary]', error, info.componentStack);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
          <h1 className="font-display text-2xl font-extrabold text-navy">
            Something Went Wrong
          </h1>
          <p className="mt-2 text-sm text-navy/80">
            The portal encountered an unexpected error. Please reload the page to continue.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex min-h-[44px] items-center rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated hover:bg-navy-hover"
          >
            Reload Page
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </StrictMode>,
);
