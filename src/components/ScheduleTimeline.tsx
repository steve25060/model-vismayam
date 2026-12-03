import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  BookmarkCheck,
  BookmarkPlus,
  CalendarCheck2,
  Cpu,
  Download,
  ExternalLink,
  Flame,
  Gamepad2,
  Leaf,
  MapPin,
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
import type { FestEvent } from '../types/fest';
import { formatTime12h, toMinutes } from '../utils/clashChecker';
import { downloadScheduleIcs } from '../utils/icsExport';

type TimelineCategory =
  | 'All'
  | 'Ceremony'
  | 'Tech & Esports'
  | 'Cultural'
  | 'Commerce & Biz'
  | 'Lit & Legal'
  | 'Science & Eco';

const CATEGORY_CHIPS: TimelineCategory[] = [
  'All',
  'Ceremony',
  'Tech & Esports',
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
      return 'Tech & Esports';
    case 'cultural':
    case 'wdc':
      return 'Cultural';
    case 'commerce':
    case 'accounting':
    case 'connexion':
    case 'economics':
      return 'Commerce & Biz';
    case 'legal':
    case 'marathi':
    case 'mass-media':
      return 'Lit & Legal';
    case 'microbiology':
    case 'green-club':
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
  if (event.committeeId === 'cultural' || event.committeeId === 'wdc') {
    return <Music className="h-5 w-5 text-terracotta" aria-hidden="true" />;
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
    event.committeeId === 'connexion' ||
    event.committeeId === 'economics'
  ) {
    return <TrendingUp className="h-5 w-5 text-gold-text" aria-hidden="true" />;
  }
  return <Sparkles className="h-5 w-5 text-gold-text" aria-hidden="true" />;
}

interface TimelineStopItem {
  id: string;
  isCeremony?: boolean;
  day: 'Day 1' | 'Day 2';
  startTime: string;
  endTime: string;
  title: string;
  category: Exclude<TimelineCategory, 'All'>;
  committeeName: string;
  venue: string;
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
    'The ceremonial lamp is lit and Model Vismayam 2027 — वलय officially begins. Be seated early as opening addresses set the tone across all realms.',
};

interface ScheduleTimelineProps {
  compactHeading?: boolean;
}

