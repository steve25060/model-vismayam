import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarCheck2,
  ChevronDown,
  Compass,
  MapPin,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { BotanicalBorder } from '../components/BotanicalBorder';
import { VismayamWordmark } from '../components/BrandLogo';
import { Committees3DShowcase } from '../components/Committees3DShowcase';
import { FallingLeavesCanvas } from '../components/FallingLeavesCanvas';
import { FolioCornerSparks, IMPERIAL_FOLIO_BACKGROUND } from '../components/FolioDecor';
import { InkWords } from '../components/InkWords';
import { GoldenDustCanvas } from '../components/GoldenDustCanvas';
import { ScheduleTimeline } from '../components/ScheduleTimeline';
import { committees, events } from '../data/festData';
import { OFFICIAL_BRANDING } from '../lib/branding';
import { initMobileHomeTimeline } from '../animations/mobileHomeTimeline';
import { isChunkLoadError, safeReloadWithCooldown } from '../utils/reloadGuard';

const ART_BASE = `${import.meta.env.BASE_URL}art`;

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  started: boolean;
}

function computeCountdown(targetMs: number): CountdownState {
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, started: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    started: false,
  };
}

function FestCountdown() {
  const [countdown, setCountdown] = useState<CountdownState>(() =>
    computeCountdown(new Date(OFFICIAL_BRANDING.dates.targetIso).getTime()),
  );

  useEffect(() => {
    const targetMs = new Date(OFFICIAL_BRANDING.dates.targetIso).getTime();
    if (Date.now() >= targetMs) return;
    const timer = window.setInterval(() => {
      const next = computeCountdown(targetMs);
      setCountdown(next);
      if (next.started) {
        window.clearInterval(timer);
      }
    }, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, []);

  return (
    <div className="lg:col-span-5">
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-gold-text">
        {countdown.started
          ? 'Festival Gates Open'
          : `Countdown to ${OFFICIAL_BRANDING.dates.day1Label}`}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2.5 text-center min-[360px]:grid-cols-4">
        {[
          { label: 'Days', value: countdown.days },
          { label: 'Hours', value: countdown.hours },
          { label: 'Mins', value: countdown.minutes },
          { label: 'Secs', value: countdown.seconds },
        ].map((unit) => (
          <div
            key={unit.label}
            className="rounded-2xl border border-gold/45 bg-parchment px-1.5 py-2.5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-gold sm:px-2 sm:py-3.5"
          >
            <span className="block font-display text-2xl font-extrabold text-navy tabular-nums sm:text-3xl">
              {String(unit.value).padStart(2, '0')}
            </span>
            <span className="mt-1 block text-xs font-bold uppercase tracking-wider text-terracotta">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HomePage() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    let activeGeneration = 0;
    let cleanup: (() => void) | undefined;

    const setupTimeline = (isDesktop: boolean) => {
      activeGeneration += 1;
      const gen = activeGeneration;
      cleanup?.();
      cleanup = undefined;

      if (!isDesktop) {
        cleanup = initMobileHomeTimeline(root);
        return;
      }

      void import('../animations/homeTimeline')
        .then(({ initHomeTimeline }) => {
          if (gen !== activeGeneration) return;
          cleanup = initHomeTimeline(root);
        })
        .catch((error: unknown) => {
          if (gen !== activeGeneration) return;
          if (isChunkLoadError(error)) {
            safeReloadWithCooldown();
          }
        });
    };

    setupTimeline(desktopQuery.matches);

    const onViewportChange = (event: MediaQueryListEvent) => {
      setupTimeline(event.matches);
    };
    desktopQuery.addEventListener('change', onViewportChange);

    return () => {
      activeGeneration += 1;
      desktopQuery.removeEventListener('change', onViewportChange);
      cleanup?.();
    };
  }, []);

  return (
    <main id="main-content" tabIndex={-1} ref={rootRef} className="relative w-full bg-transparent text-navy">
      {/* Full-Homepage Falling Botanical Leaves */}
      <FallingLeavesCanvas variant="ambient" />

      {/* HERO — THE AWAKENING PORTAL (Sticky Scroll Dive on Mobile & Pinned 3D Portal on Desktop) */}
      <div
        data-portal-track
        className="relative z-20 min-h-[155svh] lg:min-h-0 [@media(max-height:520px)]:min-h-0"
      >
        <section
          data-chapter="portal"
          className="sticky top-16 flex min-h-[calc(100svh-64px)] flex-col items-center justify-center gap-3 overflow-hidden px-7 py-8 sm:gap-4 sm:px-10 sm:py-9 lg:relative lg:top-auto lg:h-[calc(100svh-68px)] lg:max-h-[840px] lg:min-h-[600px] lg:justify-between lg:px-14 lg:py-10 [@media(max-height:520px)]:relative [@media(max-height:520px)]:top-auto [@media(max-height:520px)]:min-h-0 [@media(max-height:520px)]:max-h-none [@media(max-height:520px)]:gap-2 [@media(max-height:520px)]:py-4"
        >
        {/* Seamless canvas rendered once by AppShell — avoid duplicate blend seams */}

        {/* Hand-Drawn Botanical & Celestial Stationery Frame */}
        <BotanicalBorder variant="hero" />

        {/* Gentle Hero Golden Dust Motes */}
        <GoldenDustCanvas />

        {/* Top Official College Accreditation Copy (Canva staggered Rise + Pop sequence) */}
        <div data-hero-title className="relative z-20 mx-auto w-full max-w-4xl px-2 text-center sm:px-4">
          <div className="flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <p className="whitespace-nowrap font-display text-[clamp(0.56rem,2.55vw,0.85rem)] font-bold uppercase tracking-[0.06em] text-gold-text sm:tracking-[0.14em]">
                Keraleeya Samajam (Regd.) Dombivli&apos;s
              </p>
              <p className="mt-0.5 whitespace-nowrap font-display text-[clamp(1.02rem,4.5vw,1.8rem)] font-extrabold uppercase leading-[1.08] tracking-[0.05em] text-navy sm:tracking-[0.09em] [@media(max-height:500px)]:text-sm">
                Model College
              </p>
              <p className="mt-0.5 whitespace-nowrap font-display text-[clamp(0.56rem,2.45vw,0.82rem)] font-bold uppercase tracking-[0.08em] text-gold-text sm:tracking-[0.16em]">
                (Empowered Autonomous)
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="mt-1 flex flex-col items-center space-y-[1px] font-sans text-[clamp(0.54rem,2.35vw,0.78rem)] font-semibold uppercase leading-[1.3] tracking-[0.03em] text-navy-ink sm:mt-1.5 sm:tracking-[0.06em]"
            >
              <p className="whitespace-nowrap">Affiliated to the University of Mumbai,</p>
              <p className="whitespace-nowrap">
                Re-Accredited with Grade{' '}
                <span className="font-bold text-terracotta">&lsquo;A&rsquo;</span> by NAAC,
              </p>
              <p className="whitespace-nowrap">
                Awarded{' '}
                <span className="font-bold text-terracotta">
                  &lsquo;Best College (Urban Category)&rsquo;
                </span>
              </p>
              <p className="whitespace-nowrap">for 2024–25 by the University of Mumbai</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2.5 flex items-center justify-center gap-2 sm:mt-3 sm:gap-2.5"
            >
              {/* Small Ornamental Golden Left Line */}
              <div className="flex shrink-0 items-center text-gold-text/80" aria-hidden="true">
                <svg
                  viewBox="0 0 110 12"
                  className="h-2.5 w-8 sm:h-3 sm:w-16"
                  fill="none"
                >
                  <path d="M2 6h96" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M18 3.5l5 2.5-5 2.5" stroke="currentColor" strokeWidth="1" />
                  <circle cx="102" cy="6" r="2.2" fill="currentColor" />
                </svg>
              </div>
              <p className="shrink-0 whitespace-nowrap font-display text-[clamp(0.62rem,2.75vw,0.88rem)] font-bold uppercase tracking-[0.14em] text-terracotta sm:tracking-[0.2em]">
                Presents
              </p>
              <div className="flex shrink-0 items-center text-gold-text/80" aria-hidden="true">
                <svg
                  viewBox="0 0 110 12"
                  className="h-2.5 w-8 sm:h-3 sm:w-16"
                  fill="none"
                >
                  <circle cx="8" cy="6" r="2.2" fill="currentColor" />
                  <path d="M12 6h96" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M92 3.5l-5 2.5 5 2.5" stroke="currentColor" strokeWidth="1" />
                </svg>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mt-1 sm:mt-1.5"
            >
              <span className="sr-only">Model Vismayam 2027 — वलय: The World Beyond Imagination</span>
              <VismayamWordmark
                aria-hidden="true"
                className="mx-auto h-auto w-[min(64vw,240px)] sm:w-[min(42vw,285px)] lg:w-[min(28vw,310px)] [@media(max-height:500px)]:w-[140px]"
              />
            </motion.h1>
          </div>
        </div>

        {/* Centerpiece: Layered Valay Medallion Portal (Responsive for Mobile + Desktop) */}
        <div
          data-portal-3d
          className="relative z-10 mx-auto my-2 flex aspect-square w-[min(62vw,290px)] items-center justify-center sm:w-[min(48vw,330px)] lg:my-0 lg:w-[min(37vh,360px)] [@media(max-height:500px)]:w-[116px]"
        >
          {/* Outer Rotating Ring — isolated GPU layer */}
          <motion.div
            initial={{ opacity: 0.72, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0"
          >
            <div
              data-valay-ring
              className="h-full w-full will-change-transform transform-gpu"
            >
              <img
                src={`${ART_BASE}/valay-outer-ring.webp`}
                alt="Ornate golden Valay ring motif"
                width={1200}
                height={1200}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="h-full w-full object-contain drop-shadow-[0_14px_24px_rgba(24,52,70,0.22)] motion-safe:animate-[spin_64s_linear_infinite]"
              />
            </div>
          </motion.div>

          {/* Inner Crisp Brand Core — immediate LCP paint at opacity 1 */}
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 h-[55%] w-[55%]"
          >
            <img
              data-valay-core
              src={`${ART_BASE}/valay-inner-core.webp`}
              alt="Vismayam वलय — The World Beyond Imagination"
              width={800}
              height={800}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-contain will-change-transform transform-gpu"
            />
          </motion.div>
        </div>

        {/* Bottom Metadata & Primary Actions */}
        <div
          data-hero-actions
          className="relative z-20 mx-auto flex w-full max-w-4xl flex-col items-center gap-3 pb-1 text-center"
        >
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-parchment-elevated px-4 py-1 text-xs font-bold uppercase tracking-wider text-navy shadow-sm sm:px-5 sm:py-1.5 sm:text-sm">
            <span>{OFFICIAL_BRANDING.dates.day1Label}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-terracotta" aria-hidden="true" />
            <span>{OFFICIAL_BRANDING.dates.day2Label}</span>
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <Link
              to="/events"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-xs font-semibold text-parchment-elevated shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-navy-hover sm:px-6 sm:text-sm"
            >
              Explore All Events
              <ArrowRight className="h-4 w-4 text-gold-soft" aria-hidden="true" />
            </Link>
            <Link
              to="/schedule"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gold bg-parchment-elevated px-4 py-2.5 text-xs font-semibold text-navy shadow-sm transition-colors hover:border-gold-text hover:bg-parchment-subtle sm:px-5 sm:text-sm"
            >
              <CalendarCheck2 className="h-4 w-4 text-gold-text" aria-hidden="true" />
              Plan My Schedule
            </Link>
          </div>

          <a
            data-scroll-cue
            href="#about-vismayam"
            className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-navy/80 transition-colors hover:text-navy"
          >
            <span>Scroll to explore</span>
            <ChevronDown
              className="h-4 w-4 text-gold-text motion-safe:animate-bounce"
              aria-hidden="true"
            />
          </a>
        </div>
        </section>
      </div>

      {/* INTO THE REALM (Layered Parallax + 15-Committee Campus Plate) */}
      <section
        id="about-vismayam"
        data-chapter="realm"
        className="relative z-10 scroll-mt-16 overflow-x-clip border-t border-parchment-hairline/70 bg-gradient-to-b from-[#C4995E]/45 via-[#CDA46B]/30 to-transparent pt-10 sm:pt-14"
      >
        <div className="mx-auto max-w-6xl px-4 pb-8 pt-2 sm:px-6">
          <div
            data-realm-copy
            style={{ background: IMPERIAL_FOLIO_BACKGROUND }}
            className="relative mx-auto overflow-hidden rounded-3xl border border-gold/65 px-5 py-8 text-center shadow-medallion sm:px-10 sm:py-10"
          >
            <FolioCornerSparks />

            <span
              data-realm-badge
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-parchment-elevated px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-text"
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              About Model Vismayam
            </span>

            <h2
              data-realm-heading
              className="mt-4 font-display text-2xl font-bold text-navy sm:text-4xl"
            >
              A Legacy of Wonder Since 1989
            </h2>

            {/* Ornamental Celestial Rule */}
            <div aria-hidden="true" className="mx-auto mt-3 flex max-w-xs items-center justify-center gap-3 text-gold-text/75">
              <span data-ink-rule-line className="h-px flex-1 origin-right bg-gradient-to-r from-transparent to-gold/70" />
              <span data-ink-spark className="inline-flex shrink-0">
                <Sparkles className="h-3.5 w-3.5 text-terracotta" />
              </span>
              <span data-ink-rule-line className="h-px flex-1 origin-left bg-gradient-to-l from-transparent to-gold/70" />
            </div>

            <p
              data-ink-paragraph
              className="mx-auto mt-4 max-w-prose text-base leading-relaxed text-navy/90"
            >
              <InkWords text="Proudly hosted by " />
              <strong>
                <InkWords text={OFFICIAL_BRANDING.trustAndCollege} />
              </strong>
              <InkWords text=", Model Vismayam brings together web engineering and visual design, finance and economic satire, advertising and Marathi brandcraft, dance, vocals, mono-acting, and creative storytelling alongside mathematics relays, cognitive mind games, legal case role-play, murder-mystery deduction, eco treasure hunts, anime art, clay sculpture, collage craft, and pop-culture showdowns." />
            </p>
            <p
              data-ink-paragraph
              className="mx-auto mt-3 max-w-prose text-sm leading-relaxed text-navy/85 sm:text-base"
            >
              <InkWords text="Guided by the 2027 theme " />
              <em className="font-script text-lg font-medium text-gold-text">
                <InkWords text={`${OFFICIAL_BRANDING.themeEnglish} `} />
                <span className="font-devanagari-clean not-italic text-terracotta">
                  <InkWords text={OFFICIAL_BRANDING.themeDevanagari} />
                </span>
                <InkWords text={` — ${OFFICIAL_BRANDING.themeTagline}`} />
              </em>
              <InkWords
                text={`, ${committees.length} student-led committees and academic forums curate ${events.length} inter-collegiate competitions across 22–23 January 2027—uniting technology, commerce, sciences, law, media, and the performing arts into one celebrated arena of skill, teamwork, and merit.`}
              />
            </p>

            <div data-realm-actions className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/gallery"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-xs font-semibold text-parchment-elevated shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-navy-hover sm:text-sm"
              >
                Explore Legacy &amp; Visual Archive
                <ArrowRight className="h-4 w-4 text-gold-soft" aria-hidden="true" />
              </Link>
              <Link
                to="/rules"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gold bg-parchment-elevated px-4 py-2.5 text-xs font-semibold text-navy shadow-sm transition-colors hover:border-gold-text hover:bg-parchment-subtle sm:text-sm"
              >
                Official Rules
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Committees Campus Quad Illustration */}
        <div className="relative z-20 mx-auto mt-2 max-w-[1440px] overflow-hidden px-2 pb-6 sm:px-6 sm:pb-10">
          <img
            data-campus-strip
            src={`${ART_BASE}/committees-campus.webp?v=2`}
            alt="Illustrated Model Vismayam 2027 campus courtyard showcasing participating committees and academic forums"
            width={1318}
            height={736}
            loading="lazy"
            decoding="async"
            className="mx-auto w-full max-w-6xl rounded-3xl object-contain"
          />
        </div>
      </section>

      {/* ALL COMMITTEE REALMS — 1-per-scroll Story Mode along the Serpentine Snake Trail */}
      <Committees3DShowcase
        committees={committees}
        eyebrow="Committees & Realms"
        heading="All Committee Realms"
        description={`Follow the winding festival trail connecting all ${committees.length} participating committees, academic forums, and live competitions.`}
        ctaLabel="Open Committees Page"
        ctaTo="/committees"
        transparentBg
        storyMode
      />

      {/* INTERACTIVE VERTICAL FESTIVAL TIMELINE */}
      <section className="relative z-10 border-t border-parchment-hairline/70 py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div data-reveal-block data-mobile-reveal className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-parchment-elevated px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
              <CalendarCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
              Two Days · One Journey
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold text-navy sm:text-4xl">
              Festival Schedule Timeline
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-navy/80 sm:text-base">
              Trace Day 1 (22 Jan) and Day 2 (23 Jan) in real time, filter by realm, and build your personal clash-free itinerary.
            </p>
          </div>
          <div className="mt-8">
            <ScheduleTimeline />
          </div>
        </div>
      </section>

      {/* LIVE FESTIVAL COUNTDOWN & DATES DECK (Moved below Timeline) */}
      <section className="relative z-10 mx-auto max-w-6xl px-4 pb-12 pt-4 sm:px-6 sm:pb-16">
        <div
          data-countdown-deck
          data-reveal-block
          data-mobile-reveal
          style={{ background: IMPERIAL_FOLIO_BACKGROUND }}
          className="relative grid gap-6 overflow-hidden rounded-3xl border border-gold/65 p-6 shadow-medallion sm:p-8 lg:grid-cols-12 lg:items-center"
        >
          <FolioCornerSparks />
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-parchment-elevated px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              Official 2027 Edition · {OFFICIAL_BRANDING.dates.day1Label} &amp; {OFFICIAL_BRANDING.dates.day2Label}
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold text-navy sm:text-3xl">
              {events.length} Competitions Across {committees.length} Student Committees
            </h2>
            <p className="mt-2 max-w-prose text-sm leading-relaxed text-navy/85 sm:text-base">
              Save your favorite competitions, auto-detect timing clashes across Day 1 and Day 2, and download your personal calendar (.ics) directly to your device.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-semibold text-navy sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-terracotta" aria-hidden="true" />
                Model College Campus, Dombivli (E)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="h-4 w-4 text-gold-text" aria-hidden="true" />
                Best College &amp; Best Contingent Awards
              </span>
            </div>
          </div>

          <FestCountdown />
        </div>
      </section>

      {/* READY TO COMPETE CTA */}
      <section className="relative z-10 border-t border-parchment-hairline/70 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <div
            data-reveal-block
            data-mobile-reveal
            style={{ background: IMPERIAL_FOLIO_BACKGROUND }}
            className="relative overflow-hidden rounded-3xl border border-gold/65 px-6 py-10 shadow-medallion sm:px-10 sm:py-12"
          >
            <FolioCornerSparks />
            <h2 className="font-display text-2xl font-bold text-navy sm:text-4xl">
              Step Beyond Imagination
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-navy/85 sm:text-base">
              Explore all {events.length} competitions, verify rules and student coordinator contacts, and build your personal festival schedule for 22–23 January 2027.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/events"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-6 py-3 text-sm font-semibold text-parchment-elevated shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-navy-hover"
              >
                Browse All Events
                <ArrowRight className="h-4 w-4 text-gold-soft" aria-hidden="true" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gold bg-parchment-elevated px-5 py-3 text-sm font-semibold text-navy shadow-sm transition-colors hover:border-gold-text hover:bg-parchment-subtle"
              >
                Campus Directions &amp; Contact
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
