import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { formatTime12h, type ClashPair } from '../utils/clashChecker';

interface ClashBannerProps {
  clashes: ClashPair[];
  savedCount: number;
  scheduledCount?: number;
}

export function ClashBanner({ clashes, savedCount, scheduledCount = 0 }: ClashBannerProps) {
  if (savedCount === 0) return null;

  if (clashes.length === 0) {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-xl border border-sage/35 bg-sage-soft px-4 py-3.5 text-navy"
      >
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sage" aria-hidden="true" />
        <div className="min-w-0 text-sm">
          <p className="font-semibold text-sage">
            Zero Timing Clashes Detected ({savedCount} saved {savedCount === 1 ? 'event' : 'events'})
          </p>
          <p className="mt-0.5 text-navy/85">
            {scheduledCount > 0 ? (
              <>
                Your Day 1 &amp; Day 2 scheduled windows are completely clear. Download your{' '}
                <code className="rounded border border-sage/35 bg-parchment-elevated px-1.5 py-0.5 font-mono text-xs font-semibold text-navy">
                  .ics
                </code>{' '}
                calendar using the export button for quick offline access to your fest-day timings.
              </>
            ) : (
              <>
                Saved for your 2027 festival shortlist. Official Day 1 / Day 2 time slots will unlock clash checking and{' '}
                <code className="rounded border border-sage/35 bg-parchment-elevated px-1.5 py-0.5 font-mono text-xs font-semibold text-navy">
                  .ics
                </code>{' '}
                export once published.
              </>
            )}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="rounded-xl border-2 border-terracotta bg-terracotta-soft px-4 py-4 text-navy"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-bold uppercase tracking-wide text-terracotta">
            Schedule Clash Alert — {clashes.length}{' '}
            {clashes.length === 1 ? 'Overlap Found' : 'Overlaps Found'}
          </p>
          <p className="mt-1 text-sm text-navy/90">
            Per official fest rules, organizers cannot adjust timings on event day for overlapping registrations. Adjust one of the conflicting events:
          </p>
          <ul className="mt-2.5 space-y-1.5 text-sm">
            {clashes.map((pair) => (
              <li
                key={`${pair.a.id}-${pair.b.id}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-terracotta/25 bg-parchment-elevated px-3 py-2"
              >
                <span className="font-medium text-navy">
                  <Link className="inline-flex min-h-[32px] items-center underline hover:text-terracotta" to={`/events/${pair.a.slug}/`}>
                    {pair.a.title}
                  </Link>{' '}
                  ({formatTime12h(pair.a.startTime)}) overlaps{' '}
                  <Link className="inline-flex min-h-[32px] items-center underline hover:text-terracotta" to={`/events/${pair.b.slug}/`}>
                    {pair.b.title}
                  </Link>{' '}
                  ({formatTime12h(pair.b.startTime)})
                </span>
                <span className="rounded-full bg-terracotta px-2 py-0.5 text-xs font-bold text-parchment-elevated tabular-nums">
                  {pair.a.day ?? 'TBA'} · {pair.overlapMinutes} min clash
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
