import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, CalendarCheck2, Menu, X } from 'lucide-react';
import { useSavedSchedule } from '../hooks/useSavedSchedule';
import { BrandLogo } from './BrandLogo';
import { ScrollProgressBar } from './MotionPrimitives';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/events/', label: 'Events' },
  { to: '/committees/', label: 'Committees' },
  { to: '/schedule/', label: 'Schedule' },
  { to: '/gallery/', label: 'Gallery' },
  { to: '/rules/', label: 'Rules & Awards' },
  { to: '/faq/', label: 'FAQ' },
  { to: '/contact/', label: 'Contact' },
] as const;

export function Navbar() {
  const { pathname } = useLocation();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const mobileOpen = openPath === pathname;

  const headerRef = useRef<HTMLElement | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);

  const { savedEvents, clashes } = useSavedSchedule();

  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenPath(null);
        toggleBtnRef.current?.focus();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (headerRef.current && target && !headerRef.current.contains(target)) {
        setOpenPath(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [mobileOpen]);

  const toggleMenu = () => {
    setOpenPath((prev) => (prev === pathname ? null : pathname));
  };

  const closeMenu = () => {
    setOpenPath(null);
  };

  const mobileScheduleLabel =
    clashes.length > 0
      ? `My Schedule (${savedEvents.length} saved, ${clashes.length} timing ${clashes.length === 1 ? 'clash' : 'clashes'})`
      : `My Schedule (${savedEvents.length} saved)`;

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-parchment-hairline/80 bg-[#D5B380]/[0.98] lg:bg-[#D5B380]/95 lg:backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-1.5 px-3 py-2 sm:gap-4 sm:px-6 sm:py-2.5">
        <Link
          to="/"
          className="group flex min-h-[44px] min-w-0 items-center gap-2 rounded-lg pr-0.5 transition-opacity hover:opacity-90 sm:gap-2.5 sm:pr-2"
        >
          <BrandLogo className="h-9 w-9 shrink-0 drop-shadow-sm transition-transform duration-300 motion-safe:group-hover:scale-105 sm:h-10 sm:w-10" />
          <div className="min-w-0 leading-tight">
            <span className="block whitespace-nowrap font-display text-[clamp(0.68rem,3.1vw,0.95rem)] font-bold tracking-[0.04em] text-navy sm:text-base sm:tracking-wider">
              MODEL VISMAYAM 2027
            </span>
            <span className="block whitespace-nowrap text-[clamp(0.56rem,2.35vw,0.75rem)] font-semibold tracking-[-0.01em] text-terracotta sm:tracking-normal">
              <span lang="mr" className="font-devanagari-clean">वलय</span> · The World Beyond Imagination
            </span>
          </div>
        </Link>

        <nav aria-label="Primary Navigation" className="hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-navy text-parchment-elevated shadow-sm'
                    : 'text-navy/85 hover:bg-parchment-subtle hover:text-navy'
                }`
              }
            >
              {item.label}
              {item.to === '/schedule/' && savedEvents.length > 0 && (
                <motion.span
                  key={savedEvents.length}
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                  title={clashes.length > 0 ? `${clashes.length} schedule ${clashes.length === 1 ? 'clash' : 'clashes'} detected` : `${savedEvents.length} saved ${savedEvents.length === 1 ? 'event' : 'events'}`}
                  className={`ml-1.5 inline-flex items-center justify-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-parchment-elevated ${
                    clashes.length > 0 ? 'bg-terracotta' : 'bg-gold-text'
                  }`}
                >
                  {clashes.length > 0 && <AlertTriangle className="h-3 w-3" aria-hidden="true" />}
                  {savedEvents.length}
                </motion.span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            to="/schedule/"
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-parchment-elevated transition-transform active:scale-95 sm:px-3 lg:hidden ${
              clashes.length > 0
                ? 'bg-terracotta ring-2 ring-terracotta/30 hover:bg-terracotta/90'
                : 'bg-navy hover:bg-navy-hover'
            }`}
            aria-label={mobileScheduleLabel}
          >
            <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
            <motion.span
              key={savedEvents.length}
              initial={{ scale: 0.75 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 20 }}
              className="tabular-nums"
            >
              {savedEvents.length}
            </motion.span>
          </Link>
          <button
            ref={toggleBtnRef}
            type="button"
            onClick={toggleMenu}
            aria-expanded={mobileOpen}
            aria-controls={mobileOpen ? 'mobile-nav-drawer' : undefined}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-parchment-hairline bg-parchment-card text-navy transition-transform active:scale-95 hover:bg-parchment-subtle lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-[calc(100dvh-4.25rem)] overflow-y-auto border-t border-parchment-hairline bg-parchment-card lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2 px-4 py-3">
              {NAV_LINKS.map((item, idx) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03, duration: 0.2 }}
                >
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      `flex min-h-[44px] items-center justify-between rounded-lg border px-3 py-2 text-sm font-medium ${
                        isActive
                          ? 'border-navy bg-navy text-parchment-elevated'
                          : 'border-parchment-hairline bg-parchment text-navy'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    {item.to === '/schedule/' && savedEvents.length > 0 && (
                      <span
                        className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-bold text-parchment-elevated tabular-nums ${
                          clashes.length > 0 ? 'bg-terracotta' : 'bg-gold-text'
                        }`}
                      >
                        {clashes.length > 0 && <AlertTriangle className="h-3 w-3" aria-hidden="true" />}
                        {savedEvents.length}
                      </span>
                    )}
                  </NavLink>
                </motion.div>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      <ScrollProgressBar />
    </header>
  );
}