export function ScheduleTimeline({ compactHeading = false }: ScheduleTimelineProps) {
  const [viewMode, setViewMode] = useState<'all' | 'saved'>('all');
  const [activeScrollDay, setActiveScrollDay] = useState<'Day 1' | 'Day 2'>('Day 1');
  const [categoryFilter, setCategoryFilter] = useState<TimelineCategory>('All');
  const [openStopIds, setOpenStopIds] = useState<Record<string, boolean>>({});
  const [visibleMap, setVisibleMap] = useState<Record<string, boolean>>({});
  const [litIds, setLitIds] = useState<Record<string, boolean>>({});
  const [confirmClear, setConfirmClear] = useState(false);

  const flowRef = useRef<HTMLDivElement | null>(null);
  const spineFillRef = useRef<HTMLSpanElement | null>(null);
  const day1MarkerRef = useRef<HTMLDivElement | null>(null);
  const day2MarkerRef = useRef<HTMLDivElement | null>(null);
  const stopRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const {
    savedEvents,
    clashes,
    clashingIds,
    totalFee,
    isSaved,
    toggleEvent,
    clearSchedule,
  } = useSavedSchedule();

  const { day1Stops, day2Stops, allStops } = useMemo(() => {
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
      .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));

    const d2 = filtered
      .filter((item) => item.day === 'Day 2')
      .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));

    return {
      day1Stops: d1,
      day2Stops: d2,
      allStops: [...d1, ...d2],
    };
  }, [categoryFilter, savedEvents, viewMode]);

  // Animate reveal + glowing spine fill, lit nodes, and active Day 1 / Day 2 tracking on scroll
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const rafReduced = window.requestAnimationFrame(() => {
        const allShown: Record<string, boolean> = {};
        allStops.forEach((s) => {
          allShown[s.id] = true;
        });
        setVisibleMap(allShown);
        setLitIds(allShown);
        if (spineFillRef.current) {
          spineFillRef.current.style.transform = 'scaleY(1)';
        }
      });
      return () => window.cancelAnimationFrame(rafReduced);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-stop-id');
            if (id) {
              setVisibleMap((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
            }
          }
        });
      },
      { threshold: 0.01, rootMargin: '120px 0px 80px 0px' },
    );

    allStops.forEach((s) => {
      const el = stopRefs.current[s.id];
      if (el) observer.observe(el);
    });

    let rafId = 0;
    const updateSpine = () => {
      const flow = flowRef.current;
      if (!flow) return;
      const rect = flow.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.65;
      const total = Math.max(rect.height, 1);
      const passed = triggerY - rect.top;
      const ratio = Math.max(0.06, Math.min(1, passed / total));

      // Update spine GPU transform directly without re-rendering 27 timeline cards every pixel
      if (spineFillRef.current) {
        spineFillRef.current.style.transform = `scaleY(${ratio.toFixed(4)})`;
      }

      const nextLit: Record<string, boolean> = {};
      const newlyVisible: string[] = [];
      allStops.forEach((s) => {
        const el = stopRefs.current[s.id];
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= window.innerHeight * 1.1) {
          newlyVisible.push(s.id);
        }
        if (r.top + 28 <= triggerY) {
          nextLit[s.id] = true;
        }
      });

      if (newlyVisible.length > 0) {
        setVisibleMap((prev) => {
          let changed = false;
          for (const id of newlyVisible) {
            if (!prev[id]) {
              changed = true;
              break;
            }
          }
          if (!changed) return prev;
          const merged = { ...prev };
          for (const id of newlyVisible) merged[id] = true;
          return merged;
        });
      }

      setLitIds((prev) => {
        const prevKeys = Object.keys(prev);
        const nextKeys = Object.keys(nextLit);
        if (prevKeys.length === nextKeys.length && nextKeys.every((k) => prev[k])) {
          return prev;
        }
        return nextLit;
      });

      const day2El = day2MarkerRef.current;
      let nextDay: 'Day 1' | 'Day 2' = 'Day 1';
      if (day2El) {
        const d2Rect = day2El.getBoundingClientRect();
        nextDay = d2Rect.top <= window.innerHeight * 0.55 ? 'Day 2' : 'Day 1';
      } else if (day1Stops.length === 0 && day2Stops.length > 0) {
        nextDay = 'Day 2';
      }
      setActiveScrollDay((prev) => (prev === nextDay ? prev : nextDay));
    };

    const onScroll = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(updateSpine);
    };

    rafId = window.requestAnimationFrame(updateSpine);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [allStops, day1Stops.length, day2Stops.length]);

  const toggleOpen = (id: string) => {
    setOpenStopIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const scrollToDay = (targetDay: 'Day 1' | 'Day 2') => {
    if (viewMode !== 'all') {
      setViewMode('all');
      window.setTimeout(() => {
        const el = targetDay === 'Day 1' ? day1MarkerRef.current : day2MarkerRef.current;
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
      return;
    }
    const el = targetDay === 'Day 1' ? day1MarkerRef.current : day2MarkerRef.current;
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderStop = (stop: TimelineStopItem, idx: number) => {
    const sideClass = idx % 2 === 0 ? 'l' : 'r';
    const isOpen = Boolean(openStopIds[stop.id]);
    const isShown = Boolean(visibleMap[stop.id]);
    const isLit = Boolean(litIds[stop.id]);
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
        className={`v-stop ${sideClass} ${isShown ? 'show' : ''} ${isLit ? 'lit' : ''}`}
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
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={`stop-body-${stop.id}`}
            onClick={() => toggleOpen(stop.id)}
            className="v-sh w-full text-left"
          >
            <span className="v-ic">
              <StopIcon event={evt ?? { committeeId: 'ceremony', slug: stop.id }} />
            </span>

            <div className="min-w-0 flex-1">
              <span className="block font-mono text-xs font-semibold text-gold-text tabular-nums">
                {formatTime12h(stop.startTime)} – {formatTime12h(stop.endTime)}
              </span>
              {compactHeading ? (
                <h4 className="mt-0.5 font-display text-sm font-bold leading-snug text-navy sm:text-base">
                  {renderMultilingualText(stop.title)}
                </h4>
              ) : (
                <h3 className="mt-0.5 font-display text-sm font-bold leading-snug text-navy sm:text-base">
                  {renderMultilingualText(stop.title)}
                </h3>
              )}
              <span className="mt-0.5 block text-xs font-semibold text-gold-text min-[900px]:hidden">
                {renderMultilingualText(stop.committeeName)}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {hasClash && (
                <span
                  title="Timing clash with another saved event"
                  className="inline-flex items-center gap-1 rounded-full bg-terracotta px-2.5 py-0.5 text-xs font-bold uppercase text-parchment-elevated"
                >
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                  Clash
                </span>
              )}
              <span className="v-pill hidden min-[900px]:inline-flex">
                {renderMultilingualText(stop.committeeName)}
              </span>
              <span className="v-chev" aria-hidden="true">
                <Plus className="h-4 w-4" />
              </span>
            </div>
          </button>

          <div id={`stop-body-${stop.id}`} className="v-body">
            <div>
              <p className="pt-3 text-xs leading-relaxed text-navy/85 sm:text-sm">
                {renderMultilingualText(stop.description)}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-navy/80">
                <span className="inline-flex items-center gap-1 font-medium">
                  <MapPin className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
                  {stop.venue}
                </span>
                {evt && (
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Users className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
                    {evt.teamSize} · ₹{evt.fee}
                  </span>
                )}
              </div>

              {evt && (
                <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-parchment-hairline/80 pt-3">
                  {evt.onSpotEntry ? (
                    <span className="inline-flex min-h-[44px] items-center rounded-lg bg-sage-soft px-3 py-2 text-xs font-semibold text-sage">
                      On-the-Spot Entry (₹{evt.fee})
                    </span>
                  ) : (
                    <a
                      href={evt.registrationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-navy px-3.5 py-2 text-xs font-semibold text-parchment-elevated hover:bg-navy-hover"
                    >
                      Register
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}

                  <button
                    type="button"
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
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-gold-text">
          Event Timeline · 22nd &amp; 23rd Jan 2027 (Provisional) · Now Viewing {activeScrollDay}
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
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-gold/45 bg-parchment-elevated px-4 py-3.5 shadow-sm sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <div>
              <span className="block font-mono text-xs font-bold uppercase tracking-widest text-gold-text">
                Status
              </span>
              <span className="text-sm font-bold text-navy">
                {savedEvents.length === 0
                  ? 'Tap + inside any stop to build your itinerary'
                  : `${savedEvents.length} Saved · ₹${totalFee} Total Fees`}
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
            <button
              type="button"
              onClick={() => downloadScheduleIcs(savedEvents)}
              disabled={savedEvents.length === 0}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-parchment-elevated transition-colors hover:bg-navy-hover disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download .ics ({savedEvents.length})
            </button>
            {savedEvents.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-terracotta/40 bg-terracotta-soft px-3.5 py-2 text-xs font-semibold text-terracotta hover:bg-terracotta/15"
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
          <ClashBanner clashes={clashes} savedCount={savedEvents.length} />
        )}

        {/* Day Jump / View Switch + Category Chips */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="inline-flex w-fit shrink-0 flex-wrap rounded-2xl border border-parchment-hairline bg-parchment-elevated p-1 sm:rounded-full">
            <button
              type="button"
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

          <div className="v-chips flex gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0">
            {CATEGORY_CHIPS.map((cat) => (
              <button
                key={cat}
                type="button"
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
        <div className="rounded-2xl border border-parchment-hairline bg-parchment-elevated p-10 text-center">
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
              ? 'View All Days, tap any stop to expand it, and click Save to build your clash-free itinerary.'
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
                <div className="inline-flex items-center gap-2.5 rounded-full border-2 border-gold bg-parchment-elevated px-5 py-2 shadow-parchment">
                  <span className="h-2.5 w-2.5 rounded-full bg-gold" aria-hidden="true" />
                  {compactHeading ? (
                    <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-navy sm:text-sm">
                      {OFFICIAL_BRANDING.dates.day1Label}
                    </h3>
                  ) : (
                    <h2 className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-navy sm:text-sm">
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
                <div className="inline-flex items-center gap-2.5 rounded-full border-2 border-terracotta bg-parchment-elevated px-5 py-2 shadow-parchment">
                  <span className="h-2.5 w-2.5 rounded-full bg-terracotta" aria-hidden="true" />
                  {compactHeading ? (
                    <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-navy sm:text-sm">
                      {OFFICIAL_BRANDING.dates.day2Label}
                    </h3>
                  ) : (
                    <h2 className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-navy sm:text-sm">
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
        </div>
      )}
    </div>
  );
}
