import { Component, lazy, Suspense, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { BotanicalBorder } from './components/BotanicalBorder';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ADMIN_CREDIT } from './config/admin';
import { committees, events, getCommitteeBySlug, getEventBySlug } from './data/festData';
import { OFFICIAL_BRANDING } from './lib/branding';
import { initScrollRise } from './animations/scrollRise';
import { HomePage } from './pages/HomePage';
import { isChunkLoadError, safeReloadWithCooldown } from './utils/reloadGuard';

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
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

const BASE_TITLE = "Model Vismayam 2027 — वलय | 22nd and 23rd January 2027";
const DEFAULT_DESC =
  "The World Beyond Imagination · Explore 25 inter-collegiate competitions across 15 committees at KSD's Model College (Empowered Autonomous), Dombivli East.";
const SITE_ORIGIN = OFFICIAL_BRANDING.socials.website.replace(/\/+$/, '');

interface RouteMeta {
  title: string;
  description: string;
  canonicalPath: string;
  isNotFound: boolean;
  noIndex?: boolean;
}

function normalizeSlug(raw: string): string {
  const trimmed = raw.replace(/\/+$/, '');
  try {
    return decodeURIComponent(trimmed);
  } catch {
    return trimmed;
  }
}

function resolveRouteMeta(rawPathname: string): RouteMeta {
  const pathname = rawPathname.length > 1 ? rawPathname.replace(/\/+$/, '') : rawPathname;
  if (pathname === '/') {
    return { title: BASE_TITLE, description: DEFAULT_DESC, canonicalPath: '/', isNotFound: false };
  }
  if (pathname === '/events') {
    return {
      title: `All Competitions · ${BASE_TITLE}`,
      description: `Browse all ${events.length} inter-collegiate competitions across ${committees.length} committees at Model Vismayam 2027, KSD's Model College, Dombivli East.`,
      canonicalPath: '/events',
      isNotFound: false,
    };
  }
  if (pathname === '/committees') {
    return {
      title: `Committees & Realms · ${BASE_TITLE}`,
      description: `Explore all ${committees.length} student-led committees and academic forums curating Model Vismayam 2027 — वलय at Model College, Dombivli East.`,
      canonicalPath: '/committees',
      isNotFound: false,
    };
  }
  if (pathname === '/schedule') {
    return {
      title: `Schedule & Clash Checker · ${BASE_TITLE}`,
      description:
        'Plan Day 1 (22 Jan 2027) and Day 2 (23 Jan 2027) at Model Vismayam 2027 with live timing clash detection and offline .ics calendar export.',
      canonicalPath: '/schedule',
      isNotFound: false,
    };
  }
  if (pathname === '/rules') {
    return {
      title: `Rules & Awards · ${BASE_TITLE}`,
      description:
        'Official participant eligibility, ID card verification, registration fees, judging rules, and Best College / Best Contingent award criteria for Model Vismayam 2027.',
      canonicalPath: '/rules',
      isNotFound: false,
    };
  }
  if (pathname === '/faq') {
    return {
      title: `Participant FAQs · ${BASE_TITLE}`,
      description:
        'Answers on registration, squad fees, clash checking, college ID requirements, and campus reporting for Model Vismayam 2027.',
      canonicalPath: '/faq',
      isNotFound: false,
    };
  }
  if (pathname === '/gallery' || pathname === '/archive') {
    return {
      title: `Legacy & Visual Archive · ${BASE_TITLE}`,
      description:
        "Highlights, official posters, and visual legacy from Model Vismayam at KSD's Model College (Empowered Autonomous), Dombivli East.",
      canonicalPath: '/gallery',
      isNotFound: false,
    };
  }
  if (pathname === '/contact') {
    return {
      title: `Campus Directions & Contact · ${BASE_TITLE}`,
      description:
        "Campus address, Central Line Dombivli East transit directions, map, and Fest Core Council contacts for Model Vismayam 2027 at KSD's Model College.",
      canonicalPath: '/contact',
      isNotFound: false,
    };
  }
  if (pathname === '/admin') {
    return {
      title: `Admin · ${BASE_TITLE}`,
      description: DEFAULT_DESC,
      canonicalPath: '/admin',
      isNotFound: false,
      noIndex: true,
    };
  }
  if (pathname.startsWith('/events/')) {
    const slug = normalizeSlug(pathname.slice('/events/'.length));
    const evt = getEventBySlug(slug);
    return evt
      ? {
          title: `${evt.title} · ${BASE_TITLE}`,
          description: evt.description.slice(0, 160),
          canonicalPath: `/events/${evt.slug}`,
          isNotFound: false,
        }
      : {
          title: `Competition Not Found · ${BASE_TITLE}`,
          description: DEFAULT_DESC,
          canonicalPath: pathname,
          isNotFound: true,
        };
  }
  if (pathname.startsWith('/committees/')) {
    const slug = normalizeSlug(pathname.slice('/committees/'.length));
    const comm = getCommitteeBySlug(slug);
    return comm
      ? {
          title: `${comm.name} · ${BASE_TITLE}`,
          description: (comm.description || comm.tagline || DEFAULT_DESC).slice(0, 160),
          canonicalPath: `/committees/${comm.slug}`,
          isNotFound: false,
        }
      : {
          title: `Committee Not Found · ${BASE_TITLE}`,
          description: DEFAULT_DESC,
          canonicalPath: pathname,
          isNotFound: true,
        };
  }
  return {
    title: `Page Not Found · ${BASE_TITLE}`,
    description: DEFAULT_DESC,
    canonicalPath: pathname,
    isNotFound: true,
  };
}

function setMetaTag(attrName: 'name' | 'property', attrValue: string, content: string): void {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function RouteMetaAndScroll() {
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    const meta = resolveRouteMeta(pathname);
    const normalizedCanonicalPath = meta.canonicalPath.replace(/\/+$/, '');
    const canonicalUrl =
      normalizedCanonicalPath === '' || normalizedCanonicalPath === '/'
        ? `${SITE_ORIGIN}/`
        : `${SITE_ORIGIN}${normalizedCanonicalPath}/`;

    document.title = meta.title;
    setMetaTag('name', 'description', meta.description);
    setMetaTag('property', 'og:title', meta.title);
    setMetaTag('property', 'og:description', meta.description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('name', 'twitter:title', meta.title);
    setMetaTag('name', 'twitter:description', meta.description);

    let canonicalLink = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    const existingRobots = document.head.querySelector('meta[name="robots"]');
    if (meta.noIndex) {
      setMetaTag('name', 'robots', 'noindex, nofollow');
    } else if (meta.isNotFound) {
      setMetaTag('name', 'robots', 'noindex, follow');
    } else if (existingRobots) {
      existingRobots.remove();
    }

    window.scrollTo(0, 0);

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setAnnouncement(`Navigated to ${meta.title}`);
    const main = document.getElementById('main-content');
    if (main) {
      main.focus({ preventScroll: true });
    }
  }, [pathname]);

  useEffect(() => initScrollRise(), [pathname]);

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
    if (isChunkLoadError(error)) {
      safeReloadWithCooldown();
    }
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
          fetchPriority="low"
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
              <Route path="/archive" element={<Navigate to="/gallery/" replace />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/admin" element={<AdminPage />} />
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
