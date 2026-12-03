import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarCheck2,
  Compass,
  MapPin,
  Printer,
  Trophy,
} from 'lucide-react';
import { initHomeTimeline } from '../animations/homeTimeline';
import { useLenis } from '../animations/useLenis';
import { Committees3DShowcase } from '../components/Committees3DShowcase';
import { EventCard } from '../components/EventCard';
import { FallingLeavesCanvas } from '../components/FallingLeavesCanvas';
import { GoldenDustCanvas } from '../components/GoldenDustCanvas';
import { ScheduleTimeline } from '../components/ScheduleTimeline';
import {
  getFeaturedRealms,
  getFlagshipEvents,
} from '../data/festData';
import { useSavedSchedule } from '../hooks/useSavedSchedule';
import { OFFICIAL_BRANDING } from '../lib/branding';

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
  const [countdown, setCountdown] = useState<CountdownState>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    started: false,
  });

  useEffect(() => {
    const targetMs = new Date(OFFICIAL_BRANDING.dates.targetIso).getTime();
    const initialId = window.setTimeout(() => {
      setCountdown(computeCountdown(targetMs));
    }, 0);
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(targetMs));
    }, 1000);
    return () => {
      window.clearTimeout(initialId);
      window.clearInterval(timer);
    };
  }, []);

  return (
    <div className="lg:col-span-5">
      <p className="text-xs font-semibold uppercase tracking-widest text-gold-soft">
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
            className="rounded-xl border border-gold/40 bg-navy-hover px-1.5 py-2.5 transition-transform hover:-translate-y-0.5 sm:px-2 sm:py-3.5"
          >
            <span className="block font-display text-2xl font-extrabold text-parchment-elevated tabular-nums sm:text-3xl">
              {String(unit.value).padStart(2, '0')}
            </span>
            <span className="mt-1 block text-[10px] font-medium uppercase tracking-wider text-gold-soft sm:text-[11px]">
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
  const { isSaved, toggleEvent, clashingIds } = useSavedSchedule();

  useLenis(true);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const cleanup = initHomeTimeline(root);
    return cleanup;
  }, []);

  const realms = getFeaturedRealms();
  const flagshipEvents = getFlagshipEvents();

  return (
    <main id="main-content" tabIndex={-1} ref={rootRef} className="w-full bg-parchment text-navy">
      {/* HERO — THE AWAKENING PORTAL (Sticky Scroll Dive on Mobile & Pinned 3D Portal on Desktop) */}
      <div
        data-portal-track
        className="relative z-10 lg:h-auto [@media(min-height:501px)]:h-[168svh] motion-reduce:h-auto"
      >
        <section
          data-chapter="portal"
          className="relative flex min-h-[calc(100svh-60px)] max-h-[820px] flex-col items-center justify-center gap-3 overflow-hidden px-3 py-3 sm:gap-5 sm:px-6 sm:py-6 lg:static lg:justify-between lg:py-7 [@media(min-height:501px)]:sticky [@media(min-height:501px)]:top-[60px] [@media(max-height:520px)]:min-h-0 [@media(max-height:520px)]:max-h-none [@media(max-height:520px)]:gap-2 [@media(max-height:520px)]:py-2.5 motion-reduce:static"
        >
        {/* Background Parchment Layer */}
        <img
          src={`${ART_BASE}/hero-parchment.webp`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />

        {/* Hand-drawn Botanical Vines Frame */}
        <img
          data-hero-vines
          src={`${ART_BASE}/vines-frame.webp`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-30 sm:opacity-95"
        />

        {/* Gentle Hero Golden Dust Motes & Continuous Falling Botanical Leaves */}
        <GoldenDustCanvas />
        <FallingLeavesCanvas />

        {/* Top Official College Accreditation Copy */}
        <div data-hero-title className="relative z-20 mx-auto max-w-4xl px-2 text-center sm:px-0">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
          <p className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-gold-text sm:text-xs sm:tracking-[0.18em]">
            {OFFICIAL_BRANDING.trustAndCollege}
          </p>
          <p className="mx-auto mt-1 hidden max-w-prose text-[11px] font-medium leading-snug text-navy/85 min-[360px]:block sm:text-xs sm:leading-relaxed [@media(max-height:500px)]:hidden">
            {OFFICIAL_BRANDING.accreditation}
          </p>
          <h1 className="mt-1.5 font-display text-[25px] font-extrabold leading-tight tracking-tight text-navy min-[360px]:text-[28px] sm:mt-3 sm:text-5xl lg:text-6xl [@media(max-height:500px)]:text-2xl">
            {OFFICIAL_BRANDING.festTitle}
          </h1>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 sm:mt-1.5 sm:gap-x-3">
            <span className="font-script text-lg italic font-bold text-gold-text sm:text-2xl">
              {OFFICIAL_BRANDING.themeEnglish}
            </span>
            <span className="text-gold-text" aria-hidden="true">
              ·
            </span>
            <span className="font-devanagari-clean text-lg font-bold text-terracotta sm:text-2xl">
              {OFFICIAL_BRANDING.themeDevanagari}
            </span>
            <span className="text-gold-text" aria-hidden="true">
              ·
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-navy/85 sm:text-sm">
              {OFFICIAL_BRANDING.festSubtitle}
            </span>
          </div>
          </motion.div>
        </div>

        {/* Centerpiece Valay Portal Medallion (3D pointer tilt + ambient spin + scroll dive) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 my-1 flex h-[152px] w-[152px] items-center justify-center min-[360px]:h-[214px] min-[360px]:w-[214px] sm:my-3 sm:h-[310px] sm:w-[310px] lg:h-[400px] lg:w-[400px] [@media(max-height:500px)]:my-0.5 [@media(max-height:500px)]:h-[112px] [@media(max-height:500px)]:w-[112px]"
        >
          <div
            data-portal-3d
            style={{ transformStyle: 'preserve-3d' }}
            className="relative flex h-full w-full items-center justify-center will-change-transform"
          >
            <div data-valay-ring className="pointer-events-none absolute inset-0 h-full w-full">
              <img
                src={`${ART_BASE}/valay-outer-ring.webp`}
                alt="Ornate golden Valay ring motif"
                width={1200}
                height={1200}
                className="h-full w-full object-contain drop-shadow-lg motion-safe:animate-[spin_56s_linear_infinite]"
              />
            </div>
            <img
              data-valay-core
              src={`${ART_BASE}/valay-inner-core.webp`}
              alt="Vismayam वलय — The World Beyond Imagination"
              width={800}
              height={800}
              className="pointer-events-none relative h-[59%] w-[59%] rounded-full object-contain shadow-medallion"
            />
          </div>
        </motion.div>

        {/* Hero CTAs */}
        <div
          data-hero-title
          className="relative z-20 flex w-full max-w-2xl flex-col items-center gap-2 text-center sm:gap-3"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="flex w-full flex-col items-center gap-2 sm:gap-3"
          >
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              <Link
                to="/events"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-xs font-semibold text-parchment-elevated shadow-parchment transition-all hover:-translate-y-0.5 hover:bg-navy-hover active:scale-95 sm:px-6 sm:py-3 sm:text-sm"
              >
                Explore 26+ Competitions
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/schedule"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gold bg-parchment-elevated px-4 py-2.5 text-xs font-semibold text-navy transition-all hover:-translate-y-0.5 hover:bg-parchment-subtle active:scale-95 sm:px-5 sm:py-3 sm:text-sm"
              >
                <CalendarCheck2 className="h-4 w-4 text-gold-text" aria-hidden="true" />
                My Schedule &amp; Clash Check
              </Link>
            </div>
            <p className="text-[11px] font-medium text-navy/80 sm:text-xs [@media(max-height:500px)]:hidden">
              Scroll to explore the festival · {OFFICIAL_BRANDING.dates.day1Label} &amp; Day 2
            </p>
          </motion.div>
        </div>
        </section>
      </div>

      {/* INTO THE REALM (Layered Parallax + Campus Strip) */}
      <section
        data-chapter="realm"
        className="relative z-20 overflow-x-clip bg-parchment-subtle/60 pt-4 sm:pt-8"
      >
        <img
          data-wipe-band
          src={`${ART_BASE}/watercolor-wipe.webp`}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="pointer-events-none relative z-20 -mt-8 -ml-12 h-24 w-[calc(100%+96px)] max-w-none object-cover opacity-95 sm:-mt-20 sm:h-36 lg:mx-auto lg:ml-0 lg:w-full lg:max-w-[1920px]"
        />

        <div className="mx-auto max-w-7xl px-4 pb-8 pt-2 sm:px-6">
          <div
            data-realm-copy
            data-mobile-reveal
            className="mx-auto max-w-3xl text-center"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-parchment-elevated px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              About Model Vismayam
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold text-navy sm:text-4xl">
              A Legacy of Wonder Since 1989
            </h2>
            <p className="mx-auto mt-4 max-w-prose text-base leading-relaxed text-navy/85">
              Hosted uninterrupted by{' '}
              <strong>{OFFICIAL_BRANDING.trustAndCollege}</strong>, Model Vismayam
              brings together coding arenas, moot courtrooms, fine arts, robotics,
              esports, street theatre, and commerce strategy into one vibrant two-day
              inter-collegiate celebration.
            </p>
            <p className="mx-auto mt-3 max-w-prose text-sm leading-relaxed text-navy/80">
              Under the 2027 theme{' '}
              <em className="font-script text-lg font-semibold text-gold-text">
                Vismayam{' '}
                <span className="font-devanagari-clean not-italic text-terracotta">
                  वलय
                </span>{' '}
                — The World Beyond Imagination
              </em>
              , every committee crafts an independent universe of skill, teamwork, and
              merit.
            </p>
          </div>
        </div>

        {/* Bottom Campus Festival Scene Strip */}
        <div className="relative z-20 mx-auto mt-2 max-w-[1440px] overflow-hidden">
          <img
            data-campus-strip
            src={`${ART_BASE}/campus-strip.webp`}
            alt="Illustrated Model College festival campus showing Entrepreneurship Summit, Campus Beat, Live Stage, Robotics and Debate Society"
            width={2400}
            height={900}
            loading="lazy"
            decoding="async"
            className="mx-auto w-full max-w-6xl object-contain"
          />
        </div>
      </section>

      {/* FEATURED COMMITTEE UNIVERSES — Active-Theory-Style 3D Spatial Depth Flow */}
      <Committees3DShowcase
        committees={realms}
        eyebrow="Committees & Realms"
        heading="Featured Committee Universes"
        description="Explore the six flagship realms powering Model Vismayam 2027, or browse all 14 participating committees and academic forums."
        ctaLabel="View All 14 Committees"
        ctaTo="/committees"
      />

      {/* FLAGSHIP SPOTLIGHT */}
      <section
        data-chapter="spotlight"
        className="border-t border-parchment-hairline bg-parchment-subtle/50 py-14 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div
            data-mobile-reveal
            className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-parchment-elevated px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                Flagship Spotlight
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold text-navy sm:text-4xl">
                Headliner Competitions
              </h2>
            </div>
            <Link
              to="/events"
              className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated transition-transform hover:-translate-y-0.5 hover:bg-navy-hover"
            >
              Browse All 26 Events
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {flagshipEvents.map((evt) => (
              <div key={evt.id} data-spotlight-card>
                <EventCard
                  event={evt}
                  isSaved={isSaved(evt.id)}
                  hasClash={clashingIds.has(evt.id)}
                  onToggleSave={toggleEvent}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEST COUNTDOWN & INTERACTIVE TIMELINE */}
      <section
        data-chapter="pulse"
        className="border-t border-parchment-hairline bg-parchment py-14 lg:py-20"
      >
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6">
          <div
            data-reveal-block
            data-mobile-reveal
            className="rounded-3xl border border-gold/50 bg-navy p-6 text-parchment-elevated shadow-medallion sm:p-10"
          >
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-navy-hover px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-soft">
                  Fest Countdown &amp; Planner
                </span>
                <h2 className="mt-4 font-display text-2xl font-bold text-parchment-elevated sm:text-4xl">
                  Plan Your Two Days Without a Single Clash
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-parchment-subtle/90">
                  Explore the live alternating timeline below, tap any stop to inspect rules &amp; venue, verify Day 1 &amp; Day 2 overlaps, and download an offline{' '}
                  <code className="rounded bg-navy-hover px-1.5 py-0.5 text-xs">.ics</code>{' '}
                  calendar file for auditorium &amp; lab check-ins.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/schedule"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gold-text px-5 py-2.5 text-sm font-bold text-parchment-elevated transition-colors hover:bg-gold-text/90"
                  >
                    <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
                    Full Schedule Page
                  </Link>
                </div>
              </div>

              <FestCountdown />
            </div>
          </div>

          <ScheduleTimeline compactHeading />
        </div>
      </section>

      {/* CAMPUS MAP & OFFICIAL BROCHURE */}
      <section
        data-chapter="footer-realm"
        className="border-t border-parchment-hairline bg-parchment-subtle/60 py-14 lg:py-20"
      >
        <div
          data-reveal-block
          data-mobile-reveal
          className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-parchment-elevated px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Campus &amp; Brochure
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold text-navy sm:text-3xl">
                Campus Directions &amp; Printable Brochure
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/brochure"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated transition-transform hover:-translate-y-0.5 hover:bg-navy-hover"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                Open Printable PDF Brochure
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-parchment-hairline bg-parchment-elevated p-6 shadow-parchment transition-colors hover:border-gold sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
              <div>
                <p className="font-display text-base font-bold text-navy">
                  {OFFICIAL_BRANDING.address.line1}
                </p>
                <p className="mt-1 text-sm text-navy/80">
                  {OFFICIAL_BRANDING.address.line2}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <a
                href={OFFICIAL_BRANDING.address.mapsQueryUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-navy px-4 py-2 text-sm font-semibold text-navy transition-colors hover:bg-parchment-subtle"
              >
                Open in Google Maps
              </a>
              <Link
                to="/contact"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-parchment-subtle px-4 py-2 text-sm font-semibold text-gold-text transition-colors hover:bg-parchment-hairline/50"
              >
                Campus Transit &amp; Desk
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
