import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarCheck2,
  Compass,
  MapPin,
} from 'lucide-react';
import { initHomeTimeline } from '../animations/homeTimeline';
import { useLenis } from '../animations/useLenis';
import { Committees3DShowcase } from '../components/Committees3DShowcase';
import { FallingLeavesCanvas } from '../components/FallingLeavesCanvas';
import { GoldenDustCanvas } from '../components/GoldenDustCanvas';
import { ScheduleTimeline } from '../components/ScheduleTimeline';
import { committees } from '../data/festData';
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

  useLenis(true);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const cleanup = initHomeTimeline(root);
    return cleanup;
  }, []);

  return (
    <main id="main-content" tabIndex={-1} ref={rootRef} className="w-full bg-parchment text-navy">
      {/* HERO — THE AWAKENING PORTAL (Sticky Scroll Dive on Mobile & Pinned 3D Portal on Desktop) */}
      <div
        data-portal-track
        className="relative z-10 [@media(max-width:1023px)_and_(min-height:501px)]:h-[168svh] motion-reduce:h-auto"
      >
        <section
          data-chapter="portal"
          className="relative flex min-h-[calc(100svh-64px)] max-h-[840px] flex-col items-center justify-center gap-3 overflow-hidden px-3 py-3 sm:gap-4 sm:px-6 sm:py-5 lg:h-[calc(100svh-68px)] lg:min-h-[580px] lg:justify-between lg:py-5 [@media(max-width:1023px)_and_(min-height:501px)]:sticky [@media(max-width:1023px)_and_(min-height:501px)]:top-[60px] [@media(max-height:520px)]:min-h-0 [@media(max-height:520px)]:max-h-none [@media(max-height:520px)]:gap-2 [@media(max-height:520px)]:py-2.5 motion-reduce:static"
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

        {/* Top Official College Accreditation Copy (exact hierarchical poster pyramid alignment) */}
        <div data-hero-title className="relative z-20 mx-auto w-full max-w-4xl px-2 text-center sm:px-4">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center text-center"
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

            <div className="mt-1 flex flex-col items-center space-y-[1px] font-sans text-[clamp(0.54rem,2.35vw,0.78rem)] font-semibold uppercase leading-[1.3] tracking-[0.03em] text-navy/90 sm:mt-1.5 sm:tracking-[0.06em] [@media(max-height:500px)]:hidden">
              <p className="whitespace-nowrap">Affiliated to the University of Mumbai,</p>
              <p className="whitespace-nowrap">
                Re-Accredited with Grade{' '}
                <span className="font-bold text-terracotta">&lsquo;A&rsquo;</span> by NAAC,
              </p>
              <p className="whitespace-nowrap">
                Awarded{' '}
                <span className="font-bold text-gold-text">
                  &lsquo;Best College (Urban Category)&rsquo;
                </span>
              </p>
              <p className="whitespace-nowrap">for 2024–25 by the University of Mumbai</p>
            </div>

            <h1 className="mt-1.5 whitespace-nowrap font-display text-[clamp(1.36rem,6vw,3.5rem)] font-extrabold leading-[1.06] tracking-[0.02em] text-navy sm:mt-2 [@media(max-height:500px)]:text-2xl">
              {OFFICIAL_BRANDING.festTitle}
            </h1>

            <div className="mt-0.5 inline-flex items-center justify-center gap-2 whitespace-nowrap sm:mt-1 sm:gap-3">
              <svg
                aria-hidden="true"
                viewBox="0 0 36 12"
                className="h-2.5 w-6 shrink-0 text-gold-text/80 sm:h-3 sm:w-8"
              >
                <path
                  d="M2 7 C 9 2, 17 11, 25 5 C 29 2, 33 4, 34 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <circle cx="3" cy="7" r="1.4" fill="currentColor" />
              </svg>
              <span className="font-display text-[clamp(0.58rem,2.45vw,0.9rem)] font-bold uppercase tracking-[0.14em] text-navy sm:tracking-[0.22em]">
                An Inter Collegiate Fest
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 36 12"
                className="h-2.5 w-6 shrink-0 -scale-x-100 text-gold-text/80 sm:h-3 sm:w-8"
              >
                <path
                  d="M2 7 C 9 2, 17 11, 25 5 C 29 2, 33 4, 34 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <circle cx="3" cy="7" r="1.4" fill="currentColor" />
              </svg>
            </div>
          </motion.div>
        </div>

        {/* Centerpiece Valay Portal Medallion (3D pointer tilt + ambient spin + scroll dive) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 my-0.5 flex h-[146px] w-[146px] shrink-0 items-center justify-center min-[360px]:h-[192px] min-[360px]:w-[192px] sm:my-1.5 sm:h-[265px] sm:w-[265px] lg:my-0 lg:h-[min(330px,38vh)] lg:w-[min(330px,38vh)] xl:h-[min(365px,41vh)] xl:w-[min(365px,41vh)] [@media(max-height:500px)]:my-0.5 [@media(max-height:500px)]:h-[110px] [@media(max-height:500px)]:w-[110px]"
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

        {/* Bottom All-14 Committees Campus Quad Illustration */}
        <div className="relative z-20 mx-auto mt-2 max-w-[1440px] overflow-hidden px-2 pb-6 sm:px-6 sm:pb-10">
          <img
            data-campus-strip
            src={`${ART_BASE}/committees-campus.webp`}
            alt="Illustrated Model Vismayam 2027 campus courtyard showcasing all 14 participating committees from Bits 'N' Bytes to Women Development Cell"
            width={1376}
            height={768}
            loading="lazy"
            decoding="async"
            className="mx-auto w-full max-w-6xl rounded-3xl object-contain mix-blend-multiply [mask-image:radial-gradient(ellipse_96%_94%_at_50%_50%,#000_84%,transparent_100%)]"
          />
        </div>
      </section>

      {/* ALL COMMITTEE REALMS — Scroll-Drawn Serpentine Snake Flow */}
      <Committees3DShowcase
        committees={committees}
        eyebrow="Committees & Realms"
        heading="All Committee Realms"
        description={`Follow the winding festival trail connecting all ${committees.length} participating committees, academic forums, and live competitions.`}
        ctaLabel="Open Committees Page"
        ctaTo="/committees"
      />

      {/* FEST COUNTDOWN & INTERACTIVE TIMELINE */}
      <section
        data-chapter="pulse"
        className="border-t border-parchment-hairline bg-parchment py-14 lg:py-20"
      >
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6">
          <div
            data-countdown-deck
            data-reveal-block
            data-mobile-reveal
            style={{
              background:
                'radial-gradient(ellipse 75% 65% at 12% 18%, rgba(214, 160, 75, 0.16), transparent 62%), radial-gradient(ellipse 70% 65% at 92% 84%, rgba(158, 71, 38, 0.11), transparent 65%), #FFFDF8',
            }}
            className="rounded-3xl border border-gold/55 p-6 text-navy shadow-parchment ring-1 ring-gold/20 sm:p-10"
          >
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-parchment px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
                  Fest Countdown &amp; Planner
                </span>
                <h2 className="mt-4 font-display text-2xl font-bold text-navy sm:text-4xl">
                  Plan Your Two Days Without a Single Clash
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-navy/85">
                  Explore the live alternating timeline below, tap any stop to inspect rules &amp; venue, verify Day 1 &amp; Day 2 overlaps, and download an offline{' '}
                  <code className="rounded border border-gold/30 bg-parchment px-1.5 py-0.5 font-mono text-xs font-semibold text-navy">.ics</code>{' '}
                  calendar file for auditorium &amp; lab check-ins.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/schedule"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-navy-hover"
                  >
                    <CalendarCheck2 className="h-4 w-4 text-gold-soft" aria-hidden="true" />
                    Full Schedule Page
                  </Link>
                  <Link
                    to="/events"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gold bg-parchment px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:border-gold-text hover:bg-parchment-subtle"
                  >
                    Browse All 26 Events
                    <ArrowRight className="h-4 w-4 text-gold-text" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <FestCountdown />
            </div>
          </div>

          <ScheduleTimeline compactHeading />
        </div>
      </section>

      {/* CAMPUS MAP & CONTACTS */}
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
                Campus Venue
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold text-navy sm:text-3xl">
                Campus Directions &amp; Contacts
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated transition-transform hover:-translate-y-0.5 hover:bg-navy-hover"
              >
                <MapPin className="h-4 w-4 text-gold-soft" aria-hidden="true" />
                Campus Transit &amp; Core Council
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
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
