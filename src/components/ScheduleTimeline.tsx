import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  BookmarkCheck,
  BookmarkPlus,
  Brain,
  CalendarCheck2,
  Cpu,
  Download,
  ExternalLink,
  Flame,
  Gamepad2,
  Leaf,
  MessageCircle,
  Microscope,
  Music,
  Plus,
  Scale,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import { ClashBanner } from './ClashBanner';
import { events, getCommitteeById } from '../data/festData';
import { useSavedSchedule } from '../hooks/useSavedSchedule';
import { OFFICIAL_BRANDING } from '../lib/branding';
import { renderMultilingualText } from '../lib/textFormat';
import { toSafeHttpsUrl } from '../utils/safeUrl';
import type { FestEvent } from '../types/fest';
import { formatTime12h, hasScheduledSlot, toMinutes } from '../utils/clashChecker';
import { downloadScheduleIcs } from '../utils/icsExport';
import { toSavedScheduleWhatsAppHref } from '../utils/whatsapp';

type TimelineCategory =
  | 'All'
  | 'Ceremony'
  | 'Tech & Logic'
  | 'Cultural'
  | 'Commerce & Biz'
  | 'Lit & Legal'
  | 'Science & Eco';

const CATEGORY_CHIPS: TimelineCategory[] = [
  'All',
  'Ceremony',
  'Tech & Logic',
  'Cultural',
  'Commerce & Biz',
  'Lit & Legal',
  'Science & Eco',
];

function getEventCategory(committeeId: string): Exclude<TimelineCategory, 'All'> {
  switch (committeeId) {
    case 'ceremony':
      return 'Ceremony';
    case 'bnb':
    case 'maths':
      return 'Tech & Logic';
    case 'cultural':
    case 'wdc':
    case 'nss':
      return 'Cultural';
    case 'commerce':
    case 'accounting':
    case 'economics':
    case 'connexion':
      return 'Commerce & Biz';
    case 'legal':
    case 'marathi':
    case 'mass-media':
      return 'Lit & Legal';
    case 'microbiology':
    case 'green-club':
    case 'mind-labs':
      return 'Science & Eco';
    default:
      return 'Lit & Legal';
  }
}

function StopIcon({ event }: { event: { committeeId: string; slug: string } }) {
  if (event.committeeId === 'ceremony') {
    return <Flame className="h-5 w-5 text-terracotta" aria-hidden="true" />;
  }
  if (event.slug.includes('revolt')) {
    return <Gamepad2 className="h-5 w-5 text-navy" aria-hidden="true" />;
  }
  if (event.committeeId === 'bnb' || event.committeeId === 'maths') {
    return <Cpu className="h-5 w-5 text-navy" aria-hidden="true" />;
  }
  if (event.committeeId === 'cultural' || event.committeeId === 'wdc' || event.committeeId === 'nss') {
    return <Music className="h-5 w-5 text-terracotta" aria-hidden="true" />;
  }
  if (event.committeeId === 'mind-labs') {
    return <Brain className="h-5 w-5 text-navy" aria-hidden="true" />;
  }
  if (event.committeeId === 'microbiology') {
    return <Microscope className="h-5 w-5 text-sage" aria-hidden="true" />;
  }
  if (event.committeeId === 'green-club') {
    return <Leaf className="h-5 w-5 text-sage" aria-hidden="true" />;
  }
  if (event.committeeId === 'legal') {
    return <Scale className="h-5 w-5 text-navy" aria-hidden="true" />;
  }
  if (
    event.committeeId === 'commerce' ||
    event.committeeId === 'accounting' ||
    event.committeeId === 'economics'
  ) {
    return <TrendingUp className="h-5 w-5 text-gold-text" aria-hidden="true" />;
  }
  return <Sparkles className="h-5 w-5 text-gold-text" aria-hidden="true" />;
}

interface TimelineStopItem {
  id: string;
  isCeremony?: boolean;
  day?: 'Day 1' | 'Day 2';
  startTime?: string;
  endTime?: string;
  title: string;
  category: Exclude<TimelineCategory, 'All'>;
  committeeName: string;
  venue?: string;
  description: string;
  event?: FestEvent;
}

