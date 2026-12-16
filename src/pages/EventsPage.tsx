import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, FilterX, Search, X } from 'lucide-react';
import { EventCard } from '../components/EventCard';
import { RealmQuizModal } from '../components/RealmQuizModal';
import { PageReveal, StaggerReveal } from '../components/MotionPrimitives';
import { committees, events } from '../data/festData';
import { useSavedSchedule } from '../hooks/useSavedSchedule';
import { toMinutes } from '../utils/clashChecker';

const VALID_COMMITTEE_IDS = new Set(committees.map((c) => c.id));

export function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isSaved, toggleEvent, clashingIds } = useSavedSchedule();

  const urlQuery = searchParams.get('q') ?? '';
  const rawCommitteeFilter = searchParams.get('committee') ?? 'all';
  const committeeFilter = VALID_COMMITTEE_IDS.has(rawCommitteeFilter) ? rawCommitteeFilter : 'all';
  const rawDay = searchParams.get('day') ?? 'all';
  const dayFilter = rawDay === 'Day 1' || rawDay === 'Day 2' ? rawDay : 'all';
  const rawFormat = searchParams.get('format') ?? 'all';
  const formatFilter = rawFormat === 'Solo' || rawFormat === 'Team' ? rawFormat : 'all';
  const rawSort = searchParams.get('sort') ?? 'default';
  const sortBy =
    rawSort === 'az' || rawSort === 'fee-asc' || rawSort === 'fee-desc' ? rawSort : 'default';

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [hasFiltered, setHasFiltered] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const lastPushedQueryRef = useRef(urlQuery);

  // Sync local searchInput cleanly when URL changes externally (e.g. Back/Forward or Nav link)
  useEffect(() => {
    if (urlQuery !== lastPushedQueryRef.current) {
      lastPushedQueryRef.current = urlQuery;
      setSearchInput(urlQuery);
    }
  }, [urlQuery]);

  const updateParam = (key: string, value: string) => {
    setHasFiltered(true);
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === '0') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlQuery.trim()) return;
    const id = window.setTimeout(() => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!trimmed) {
            next.delete('q');
            lastPushedQueryRef.current = '';
          } else {
            next.set('q', trimmed);
            lastPushedQueryRef.current = trimmed;
          }
          return next;
        },
        { replace: true },
      );
    }, 200);
    return () => window.clearTimeout(id);
  }, [searchInput, setSearchParams, urlQuery]);

  const resetFilters = () => {
    setHasFiltered(true);
    lastPushedQueryRef.current = '';
    setSearchInput('');
    setSearchParams({}, { replace: true });
  };

  const eventCountByCommittee = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const evt of events) {
      counts[evt.committeeId] = (counts[evt.committeeId] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredEvents = useMemo(() => {
    const needle = searchInput.trim().toLowerCase();
    const list = events.filter((evt) => {
      if (committeeFilter !== 'all' && evt.committeeId !== committeeFilter) return false;
      if (dayFilter !== 'all' && evt.day !== dayFilter) return false;
      if (formatFilter !== 'all') {
        const allowsSolo = evt.format === 'Solo' || /\bsolo\b/i.test(evt.teamSize);
        const allowsTeam = evt.format === 'Team' || /\b(duo|team|members)\b/i.test(evt.teamSize);
        if (formatFilter === 'Solo' && !allowsSolo) return false;
        if (formatFilter === 'Team' && !allowsTeam) return false;
      }

      if (needle) {
        const hay = `${evt.title} ${evt.subtitle ?? ''} ${evt.description} ${evt.coordinatorName}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });

    if (sortBy === 'az') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }));
    }
    if (sortBy === 'fee-asc') {
      return [...list].sort((a, b) => (a.fee ?? Number.MAX_SAFE_INTEGER) - (b.fee ?? Number.MAX_SAFE_INTEGER));
    }
    if (sortBy === 'fee-desc') {
      return [...list].sort((a, b) => (b.fee ?? -1) - (a.fee ?? -1));
    }
    const dayRank = (d?: string) => (d === 'Day 1' ? 1 : d === 'Day 2' ? 2 : 3);
    return [...list].sort((a, b) => {
      const dayDiff = dayRank(a.day) - dayRank(b.day);
      if (dayDiff !== 0) return dayDiff;
      const aMin = a.startTime ? toMinutes(a.startTime) : Number.MAX_SAFE_INTEGER;
      const bMin = b.startTime ? toMinutes(b.startTime) : Number.MAX_SAFE_INTEGER;
      if (aMin !== bMin) return aMin - bMin;
      return a.title.localeCompare(b.title, 'en', { sensitivity: 'base' });
    });
  }, [committeeFilter, dayFilter, formatFilter, searchInput, sortBy]);

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    sortBy !== 'default' ||
    committeeFilter !== 'all' ||
    dayFilter !== 'all' ||
    formatFilter !== 'all';

  return (
    <PageReveal>
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-parchment-hairline pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-gold-text">
              Model Vismayam 2027 · Directory
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">
              All Competitions ({events.length})
            </h1>
            <p className="mt-2 max-w-prose text-sm text-navy/80">
              Filter by committee, festival day, or Solo/Team format. Every filter updates the shareable URL.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setQuizOpen(true)}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start rounded-xl border border-terracotta/55 bg-terracotta-soft px-4 py-2.5 text-xs font-semibold text-terracotta shadow-sm transition-colors hover:border-terracotta hover:bg-terracotta/15 sm:self-auto sm:text-sm"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Not sure? 15s Find My Realm Quiz
          </button>
        </div>

        {/* Filter Bar */}
        <section
          aria-label="Filter events"
          className="mt-6 space-y-4 rounded-2xl border border-parchment-hairline bg-parchment-sand p-4 shadow-sm sm:p-5"
        >
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <label htmlFor="event-search" className="sr-only">
                Search competitions by name or coordinator
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-text"
                aria-hidden="true"
              />
              <input
                id="event-search"
                name="q"
                type="search"
                value={searchInput}
                onChange={(e) => {
                  setHasFiltered(true);
                  setSearchInput(e.target.value);
                }}
                autoComplete="off"
                enterKeyHint="search"
                placeholder="Search event or coordinator..."
                className="min-h-[44px] w-full rounded-xl border border-parchment-hairline bg-parchment-elevated py-2 pl-10 pr-11 text-sm text-navy placeholder:text-navy/75 focus:border-navy [&::-webkit-search-cancel-button]:hidden"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    lastPushedQueryRef.current = '';
                    setSearchInput('');
                    updateParam('q', '');
                  }}
                  aria-label="Clear search query"
                  className="absolute right-0.5 top-1/2 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-lg text-navy/75 hover:bg-parchment-subtle hover:text-navy"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="md:col-span-4">
              <label htmlFor="committee-filter" className="sr-only">
                Filter by committee
              </label>
              <select
                id="committee-filter"
                name="committee"
                value={committeeFilter}
                onChange={(e) => updateParam('committee', e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-parchment-hairline bg-parchment-elevated px-3.5 py-2 text-sm font-medium text-navy focus:border-navy"
              >
                <option value="all">All Committees ({committees.length})</option>
                {committees.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({eventCountByCommittee[c.id] ?? 0})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2 md:col-span-3 md:justify-end">
              <label htmlFor="event-sort" className="sr-only">
                Sort competitions
              </label>
              <select
                id="event-sort"
                name="sort"
                value={sortBy}
                onChange={(e) => updateParam('sort', e.target.value === 'default' ? '' : e.target.value)}
                className="min-h-[44px] flex-1 rounded-xl border border-parchment-hairline bg-parchment-elevated px-3 py-2 text-xs font-semibold text-navy focus:border-navy md:flex-none"
              >
                <option value="default">Sort: Date &amp; Time</option>
                <option value="az">Sort: A–Z</option>
                <option value="fee-asc">Fee: Low to High</option>
                <option value="fee-desc">Fee: High to Low</option>
              </select>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-terracotta/40 bg-terracotta-soft px-3.5 py-2 text-xs font-semibold text-terracotta hover:bg-terracotta/15"
                >
                  <FilterX className="h-4 w-4" aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {events.some((evt) => Boolean(evt.day)) && (
              <>
                {(['all', 'Day 1', 'Day 2'] as const).map((day) => (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={dayFilter === day}
                    onClick={() => updateParam('day', day)}
                    className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                      dayFilter === day
                        ? 'border-navy bg-navy text-parchment-elevated'
                        : 'border-parchment-hairline bg-parchment-elevated text-navy hover:border-gold'
                    }`}
                  >
                    {day === 'all' ? 'All Days' : day}
                  </button>
                ))}
                <span className="mx-1 hidden h-4 w-px bg-parchment-hairline sm:inline-block" aria-hidden="true" />
              </>
            )}

            {(['all', 'Solo', 'Team'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                aria-pressed={formatFilter === fmt}
                onClick={() => updateParam('format', fmt)}
                className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  formatFilter === fmt
                    ? 'border-navy bg-navy text-parchment-elevated'
                    : 'border-parchment-hairline bg-parchment-elevated text-navy hover:border-gold'
                }`}
              >
                {fmt === 'all' ? 'Solo & Team' : fmt}
              </button>
            ))}
          </div>
        </section>

        {/* Results Header */}
        <div className="mt-6 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-gold-text">
          <p className="tabular-nums" aria-live="polite">
            Showing {filteredEvents.length} of {events.length} competitions
          </p>
        </div>

        {/* Results Grid / Empty State */}
        {filteredEvents.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-parchment-hairline bg-parchment-card p-10 text-center">
            <h2 className="font-display text-xl font-bold text-navy">
              No Matching Competitions Found
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-navy/80">
              Try clearing one of your active filters or resetting all filters to view every competition.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated hover:bg-navy-hover"
            >
              Show All Events
            </button>
          </div>
        ) : (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((evt, idx) => (
              <StaggerReveal key={evt.id} index={idx} immediate={hasFiltered || hasActiveFilters}>
                <EventCard
                  event={evt}
                  headingLevel="h2"
                  isSaved={isSaved(evt.id)}
                  hasClash={clashingIds.has(evt.id)}
                  onToggleSave={toggleEvent}
                />
              </StaggerReveal>
            ))}
          </div>
        )}
        <RealmQuizModal open={quizOpen} onClose={() => setQuizOpen(false)} />
      </main>
    </PageReveal>
  );
}
