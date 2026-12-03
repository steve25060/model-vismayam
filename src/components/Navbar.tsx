import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarCheck2, Menu, Sparkles, X } from 'lucide-react';
import { useSavedSchedule } from '../hooks/useSavedSchedule';
import { ScrollProgressBar } from './MotionPrimitives';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/events', label: 'Events' },
  { to: '/committees', label: 'Committees' },
  { to: '/schedule', label: 'Schedule' },
  { to: '/rules', label: 'Rules' },
  { to: '/contact', label: 'Contact' },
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
      className="no-print sticky top-0 z-40 border-b border-parchment-hairline bg-parchment lg:bg-parchment/95 lg:backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3.5 py-2 sm:gap-4 sm:px-6 sm:py-2.5">
        <Link
          to="/"
          className="group flex min-h-[44px] min-w-0 items-center gap-2 rounded-lg pr-1 transition-opacity hover:opacity-90 sm:gap-2.5 sm:pr-2"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold bg-parchment-elevated font-display text-sm font-bold text-navy shadow-sm transition-transform duration-500 group-hover:rotate-[24deg] group-hover:scale-105 sm:h-9 sm:w-9 sm:text-base">
            V
          </span>
          <div className="min-w-0 leading-tight">
            <span className="block truncate font-display text-[13px] font-bold tracking-wider text-navy sm:text-base">
              VISMAYAM 2027
            </span>
            <span className="font-devanagari-clean block whitespace-nowrap text-[11px] font-semibold text-terracotta sm:text-xs">
              वलय · KSD&apos;s Model College
            </span>
          </div>
        </Link>

        <nav aria-label="Primary Navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `inline-flex min-h-[44px] items-center rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-navy text-parchment-elevated shadow-sm'
                    : 'text-navy/85 hover:bg-parchment-subtle hover:text-navy'
                }`
              }
            >
              {item.label}
              {item.to === '/schedule' && savedEvents.length > 0 && (
                <motion.span
                  key={savedEvents.length}
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                  className={`ml-1.5 inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-parchment-elevated ${
                    clashes.length > 0 ? 'bg-terracotta' : 'bg-gold-text'
                  }`}
                >
                  {savedEvents.length}
                </motion.span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/brochure"
            className="hidden min-h-[44px] items-center gap-1.5 rounded-lg border border-gold bg-parchment-elevated px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-gold-text transition-all hover:-translate-y-0.5 hover:bg-parchment-subtle sm:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Brochure PDF
          </Link>
          <Link
            to="/schedule"
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-parchment-elevated transition-transform active:scale-95 lg:hidden ${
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
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-parchment-hairline bg-parchment-elevated text-navy transition-transform active:scale-95 hover:bg-parchment-subtle lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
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
            className="overflow-hidden border-t border-parchment-hairline bg-parchment-elevated lg:hidden"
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
                    {item.to === '/schedule' && savedEvents.length > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold text-parchment-elevated tabular-nums ${
                          clashes.length > 0 ? 'bg-terracotta' : 'bg-gold-text'
                        }`}
                      >
                        {savedEvents.length}
                      </span>
                    )}
                  </NavLink>
                </motion.div>
              ))}
              <Link
                to="/brochure"
                onClick={closeMenu}
                className="col-span-2 flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-gold bg-parchment-subtle px-3 py-2 text-sm font-semibold text-gold-text"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Printable Brochure (/brochure)
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      <ScrollProgressBar />
    </header>
  );
}