const INAUGURATION_STOP: TimelineStopItem = {
  id: 'ceremony-inauguration',
  isCeremony: true,
  day: 'Day 1',
  startTime: '08:30',
  endTime: '09:00',
  title: 'Inauguration Ceremony',
  category: 'Ceremony',
  committeeName: 'Ceremony',
  venue: 'Main Auditorium Stage',
  description:
    'The ceremonial lamp is lit and Model Vismayam 2027 — वलय officially begins.',
};

const SCHEDULE_BANNER_OVERRIDES: Record<string, string> = {
  'ceremony-inauguration': 'posters/schedule-inauguration.webp',
  'evt-02': 'posters/schedule-project-anime.webp',
  'evt-03': 'posters/schedule-reporters-perspective.webp',
  'evt-04': 'posters/schedule-nrityaverse-duet-dhamaka.webp',
  'evt-05': 'posters/schedule-vocal-vista.webp',
  'evt-06': 'posters/schedule-manch-maya.webp',
  'evt-17': 'posters/schedule-advengers.webp',
  'evt-18': 'posters/schedule-mind-spark.webp',
  'evt-19': 'posters/schedule-meme-onomics.webp',
  'evt-22': 'posters/schedule-dicey-finance.webp',
  'evt-23': 'posters/schedule-filmy-fusion.webp',
  'evt-24': 'posters/schedule-twist-and-tale.webp',
  'evt-25': 'posters/schedule-street-play-competition.webp',
};

const SCHEDULE_BANNER_FOCAL_Y: Record<string, string> = {
  'evt-01': '50% 22%',
  'evt-07': '50% 0%',
  'evt-08': '50% 21%',
  'evt-09': '50% 35%',
  'evt-10': '50% 50%',
  'evt-11': '50% 48%',
  'evt-14': '50% 22%',
  'evt-15': '50% 72%',
  'evt-16': '50% 46%',
  'evt-20': '50% 52%',
  'evt-21': '50% 44%',
};

interface ScheduleTimelineProps {
  compactHeading?: boolean;
}

