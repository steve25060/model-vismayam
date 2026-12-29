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
import { GoldenDustCanvas } from '../components/GoldenDustCanvas';
import { ScheduleTimeline } from '../components/ScheduleTimeline';
import { committees, events } from '../data/festData';
import { OFFICIAL_ARCHIVE_PHOTOS } from '../data/galleryPhotos';
import { OFFICIAL_BRANDING } from '../lib/branding';
import { initMobileHomeTimeline } from '../animations/mobileHomeTimeline';
import { isChunkLoadError, safeReloadWithCooldown } from '../utils/reloadGuard';

const BASE_URL = import.meta.env.BASE_URL || '/';
const ART_BASE = `${BASE_URL}art`;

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

      {/* HERO — THE AWAKENING PORTAL (Two-Stage Sticky Portal Scroll on Mobile & Pinned 3D Portal on Desktop) */}
      <div
        data-portal-track
        className="relative z-20 min-h-[170svh] lg:min-h-0 [@media(max-height:520px)]:min-h-0"
      >
        <section
          data-chapter="portal"
          className="sticky top-16 flex h-[calc(100svh-64px)] min-h-[540px] flex-col items-center justify-evenly gap-1.5 overflow-hidden px-7 py-7 sm:h-auto sm:min-h-[calc(100svh-64px)] sm:justify-center sm:gap-4 sm:px-10 sm:py-9 lg:relative lg:top-auto lg:h-[calc(100svh-68px)] lg:max-h-[840px] lg:min-h-[600px] lg:justify-between lg:px-14 lg:py-10 [@media(max-height:520px)]:relative [@media(max-height:520px)]:top-auto [@media(max-height:520px)]:h-auto [@media(max-height:520px)]:min-h-0 [@media(max-height:520px)]:max-h-none [@media(max-height:520px)]:gap-2 [@media(max-height:520px)]:py-4"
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
              className="grid w-full max-w-2xl grid-cols-[auto_1fr_auto] items-center gap-2 sm:gap-5 lg:gap-7"
            >
              <img
                src={`${BASE_URL}model-college-logo.png`}
                alt="Model College Emblem"
                width={192}
                height={192}
                loading="eager"
                decoding="async"
                className="h-10 w-10 shrink-0 rounded-full bg-white object-contain ring-[1.5px] ring-gold/75 shadow-sm min-[390px]:h-12 min-[390px]:w-12 sm:h-16 sm:w-16 lg:h-[74px] lg:w-[74px]"
              />
              <div className="flex min-w-0 flex-col items-center">
                <p className="whitespace-nowrap font-display text-[clamp(0.48rem,2.05vw,0.85rem)] font-bold uppercase tracking-[0.04em] text-gold-text sm:tracking-[0.14em]">
                  Keraleeya Samajam (Regd.) Dombivli&apos;s
                </p>
                <p className="mt-0.5 whitespace-nowrap font-display text-[clamp(0.96rem,4.1vw,1.8rem)] font-extrabold uppercase leading-[1.08] tracking-[0.04em] text-navy sm:tracking-[0.09em] [@media(max-height:500px)]:text-sm">
                  Model College
                </p>
                <p className="mt-[1px] whitespace-nowrap font-display text-[clamp(0.56rem,2.3vw,0.92rem)] font-bold uppercase leading-[1.15] tracking-[0.06em] text-gold-text sm:tracking-[0.16em]">
                  (Empowered Autonomous)
                </p>
              </div>
              <img
                src={`${BASE_URL}ksd-logo.png`}
                alt="Keraleeya Samajam Dombivli Emblem"
                width={192}
                height={192}
                loading="eager"
                decoding="async"
                className="h-10 w-10 shrink-0 rounded-full bg-white object-contain ring-[1.5px] ring-gold/75 shadow-sm min-[390px]:h-12 min-[390px]:w-12 sm:h-16 sm:w-16 lg:h-[74px] lg:w-[74px]"
              />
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
                Conferred{' '}
                <span className="font-bold text-terracotta">
                  &lsquo;Best College (Urban Category)&rsquo;
                </span>
              </p>
              <p className="whitespace-nowrap">for 2024–25 by the University of Mumbai</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 1, scale: 0.98, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <h1 className="mt-1.5 whitespace-nowrap font-display text-[clamp(1.36rem,6vw,3.5rem)] font-extrabold leading-[1.06] tracking-[0.02em] sm:mt-2 [@media(max-height:500px)]:text-2xl">
                <VismayamWordmark />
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
                  An Inter-Collegiate Fest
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
        </div>

        {/* Centerpiece Valay Portal Medallion (Canva Pop + 3D pointer tilt + ambient spin + scroll dive) */}
        <motion.div
          initial={{ opacity: 1, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 my-0.5 flex h-[140px] w-[140px] shrink-0 items-center justify-center min-[360px]:h-[172px] min-[360px]:w-[172px] sm:my-1.5 sm:h-[265px] sm:w-[265px] lg:my-0 lg:h-[min(330px,38vh)] lg:w-[min(330px,38vh)] xl:h-[min(365px,41vh)] xl:w-[min(365px,41vh)] [@media(max-height:500px)]:my-0.5 [@media(max-height:500px)]:h-[110px] [@media(max-height:500px)]:w-[110px]"
        >
          <div
            data-portal-3d
            className="relative flex h-full w-full items-center justify-center"
          >
            {/* Soft Radiant Vellum-Gold Aura */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-[14%] rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(248, 236, 211, 0.58) 0%, rgba(239, 224, 192, 0.26) 44%, transparent 72%)',
              }}
            />

            <div
              data-valay-ring
              className="pointer-events-none absolute inset-0 h-full w-full rounded-full shadow-[0_0_26px_rgba(30,36,72,0.26)] will-change-transform"
            >
              <img
                src={`${ART_BASE}/valay-outer-ring.webp`}
                alt="Ornate golden Valay ring motif"
                width={730}
                height={730}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full rounded-full object-contain motion-safe:animate-[spin_56s_linear_infinite]"
              />
            </div>

            {/* Orbital Navy & Brass Groove uniting the Outer Ring & Inner Seal */}
            <div
              data-valay-groove
              aria-hidden="true"
              className="pointer-events-none absolute h-[64.5%] w-[64.5%] will-change-transform"
            >
              <div className="h-full w-full rounded-full border border-dashed border-navy/55 bg-[#EFE0C0]/45 ring-1 ring-gold/45 motion-safe:animate-[spin_42s_linear_infinite_reverse]" />
            </div>

            <div
              data-valay-core
              className="pointer-events-none relative h-[56.5%] w-[56.5%] overflow-hidden rounded-full ring-2 ring-navy/75 shadow-[0_0_22px_rgba(182,129,53,0.36),0_10px_22px_rgba(30,36,72,0.24)] will-change-transform"
            >
              <img
                src={`${ART_BASE}/valay-inner-core.webp`}
                alt="Vismayam वलय — The World Beyond Imagination"
                width={800}
                height={800}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full scale-[1.06] object-cover"
              />
            </div>
          </div>
        </motion.div>

        {/* Hero Action Bar & Dates */}
        <div
          data-hero-actions
          className="relative z-30 mt-1 flex w-full max-w-4xl flex-col items-center gap-1.5 text-center will-change-transform sm:mt-6 sm:gap-2 lg:mt-3 [@media(max-height:520px)]:mt-1"
        >
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            <Link
              to="/events/"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-gold/80 bg-navy px-5 py-2 text-xs font-semibold text-parchment-elevated shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-navy-hover sm:text-sm"
            >
              <Trophy className="h-4 w-4 text-gold-soft" aria-hidden="true" />
              <span>Explore All {events.length} Events</span>
            </Link>
            <Link
              to="/committees/"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-gold bg-parchment-elevated/95 px-4 py-2 text-xs font-semibold text-navy shadow-sm transition-colors hover:border-gold-text hover:bg-parchment-subtle sm:text-sm"
            >
              <Compass className="h-4 w-4 text-gold-text" aria-hidden="true" />
              <span>Explore {committees.length} Committees</span>
            </Link>
            <Link
              to="/schedule/"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-terracotta/55 bg-terracotta-soft px-4 py-2 text-xs font-semibold text-terracotta shadow-sm transition-colors hover:border-terracotta hover:bg-[#E8BEB0] sm:text-sm"
            >
              <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
              <span>22nd &amp; 23rd Jan 2027 · Schedule</span>
            </Link>
          </div>

          <a
            href="#about-vismayam"
            data-scroll-cue
            aria-label="Scroll down to explore Model Vismayam"
            className="group mt-1 inline-flex flex-col items-center gap-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-navy/75 transition-colors hover:text-navy sm:mt-2 [@media(max-height:520px)]:hidden"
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
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-2 sm:px-6 sm:pb-14">
          <div
            data-realm-copy
            data-mobile-reveal
            style={{ background: IMPERIAL_FOLIO_BACKGROUND }}
            className="relative mx-auto overflow-hidden rounded-3xl border border-gold/65 px-5 py-8 text-center shadow-medallion sm:px-10 sm:py-10"
          >
            <FolioCornerSparks />

            <span
              data-canva-rise
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-parchment-elevated px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-text"
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              About Us
            </span>

            <h2
              data-canva-rise
              className="mt-4 font-display text-2xl font-bold text-navy sm:text-4xl"
            >
              A Legacy of Wonder Since 1989
            </h2>

            {/* Ornamental Celestial Rule */}
            <div data-canva-rise aria-hidden="true" className="mx-auto mt-3 flex max-w-xs items-center justify-center gap-3 text-gold-text/75">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/70" />
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-terracotta" />
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/70" />
            </div>

            <div className="mx-auto mt-4 max-w-3xl space-y-3 text-sm leading-relaxed text-navy/90 sm:text-base">
              <p data-canva-rise>
                Established in 1989 at M.I.D.C., Dombivli (East),{' '}
                <strong>KSD&apos;s Model College (Empowered Autonomous)</strong> has grown
                phenomenally in infrastructure and academic stature. Alongside its traditional
                grant-in-aid B.Com programme, the institute offers job-oriented self-financing
                courses: B.Com in Accounting &amp; Finance, Banking &amp; Insurance, Financial
                Markets, Management Studies, and Logistics and Supply Chain Management; B.Sc. in Information Technology,
                Computer Science, Data Science, Artificial Intelligence, and Cyber Security; B.A. in Multimedia
                &amp; Mass Communication and Psychology; and postgraduate programmes in M.Com
                (Accountancy, Management, Banking &amp; Finance), M.Sc. Finance, and M.Sc. IT.
              </p>
              <p data-canva-rise className="text-navy/85">
                Accredited with <strong>NAAC &lsquo;A&rsquo; Grade</strong> in 2006–07 and
                re-accredited with <strong>&lsquo;A&rsquo; Grade</strong> in the second cycle
                (2014–15), the college earned Autonomous status from the University Grants
                Commission, New Delhi. Today, it proudly holds{' '}
                <strong>Empowered Autonomous</strong> status and was conferred{' '}
                <strong>&lsquo;Best College (Urban Category)&rsquo; 2024–25</strong> by the
                University of Mumbai.
              </p>
              <p data-canva-rise>
                Continuing its uninterrupted two-day inter-collegiate tradition,{' '}
                <em className="font-script text-lg font-medium text-gold-text">
                  {OFFICIAL_BRANDING.themeEnglish}{' '}
                  <span className="font-devanagari-clean not-italic text-terracotta">
                    {OFFICIAL_BRANDING.themeDevanagari}
                  </span>{' '}
                  2027: {OFFICIAL_BRANDING.themeTagline}
                </em>{' '}
                features <strong>{events.length} competitions</strong> carefully designed to
                spark excitement, intellectual challenge, skill, and healthy competition,
                culminating in appreciation certificates and prize money for winners.
              </p>
              <p data-canva-rise className="text-navy/85">
                Reflecting on last year&apos;s edition, which welcomed{' '}
                <strong>1,098 participants representing 24 colleges</strong>, we once again
                invite undergraduate and postgraduate learners to join us, showcase their
                talents, and make{' '}
                <strong>
                  Model Vismayam{' '}
                  <span className="font-devanagari-clean text-terracotta">
                    {OFFICIAL_BRANDING.themeDevanagari}
                  </span>{' '}
                  2027
                </strong>{' '}
                a magnificent celebration.
              </p>
            </div>

            {/* Seamless Left-to-Right Legacy Photo Marquee (All Gallery Photos) */}
            <div data-canva-rise className="mt-6 -mx-2 sm:-mx-4">
              <div
                className="legacy-marquee-viewport py-1.5"
                role="region"
                aria-label="Model Vismayam visual archive photo strip"
              >
                <div className="legacy-marquee-track">
                  {[0, 1].map((copyIdx) => (
                    <div
                      key={copyIdx}
                      aria-hidden={copyIdx === 1 ? true : undefined}
                      className="flex shrink-0 items-center gap-3 pr-3 sm:gap-3.5 sm:pr-3.5"
                    >
                      {OFFICIAL_ARCHIVE_PHOTOS.map((photo) => (
                        <Link
                          key={`${copyIdx}-${photo.id}`}
                          to="/gallery/"
                          tabIndex={copyIdx === 1 ? -1 : undefined}
                          aria-label={copyIdx === 0 ? `Open ${photo.title} in Visual Archive` : undefined}
                          className="group relative block h-32 w-32 shrink-0 overflow-hidden rounded-2xl border border-gold/60 bg-parchment-elevated p-1 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:border-gold-text sm:h-40 sm:w-40"
                        >
                          <img
                            src={photo.src}
                            alt={copyIdx === 0 ? photo.title : ''}
                            width={160}
                            height={160}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full rounded-xl object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div data-canva-rise className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/gallery/"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-xs font-semibold text-parchment-elevated shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-navy-hover sm:text-sm"
              >
                Explore Legacy &amp; Visual Archive
                <ArrowRight className="h-4 w-4 text-gold-soft" aria-hidden="true" />
              </Link>
              <Link
                to="/rules/"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gold bg-parchment-elevated px-4 py-2.5 text-xs font-semibold text-navy shadow-sm transition-colors hover:border-gold-text hover:bg-parchment-subtle sm:text-sm"
              >
                Rules &amp; Awards
              </Link>
            </div>

            <p data-canva-rise className="mt-4 text-xs font-medium text-navy/75">
              Official Updates:{' '}
              <a
                href={OFFICIAL_BRANDING.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-terracotta underline-offset-2 hover:underline"
              >
                {OFFICIAL_BRANDING.socials.handle}
              </a>{' '}
              · KSD&apos;s Model College (Empowered Autonomous)
            </p>
          </div>
        </div>

      </section>

      {/* ALL COMMITTEE REALMS — 1-per-scroll Story Mode along the Serpentine Snake Trail */}
      <Committees3DShowcase
        committees={committees}
        eyebrow="Committees & Realms"
        heading="All Committee Realms"
        description={`Follow the winding festival trail connecting all ${committees.length} participating committees, academic forums, and live competitions.`}
        ctaLabel="Open Committees Page"
        ctaTo="/committees/"
        headerIllustration={{
          src: `${ART_BASE}/committees-campus.webp?v=3`,
          alt: 'Illustrated Model Vismayam 2027 campus courtyard showcasing participating committees and academic forums',
          width: 1318,
          height: 736,
        }}
        transparentBg
        storyMode
      />

      {/* FEST COUNTDOWN & INTERACTIVE TIMELINE */}
      <section
        data-chapter="pulse"
        className="relative z-10 border-t border-parchment-hairline/70 bg-transparent py-14 lg:py-20"
      >
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6">
          <div
            data-countdown-deck
            data-reveal-block
            data-mobile-reveal
            style={{
              background:
                'radial-gradient(ellipse 75% 65% at 12% 18%, rgba(214, 160, 75, 0.2), transparent 62%), radial-gradient(ellipse 70% 65% at 92% 84%, rgba(158, 71, 38, 0.14), transparent 65%), #ECD3A3',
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
                  Explore the alternating timeline below, tap any stop to inspect event details &amp; rules, verify Day 1 &amp; Day 2 overlaps, and download an offline{' '}
                  <code className="rounded border border-gold/30 bg-parchment px-1.5 py-0.5 font-mono text-xs font-semibold text-navy">.ics</code>{' '}
                  calendar file for fest-day check-ins.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/schedule/"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-navy-hover"
                  >
                    <CalendarCheck2 className="h-4 w-4 text-gold-soft" aria-hidden="true" />
                    Full Schedule Page
                  </Link>
                  <Link
                    to="/events/"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gold bg-parchment px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:border-gold-text hover:bg-parchment-subtle"
                  >
                    Browse All {events.length} Events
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
        className="relative z-10 border-t border-parchment-hairline/70 bg-transparent py-14 lg:py-20"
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
                to="/contact/"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated transition-transform hover:-translate-y-0.5 hover:bg-navy-hover"
              >
                <MapPin className="h-4 w-4 text-gold-soft" aria-hidden="true" />
                Campus Transit &amp; Core Council
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-parchment-hairline bg-parchment-card p-6 shadow-parchment transition-colors hover:border-gold sm:flex-row sm:items-center">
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
                rel="noopener noreferrer"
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
