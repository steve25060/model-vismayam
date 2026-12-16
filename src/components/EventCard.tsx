import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookmarkCheck,
  BookmarkPlus,
  Clock,
  Users,
} from 'lucide-react';
import { getCommitteeById } from '../data/festData';
import { renderMultilingualText } from '../lib/textFormat';
import type { FestEvent } from '../types/fest';
import { formatEventSlot } from '../utils/clashChecker';
import { formatPerPersonFee, getFeeSplitInfo } from '../utils/feeSplit';

interface EventCardProps {
  event: FestEvent;
  isSaved: boolean;
  hasClash?: boolean;
  headingLevel?: 'h2' | 'h3';
  onToggleSave: (eventId: string) => void;
}

export function EventCard({
  event,
  isSaved,
  hasClash = false,
  headingLevel = 'h3',
  onToggleSave,
}: EventCardProps) {
  const committee = getCommitteeById(event.committeeId);
  const HeadingTag = headingLevel;
  const feeSplit = getFeeSplitInfo(event);
  const perPersonLabel =
    event.fee !== null && feeSplit.kind === 'fixed' && feeSplit.fixedSize
      ? formatPerPersonFee(event.fee, feeSplit.fixedSize)
      : null;

  return (
    <article
      className={`group flex h-full flex-col justify-between rounded-2xl border bg-parchment-card p-5 shadow-parchment transition-[transform,border-color,box-shadow] duration-200 lg:hover:-translate-y-1 ${
        hasClash
          ? 'border-terracotta ring-1 ring-terracotta/40'
          : 'border-parchment-hairline hover:border-gold'
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full border border-gold/45 bg-parchment-sand px-2.5 py-0.5 text-xs font-semibold text-gold-text">
            {renderMultilingualText(committee?.shortName ?? event.committeeId)}
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
            {event.isFlagship && (
              <span className="rounded-full bg-navy px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[#F3DDA8]">
                Flagship
              </span>
            )}
            {event.onSpotEntry && (
              <span className="rounded-full border border-sage/25 bg-sage-soft px-2.5 py-0.5 text-xs font-semibold text-sage">
                Spot Entry
              </span>
            )}
          </div>
        </div>

        {event.posterUrl && (
          <Link
            to={`/events/${event.slug}`}
            aria-label={`Open ${event.title} competition page`}
            className="mt-3 block overflow-hidden rounded-2xl border border-gold/45 bg-parchment/90 p-1 shadow-parchment transition-transform duration-200 hover:-translate-y-0.5"
          >
            <img
              src={`${import.meta.env.BASE_URL}${event.posterUrl}`}
              alt={`${event.title} official event poster`}
              width={1280}
              height={720}
              loading="lazy"
              decoding="async"
              className="block aspect-video h-auto w-full rounded-xl object-cover"
            />
          </Link>
        )}

        <HeadingTag className="mt-2 font-display text-lg font-bold leading-snug text-navy">
          <Link
            to={`/events/${event.slug}`}
            className="inline-flex min-h-[44px] items-center py-1 transition-colors hover:text-gold-text"
          >
            {renderMultilingualText(event.title)}
          </Link>
        </HeadingTag>
        {event.subtitle && (
          <p className="mt-0.5 text-xs font-medium text-gold-text">
            {renderMultilingualText(event.subtitle)}
          </p>
        )}

        <p
          className={`mt-2 text-sm leading-relaxed text-navy-ink/90 ${
            event.posterUrl ? 'line-clamp-1' : 'line-clamp-2'
          }`}
          title={event.description}
        >
          {renderMultilingualText(event.description)}
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-parchment-hairline/70 pt-3 text-xs text-navy-ink/90">
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">Schedule</dt>
            <Clock className="h-3.5 w-3.5 shrink-0 text-gold-text" aria-hidden="true" />
            <dd className="tabular-nums font-medium">
              {formatEventSlot(event)}
            </dd>
          </div>
          <div className="flex items-center gap-1.5">
            <dt className="sr-only">Team Size</dt>
            <Users className="h-3.5 w-3.5 shrink-0 text-gold-text" aria-hidden="true" />
            <dd>{event.teamSize}</dd>
          </div>
        </dl>

        {hasClash && (
          <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-terracotta-soft px-2.5 py-1.5 text-xs font-semibold text-terracotta">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Time clash with another saved event
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-parchment-hairline pt-3.5">
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-navy/80">
            Entry Fee
          </span>
          <span className="font-sans text-base font-bold text-navy tabular-nums">
            {event.feeLabel ?? (event.fee !== null ? `₹${event.fee}` : 'Fee TBA')}
          </span>
          {perPersonLabel && (
            <span className="ml-1.5 inline-block rounded-full bg-sage-soft px-2 py-0.5 text-[11px] font-semibold text-sage tabular-nums">
              {perPersonLabel}
            </span>
          )}
          {event.fee !== null && event.fee !== 0 && (
            <span className="block text-[11px] font-medium leading-tight text-gold-text">
              Amount will be collected on event day
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onToggleSave(event.id)}
            aria-pressed={isSaved}
            title={isSaved ? 'Remove from My Schedule' : 'Add to My Schedule'}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
              isSaved
                ? 'border-sage bg-sage-soft text-sage hover:bg-sage/15'
                : 'border-parchment-hairline bg-parchment-elevated text-navy hover:border-gold hover:bg-parchment-subtle'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                Saved
              </>
            ) : (
              <>
                <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
                Schedule
              </>
            )}
          </motion.button>

          <Link
            to={`/events/${event.slug}`}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg bg-navy px-3.5 py-2 text-xs font-semibold text-parchment-elevated transition-all hover:bg-navy-hover group-hover:shadow-sm"
          >
            Details
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