export function ScheduleTimeline({ compactHeading = false }: ScheduleTimelineProps) {
  const [viewMode, setViewMode] = useState<'all' | 'saved'>('all');
  const [activeScrollDay, setActiveScrollDay] = useState<'Day 1' | 'Day 2'>('Day 1');
  const [categoryFilter, setCategoryFilter] = useState<TimelineCategory>('All');
  const [openStopIds, setOpenStopIds] = useState<Record<string, boolean>>({});
  const [confirmClear, setConfirmClear] = useState(false);

  const flowRef = useRef<HTMLDivElement | null>(null);
  const spineFillRef = useRef<HTMLSpanElement | null>(null);
  const day1MarkerRef = useRef<HTMLDivElement | null>(null);
  const day2MarkerRef = useRef<HTMLDivElement | null>(null);
  const stopRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const scrollTimerRef = useRef<number | null>(null);

  const {
    savedEvents,
    clashes,
    clashingIds,
    totalFee,
    hasTbaFee,
    isSaved,
    toggleEvent,
    clearSchedule,
  } = useSavedSchedule();

  const scheduledSavedCount = useMemo(
    () => savedEvents.filter(hasScheduledSlot).length,
    [savedEvents],
  );

  const { day1Stops, day2Stops, tbaStops, allStops } = useMemo(() => {
    const baseEvents = viewMode === 'saved' ? savedEvents : events;

    const mapped: TimelineStopItem[] = baseEvents.map((evt) => {
      const committee = getCommitteeById(evt.committeeId);
      return {
        id: evt.id,
        day: evt.day,
        startTime: evt.startTime,
        endTime: evt.endTime,
        title: evt.title,
        category: getEventCategory(evt.committeeId),
        committeeName: committee?.shortName ?? evt.committeeId,
        venue: evt.venue,
        description: evt.description,
        event: evt,
      };
    });

    if (viewMode === 'all') {
      mapped.push(INAUGURATION_STOP);
    }

    const filtered = mapped.filter(
      (item) => categoryFilter === 'All' || item.category === categoryFilter,
    );

    const d1 = filtered
      .filter((item) => item.day === 'Day 1')
      .sort((a, b) => toMinutes(a.startTime ?? '23:59') - toMinutes(b.startTime ?? '23:59'));

    const d2 = filtered
      .filter((item) => item.day === 'Day 2')
      .sort((a, b) => toMinutes(a.startTime ?? '23:59') - toMinutes(b.startTime ?? '23:59'));

    const tba = filtered.filter((item) => !item.day);

    return {
      day1Stops: d1,
      day2Stops: d2,
      tbaStops: tba,
      allStops: [...d1, ...d2, ...tba],
    };
  }, [categoryFilter, savedEvents, viewMode]);

  // Animate reveal + glowing spine fill, lit nodes, and active Day 1 / Day 2 tracking imperatively (zero scroll re-renders)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const rafReduced = window.requestAnimationFrame(() => {
        for (const s of allStops) {
          const el = stopRefs.current[s.id];
          if (el) {
            el.classList.add('show', 'lit');
          }
        }
        if (spineFillRef.current) {
          spineFillRef.current.style.transform = 'scaleY(1)';
        }
      });
      return () => window.cancelAnimationFrame(rafReduced);
    }

    let flowTop = 0;
    let flowHeight = 1;
    let day2Top: number | null = null;
    let stopBounds: { id: string; top: number; bottom: number }[] = [];

    const measureLayout = () => {
      const flow = flowRef.current;
      if (!flow) return;
      const scrollY = window.scrollY;
      const rect = flow.getBoundingClientRect();
      flowTop = rect.top + scrollY;
      flowHeight = Math.max(rect.height, 1);

      const day2El = day2MarkerRef.current;
      day2Top = day2El ? day2El.getBoundingClientRect().top + scrollY : null;

      stopBounds = [];
      for (const s of allStops) {
        const el = stopRefs.current[s.id];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        stopBounds.push({
          id: s.id,
          top: r.top + scrollY,
          bottom: r.bottom + scrollY,
        });
      }
    };

    let rafId = 0;
    let resizeRafId = 0;

    const updateSpine = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const vh = window.innerHeight || 800;
      const triggerY = vh * 0.65;
      const flowViewportTop = flowTop - scrollY;
      const passed = triggerY - flowViewportTop;
      const ratio = Math.max(0.06, Math.min(1, passed / flowHeight));

      if (spineFillRef.current) {
        spineFillRef.current.style.transform = `scaleY(${ratio.toFixed(4)})`;
      }

      for (const b of stopBounds) {
        const el = stopRefs.current[b.id];
        if (!el) continue;
        const top = b.top - scrollY;
        const bottom = b.bottom - scrollY;
        const isOpenCard = el.querySelector('.v-card.open') !== null;
        const inBand = isOpenCard || (bottom > -vh * 0.04 && top < vh * 1.04);
        const isLit = top + 28 <= triggerY;
        el.classList.toggle('show', inBand);
        el.classList.toggle('lit', isLit);
      }

      let nextDay: 'Day 1' | 'Day 2' = 'Day 1';
      if (day2Top !== null) {
        nextDay = day2Top - scrollY <= vh * 0.55 ? 'Day 2' : 'Day 1';
      } else if (day1Stops.length === 0 && day2Stops.length > 0) {
        nextDay = 'Day 2';
      }
      setActiveScrollDay((prev) => (prev === nextDay ? prev : nextDay));
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateSpine);
    };

    const scheduleRemeasure = () => {
      if (resizeRafId) return;
      resizeRafId = window.requestAnimationFrame(() => {
        resizeRafId = 0;
        measureLayout();
        scheduleUpdate();
      });
    };

    measureLayout();
    scheduleUpdate();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && flowRef.current
        ? new ResizeObserver(scheduleRemeasure)
        : null;
    if (resizeObserver && flowRef.current) {
      resizeObserver.observe(flowRef.current);
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleRemeasure, { passive: true });

    return () => {
      resizeObserver?.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeRafId) window.cancelAnimationFrame(resizeRafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleRemeasure);
    };
  }, [allStops, day1Stops.length, day2Stops.length]);

  const toggleOpen = (id: string) => {
    stopRefs.current[id]?.classList.add('show');
    setOpenStopIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  const scrollToDay = (targetDay: 'Day 1' | 'Day 2') => {
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = null;
    }
    if (viewMode !== 'all') {
      setViewMode('all');
      scrollTimerRef.current = window.setTimeout(() => {
        scrollTimerRef.current = null;
        const el = targetDay === 'Day 1' ? day1MarkerRef.current : day2MarkerRef.current;
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        el?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      }, 80);
      return;
    }
    const el = targetDay === 'Day 1' ? day1MarkerRef.current : day2MarkerRef.current;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  };

  const renderStop = (stop: TimelineStopItem, idx: number) => {
    const sideClass = idx % 2 === 0 ? 'l' : 'r';
    const isOpen = Boolean(openStopIds[stop.id]);
    const evt = stop.event;
    const saved = evt ? isSaved(evt.id) : false;
    const hasClash = evt ? saved && clashingIds.has(evt.id) : false;

    return (
      <div
        key={stop.id}
        ref={(el) => {
          stopRefs.current[stop.id] = el;
        }}
        data-stop-id={stop.id}
        style={{ '--d': `${(idx % 4) * 55}ms` } as React.CSSProperties}
        className={`v-stop ${sideClass}`}
      >
        <i className="v-node" aria-hidden="true" />

        <div
          className={`v-card ${isOpen ? 'open' : ''} ${
            hasClash
              ? '!border-terracotta bg-terracotta-soft/50'
              : saved
                ? '!border-sage/75'
                : ''
          }`}
        >
          {(() => {
            const HeadingTag = compactHeading ? 'h4' : 'h3';
            return (
              <HeadingTag className="m-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`stop-body-${stop.id}`}
                  onClick={() => toggleOpen(stop.id)}
                  className="block min-h-[44px] w-full text-left"
                >
                  {(() => {
                    const bannerPath =
                      SCHEDULE_BANNER_OVERRIDES[stop.id] ??
                      (evt ? (SCHEDULE_BANNER_OVERRIDES[evt.id] ?? evt.posterUrl) : undefined);
                    if (!bannerPath) return null;
                    const hasOverride = Boolean(
                      SCHEDULE_BANNER_OVERRIDES[stop.id] ||
                        (evt && SCHEDULE_BANNER_OVERRIDES[evt.id]),
                    );
                    return (
                      <span className="mb-2 block aspect-[4/1] w-full overflow-hidden rounded-lg border border-gold/45 bg-parchment/90 shadow-sm">
                        <img
                          src={`${import.meta.env.BASE_URL}${bannerPath}`}
                          alt=""
                          aria-hidden="true"
                          width={1280}
                          height={320}
                          loading={stop.isCeremony ? 'eager' : 'lazy'}
                          decoding="async"
                          style={{
                            objectPosition: hasOverride
                              ? '50% 50%'
                              : (evt ? (SCHEDULE_BANNER_FOCAL_Y[evt.id] ?? '50% 50%') : '50% 50%'),
                          }}
                          className="block h-full w-full object-cover"
                        />
                      </span>
                    );
                  })()}

                  <span className="v-sh w-full">
                    <span className="v-ic">
                      <StopIcon event={evt ?? { committeeId: 'ceremony', slug: stop.id }} />
                    </span>

                    <span className="block min-w-0 flex-1">
                      <span className="flex min-w-0 items-baseline gap-1.5 text-xs font-semibold text-gold-text">
                        <span className="shrink-0 font-mono tabular-nums">
                          {stop.startTime
                            ? formatTime12h(stop.startTime)
                            : evt?.roundsCount
                              ? `Time TBA · ${evt.roundsCount} Round${evt.roundsCount > 1 ? 's' : ''}`
                              : 'Time TBA'}
                        </span>
                        <span aria-hidden="true" className="shrink-0 opacity-60 min-[900px]:hidden">
                          ·
                        </span>
                        <span className="min-w-0 truncate font-sans min-[900px]:hidden">
                          {renderMultilingualText(stop.committeeName)}
                        </span>
                      </span>
                      <span className="mt-0.5 block font-sans text-[13px] font-bold leading-snug text-navy sm:text-sm">
                        {renderMultilingualText(stop.title)}
                      </span>
                    </span>

                    <span className="flex shrink-0 items-center gap-2">
                      {hasClash ? (
                        <span
                          title="Timing clash with another saved event"
                          className="inline-flex items-center gap-1 rounded-full bg-terracotta px-2.5 py-0.5 text-xs font-bold uppercase text-parchment-elevated"
                        >
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                          Clash
                        </span>
                      ) : saved ? (
                        <span
                          title="Saved in your schedule"
                          className="inline-flex items-center gap-1 rounded-full border border-sage/35 bg-sage-soft px-2 py-0.5 text-xs font-semibold text-sage"
                        >
                          <BookmarkCheck className="h-3 w-3" aria-hidden="true" />
                          Saved
                        </span>
                      ) : null}
                      <span className="v-pill hidden min-[900px]:inline-flex">
                        {renderMultilingualText(stop.committeeName)}
                      </span>
                      <span className="v-chev" aria-hidden="true">
                        <Plus className="h-4 w-4" />
                      </span>
                    </span>
                  </span>
                </button>
              </HeadingTag>
            );
          })()}

          <div id={`stop-body-${stop.id}`} className="v-body">
            <div>
              <p className="pt-3 text-xs leading-relaxed text-navy-ink/90 sm:text-sm">
                {renderMultilingualText(stop.description)}
              </p>

              {evt && (
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-navy-ink/85">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Users className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
                    {evt.teamSize} · {evt.feeLabel ?? (evt.fee !== null ? `₹${evt.fee}` : 'Fee TBA')}
                    {evt.fee !== null && evt.fee !== 0 ? ' (Amount will be collected on event day)' : ''}
                  </span>
                </div>
              )}

              {evt && (
                <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-parchment-hairline/80 pt-3">
                  {evt.onSpotEntry ? (
                    <span className="inline-flex min-h-[44px] items-center rounded-lg bg-sage-soft px-3 py-2 text-xs font-semibold text-sage">
                      On-the-Spot Entry ({evt.fee !== null ? `₹${evt.fee}` : 'Fee TBA'})
                    </span>
                  ) : (() => {
                    const safeRegUrl = toSafeHttpsUrl(evt.registrationUrl, ['docs.google.com', 'forms.gle']);
                    return safeRegUrl ? (
                      <a
                        href={safeRegUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-navy px-3.5 py-2 text-xs font-semibold text-parchment-elevated hover:bg-navy-hover"
                      >
                        Register
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : null;
                  })()}

                  <button
                    type="button"
                    aria-pressed={saved}
                    aria-label={saved ? `Remove ${evt.title} from My Schedule` : `Save ${evt.title} to My Schedule`}
                    onClick={() => toggleEvent(evt.id)}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                      saved
                        ? 'border-sage bg-sage-soft text-sage'
                        : 'border-parchment-hairline bg-parchment text-navy hover:border-gold'
                    }`}
                  >
                    {saved ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Saved
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                        Save
                      </>
                    )}
                  </button>

                  <Link
                    to={`/events/${evt.slug}`}
                    aria-label={`View full details for ${evt.title}`}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-parchment-hairline bg-parchment-elevated px-3 py-2 text-xs font-semibold text-gold-text hover:border-gold hover:text-navy"
                  >
                    Details
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div id="schedule" className="w-full">
      {/* Header */}
      <div className="mb-6">
        <span className="inline-flex items-center rounded-full border border-gold/65 bg-navy px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#F3DDA8] shadow-sm">
          Event Timeline · 22nd &amp; 23rd Jan 2027
        </span>
        {compactHeading ? (
          <h2 className="mt-2 font-display text-3xl font-extrabold text-navy sm:text-4xl">
            SCHEDULE
          </h2>
        ) : (
          <h1 className="mt-2 font-display text-3xl font-extrabold text-navy sm:text-4xl">
            SCHEDULE
          </h1>
        )}
        <p className="mt-2 max-w-2xl text-sm text-navy/80">
          Scroll smoothly from Day 1 straight into Day 2 along one continuous timeline. Filter by category, tap any stop to expand, and save events to check for clashes.
        </p>
      </div>

      {/* Status + Day Jump / Saved Filter + Category Chips */}
      <div className="mb-7 space-y-4">
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-gold/45 bg-parchment-sand px-4 py-3.5 shadow-sm sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <div>
              <span className="block font-mono text-xs font-bold uppercase tracking-widest text-gold-text">
                Status
              </span>
              <span className="text-sm font-bold text-navy" aria-live="polite">
                {savedEvents.length === 0
                  ? 'Expand any stop (+), then tap Save to build your itinerary'
                  : `${savedEvents.length} Saved · ${
                      totalFee > 0
                        ? `₹${totalFee}${hasTbaFee ? ' (+ TBA fees)' : ''} · Amount will be collected on event day`
                        : hasTbaFee
                          ? 'Fees TBA (Amount will be collected on event day)'
                          : '₹0 Total Fees'
                    }`}
              </span>
            </div>

            {savedEvents.length > 0 && (
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${
                  clashes.length > 0
                    ? 'bg-terracotta text-parchment-elevated'
                    : 'bg-sage-soft text-sage'
                }`}
              >
                {clashes.length > 0
                  ? `${clashes.length} Clash${clashes.length > 1 ? 'es' : ''}`
                  : '0 Clashes'}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {savedEvents.length > 0 && (
              <a
                href={toSavedScheduleWhatsAppHref(savedEvents, totalFee, hasTbaFee)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-sage px-3.5 py-2 text-xs font-semibold text-parchment-elevated transition-colors hover:bg-sage/90"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Share on WhatsApp
              </a>
            )}
            <button
              type="button"
              onClick={() => downloadScheduleIcs(savedEvents)}
              disabled={scheduledSavedCount === 0}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-parchment-elevated transition-colors hover:bg-navy-hover disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download .ics ({scheduledSavedCount})
            </button>
            {savedEvents.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-terracotta/40 bg-terracotta-soft px-3.5 py-2 text-xs font-semibold text-terracotta hover:bg-[#E8BEB0]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            )}
            {savedEvents.length > 0 && confirmClear && (
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Confirm clear schedule">
                <button
                  type="button"
                  onClick={() => {
                    clearSchedule();
                    setConfirmClear(false);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-terracotta px-3.5 py-2 text-xs font-bold text-parchment-elevated hover:bg-terracotta/90"
                >
                  Confirm Clear ({savedEvents.length})
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-parchment-hairline bg-parchment px-3 py-2 text-xs font-semibold text-navy hover:border-gold"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {savedEvents.length > 0 && (
          <ClashBanner
            clashes={clashes}
            savedCount={savedEvents.length}
            scheduledCount={scheduledSavedCount}
          />
        )}

        {/* Day Jump / View Switch + Category Chips */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Schedule day view" className="grid w-full shrink-0 grid-cols-3 rounded-2xl border border-parchment-hairline bg-parchment-sand p-1 sm:inline-flex sm:w-fit sm:rounded-full">
            <button
              type="button"
              aria-pressed={viewMode === 'all' && activeScrollDay === 'Day 1'}
              onClick={() => scrollToDay('Day 1')}
              className={`min-h-[44px] whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'all' && activeScrollDay === 'Day 1'
                  ? 'bg-navy text-parchment-elevated'
                  : 'text-navy/80 hover:text-navy'
              }`}
            >
              Day 1 · 22 Jan
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'all' && activeScrollDay === 'Day 2'}
              onClick={() => scrollToDay('Day 2')}
              className={`min-h-[44px] whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'all' && activeScrollDay === 'Day 2'
                  ? 'bg-navy text-parchment-elevated'
                  : 'text-navy/80 hover:text-navy'
              }`}
            >
              Day 2 · 23 Jan
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'saved'}
              onClick={() => setViewMode(viewMode === 'saved' ? 'all' : 'saved')}
              className={`min-h-[44px] whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'saved'
                  ? 'bg-navy text-parchment-elevated'
                  : 'text-navy/80 hover:text-navy'
              }`}
            >
              My Saved ({savedEvents.length})
            </button>
          </div>

          <div role="group" aria-label="Filter schedule by category" className="v-chips flex gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0">
            {CATEGORY_CHIPS.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={categoryFilter === cat}
                onClick={() => setCategoryFilter(cat)}
                className={`v-chip ${categoryFilter === cat ? 'on' : ''}`}
              >
                {cat.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Continuous Two-Day Alternating Timeline Spine */}
      {allStops.length === 0 ? (
        <div className="rounded-2xl border border-parchment-hairline bg-parchment-card p-10 text-center">
          <CalendarCheck2 className="mx-auto h-9 w-9 text-gold-text" aria-hidden="true" />
          {compactHeading ? (
            <h3 className="mt-3 font-display text-xl font-bold text-navy">
              {viewMode === 'saved'
                ? 'No Saved Competitions Yet'
                : 'No Stops Match This Category'}
            </h3>
          ) : (
            <h2 className="mt-3 font-display text-xl font-bold text-navy">
              {viewMode === 'saved'
                ? 'No Saved Competitions Yet'
                : 'No Stops Match This Category'}
            </h2>
          )}
          <p className="mx-auto mt-1.5 max-w-md text-sm text-navy/75">
            {viewMode === 'saved'
              ? 'Switch back to Full Schedule, tap any stop to expand it, and click Save to build your clash-free itinerary.'
              : 'Reset the category filter to All to view both Day 1 and Day 2 schedules.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setViewMode('all');
              setCategoryFilter('All');
            }}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-navy px-5 py-2.5 text-xs font-semibold text-parchment-elevated hover:bg-navy-hover"
          >
            Show Full Two-Day Timeline
          </button>
        </div>
      ) : (
        <div ref={flowRef} className="v-flow">
          <div className="v-spine" aria-hidden="true">
            <span ref={spineFillRef} className="v-spine-fill" />
          </div>

          {/* DAY 1 SECTION */}
          {day1Stops.length > 0 && (
            <div ref={day1MarkerRef} className="scroll-mt-24">
              <div className="relative z-10 mb-6 flex justify-start pl-10 min-[900px]:justify-center min-[900px]:pl-0">
                <div className="inline-flex items-center gap-2.5 rounded-full border-2 border-terracotta bg-terracotta-soft px-5 py-2 shadow-parchment">
                  <span className="h-2.5 w-2.5 rounded-full bg-terracotta" aria-hidden="true" />
                  {compactHeading ? (
                    <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-terracotta sm:text-sm">
                      {OFFICIAL_BRANDING.dates.day1Label}
                    </h3>
                  ) : (
                    <h2 className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-terracotta sm:text-sm">
                      {OFFICIAL_BRANDING.dates.day1Label}
                    </h2>
                  )}
                </div>
              </div>

              <div className="relative">
                {day1Stops.map((stop, idx) => renderStop(stop, idx))}
              </div>
            </div>
          )}

          {/* DAY 2 MILESTONE & CONTINUATION WHILE SCROLLING */}
          {day2Stops.length > 0 && (
            <div ref={day2MarkerRef} className="scroll-mt-24 pt-4">
              <div className="relative z-10 mb-6 flex justify-start pl-10 min-[900px]:justify-center min-[900px]:pl-0">
                <div className="inline-flex items-center gap-2.5 rounded-full border-2 border-terracotta bg-terracotta-soft px-5 py-2 shadow-parchment">
                  <span className="h-2.5 w-2.5 rounded-full bg-terracotta" aria-hidden="true" />
                  {compactHeading ? (
                    <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-terracotta sm:text-sm">
                      {OFFICIAL_BRANDING.dates.day2Label}
                    </h3>
                  ) : (
                    <h2 className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-terracotta sm:text-sm">
                      {OFFICIAL_BRANDING.dates.day2Label}
                    </h2>
                  )}
                </div>
              </div>

              <div className="relative">
                {day2Stops.map((stop, idx) => renderStop(stop, idx + day1Stops.length))}
              </div>
            </div>
          )}

          {/* 2027 BROCHURE LINEUP · SCHEDULE TBA */}
          {tbaStops.length > 0 && (
            <div className="scroll-mt-24 pt-4">
              <div className="relative z-10 mb-6 flex justify-start pl-10 min-[900px]:justify-center min-[900px]:pl-0">
                <div className="inline-flex items-center gap-2.5 rounded-full border-2 border-gold bg-parchment-card px-5 py-2 shadow-parchment">
                  <span className="h-2.5 w-2.5 rounded-full bg-gold" aria-hidden="true" />
                  {compactHeading ? (
                    <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-gold-text sm:text-sm">
                      2027 Brochure Lineup · Time Slots TBA ({tbaStops.length})
                    </h3>
                  ) : (
                    <h2 className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-gold-text sm:text-sm">
                      2027 Brochure Lineup · Time Slots TBA ({tbaStops.length})
                    </h2>
                  )}
                </div>
              </div>

              <div className="relative">
                {tbaStops.map((stop, idx) =>
                  renderStop(stop, idx + day1Stops.length + day2Stops.length),
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
