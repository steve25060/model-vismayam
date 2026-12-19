import { Component, StrictMode, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { resetReloadGuard, safeReloadWithCooldown } from './utils/reloadGuard';
import './index.css';

// Activate non-render-blocking Google Fonts stylesheet without inline onload (strict CSP safe)
const googleFontsLink = document.getElementById('google-fonts-css');
if (googleFontsLink instanceof HTMLLinkElement && googleFontsLink.media !== 'all') {
  const activateFonts = () => {
    googleFontsLink.media = 'all';
  };
  if (googleFontsLink.sheet) {
    activateFonts();
  } else {
    googleFontsLink.addEventListener('load', activateFonts, { once: true });
    googleFontsLink.addEventListener('error', activateFonts, { once: true });
  }
}

// Proactively retire any legacy Service Workers and purge stale Cache Storage
if ('serviceWorker' in navigator) {
  void navigator.serviceWorker
    .getRegistrations()
    .then((registrations) =>
      Promise.allSettled(registrations.map((registration) => registration.unregister())),
    )
    .catch(() => {});
}

if ('caches' in window) {
  void caches
    .keys()
    .then((keys) => Promise.allSettled(keys.map((key) => caches.delete(key))))
    .catch(() => {});
}

// Recover automatically if an open tab requests a hashed JS/CSS chunk superseded by a newer deploy
window.addEventListener('vite:preloadError', (event) => {
  if (safeReloadWithCooldown()) {
    event.preventDefault();
  }
});

// Reset in-memory reload guard if browser restores this tab from BFCache
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    resetReloadGuard();
  }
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
