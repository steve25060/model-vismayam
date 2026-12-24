import { Link } from 'react-router-dom';
import { CalendarDays, Compass, Sparkles } from 'lucide-react';
import { PageReveal } from '../components/MotionPrimitives';
import { ScheduleTimeline } from '../components/ScheduleTimeline';
import { OFFICIAL_BRANDING } from '../lib/branding';

export function SchedulePage() {
  return (
    <PageReveal>
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 rounded-3xl border border-gold/40 bg-parchment-card p-5 shadow-parchment sm:flex-row sm:items-center sm:p-6">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.18em] text-gold-text">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Festival Dates &amp; Clash Checker
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-navy sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 text-gold-text" aria-hidden="true" />
                {OFFICIAL_BRANDING.dates.day1Label}
              </span>
              <span aria-hidden="true" className="hidden text-gold-text sm:inline">·</span>
              <span>{OFFICIAL_BRANDING.dates.day2Label}</span>
            </div>
          </div>

          <Link
            to="/events/"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-parchment-elevated transition-transform hover:-translate-y-0.5 hover:bg-navy-hover sm:text-sm"
          >
            <Compass className="h-4 w-4 text-gold-soft" aria-hidden="true" />
            Browse Events to Save
          </Link>
        </div>

        <ScheduleTimeline />
      </main>
    </PageReveal>
  );
}
