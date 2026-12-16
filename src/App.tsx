import { Component, lazy, Suspense, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { BotanicalBorder } from './components/BotanicalBorder';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ADMIN_CREDIT } from './config/admin';
import { getCommitteeBySlug, getEventBySlug } from './data/festData';
import { HomePage } from './pages/HomePage';

const EventsPage = lazy(() =>
  import('./pages/EventsPage').then((m) => ({ default: m.EventsPage })),
);
const EventDetailPage = lazy(() =>
  import('./pages/EventDetailPage').then((m) => ({ default: m.EventDetailPage })),
);
const CommitteesPage = lazy(() =>
  import('./pages/CommitteesPage').then((m) => ({ default: m.CommitteesPage })),
);
const CommitteeDetailPage = lazy(() =>
  import('./pages/CommitteeDetailPage').then((m) => ({ default: m.CommitteeDetailPage })),
);
const SchedulePage = lazy(() =>
  import('./pages/SchedulePage').then((m) => ({ default: m.SchedulePage })),
);
const RulesPage = lazy(() =>
  import('./pages/RulesPage').then((m) => ({ default: m.RulesPage })),
);
const FaqPage = lazy(() =>
  import('./pages/FaqPage').then((m) => ({ default: m.FaqPage })),
);
const GalleryPage = lazy(() =>
  import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage })),
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

const BASE_TITLE = "Model Vismayam 2027 — वलय | KSD's Model College";

function normalizeSlug(raw: string): string {
  const trimmed = raw.replace(/\/+$/, '');
  try {
    return decodeURIComponent(trimmed);
  } catch {
    return trimmed;
  }
}

function resolveRouteTitle(rawPathname: string): string {
  const pathname = rawPathname.length > 1 ? rawPathname.replace(/\/+$/, '') : rawPathname;
  if (pathname === '/') return BASE_TITLE;
  if (pathname === '/events') return `All Competitions · ${BASE_TITLE}`;
  if (pathname === '/committees') return `Committees & Realms · ${BASE_TITLE}`;
  if (pathname === '/schedule') return `Schedule & Clash Checker · ${BASE_TITLE}`;
  if (pathname === '/rules') return `General Rules · ${BASE_TITLE}`;
  if (pathname === '/faq') return `Participant FAQs · ${BASE_TITLE}`;
  if (pathname === '/gallery' || pathname === '/archive') {
    return `Legacy & Visual Archive · ${BASE_TITLE}`;
  }
  if (pathname === '/contact') return `Campus Directions & Contact · ${BASE_TITLE}`;
  if (pathname.startsWith('/events/')) {
    const evt = getEventBySlug(normalizeSlug(pathname.slice('/events/'.length)));
    return evt ? `${evt.title} · ${BASE_TITLE}` : `Competition Not Found · ${BASE_TITLE}`;
  }
  if (pathname.startsWith('/committees/')) {
    const comm = getCommitteeBySlug(normalizeSlug(pathname.slice('/committees/'.length)));
    return comm ? `${comm.name} · ${BASE_TITLE}` : `Committee Not Found · ${BASE_TITLE}`;
  }
  return `Page Not Found · ${BASE_TITLE}`;
}

function RouteMetaAndScroll() {
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    const nextTitle = resolveRouteTitle(pathname);
    document.title = nextTitle;
    window.scrollTo(0, 0);

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setAnnouncement(`Navigated to ${nextTitle}`);
    const main = document.getElementById('main-content');
    if (main) {
      main.focus({ preventScroll: true });
    }
  }, [pathname]);

  return (
    <div className="sr-only" aria-live="polite" aria-atomic="true">
      {announcement}
    </div>
  );
}

class RouteErrorBoundary extends Component<
  { children: ReactNode; resetKey: string },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; resetKey: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('[RouteErrorBoundary]', error, info.componentStack);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center"
        >
          <h1 className="font-display text-2xl font-extrabold text-navy">
            Could Not Load This Page
          </h1>
          <p className="mt-2 text-sm text-navy/80">
            Your connection may have dropped while loading this section. Retry or return home.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-[44px] items-center rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated hover:bg-navy-hover"
            >
              Reload Page
            </button>
            <Link
              to="/"
              onClick={() => this.setState({ hasError: false })}
              className="inline-flex min-h-[44px] items-center rounded-xl border border-gold bg-parchment-elevated px-5 py-2.5 text-sm font-semibold text-navy"
            >
              Back to Home
            </Link>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

function AppShell() {
  const { pathname } = useLocation();
  return (
    <>
      {/* Continuous Golden Sandstone Parchment Canvas matching across every page on the website (zero blend overhead) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#D0AB75]"
      >
        <img
          src={`${import.meta.env.BASE_URL}art/hero-parchment.webp`}
          alt=""
          decoding="async"
          className="h-full w-full object-cover opacity-[0.16]"
        />
      </div>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-xl focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-parchment-elevated focus:shadow-lg"
      >
        Skip to main content
      </a>
      <RouteMetaAndScroll />
      {pathname !== '/' && <BotanicalBorder variant="ambient" />}
      <div hidden aria-hidden="true" data-admin-credit={ADMIN_CREDIT}>
        {ADMIN_CREDIT}
      </div>
      <Navbar />
      <div className="relative z-10 flex flex-1 flex-col">
        <RouteErrorBoundary resetKey={pathname}>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/events/:slug" element={<EventDetailPage />} />
              <Route path="/committees" element={<CommitteesPage />} />
              <Route path="/committees/:slug" element={<CommitteeDetailPage />} />
              <Route path="/schedule" element={<SchedulePage />} />
              <Route path="/rules" element={<RulesPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/archive" element={<GalleryPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </RouteErrorBoundary>
      </div>
      <Footer />
    </>
  );
}

function RouteFallback() {
  return (
    <div
      id="main-content"
      tabIndex={-1}
      role="status"
      aria-live="polite"
      className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center px-4"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-gold border-t-navy motion-reduce:animate-none" />
      <span className="sr-only">Loading page content</span>
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppShell />
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
