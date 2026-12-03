import { Link } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { PageReveal } from '../components/MotionPrimitives';
import { committees, events, getCommitteeById } from '../data/festData';
import { OFFICIAL_BRANDING } from '../lib/branding';
import { formatTime12h, toMinutes } from '../utils/clashChecker';

export function BrochurePage() {
  const day1 = events
    .filter((e) => e.day === 'Day 1')
    .slice()
    .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));
  const day2 = events
    .filter((e) => e.day === 'Day 2')
    .slice()
    .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));

  return (
    <PageReveal className="print:!transform-none print:!opacity-100">
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 print:max-w-none print:p-0">
      {/* Screen-only toolbar */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-parchment-hairline bg-parchment-elevated p-4 shadow-sm">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-1.5 py-2 text-sm font-semibold text-gold-text hover:text-navy"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Home
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated hover:bg-navy-hover"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Print / Save Official PDF Brochure
        </button>
      </div>

      {/* Printable Brochure Document */}
      <article className="space-y-8 rounded-3xl border border-parchment-hairline bg-parchment-elevated p-6 sm:p-10 print:rounded-none print:border-0 print:bg-white print:p-0">
        {/* Cover Header */}
        <div role="region" aria-label="Official Brochure Header" className="border-b-2 border-gold pb-6 text-center">
          <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-gold-text">
            {OFFICIAL_BRANDING.trustAndCollege}
          </p>
          <p className="mx-auto mt-1 max-w-2xl text-xs text-navy/80">
            {OFFICIAL_BRANDING.accreditation}
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold text-navy">
            {OFFICIAL_BRANDING.festTitle}
          </h1>
          <p className="mt-1 font-script text-2xl italic font-bold text-gold-text">
            {OFFICIAL_BRANDING.themeEnglish}{' '}
            <span className="font-devanagari-clean not-italic text-terracotta">
              {OFFICIAL_BRANDING.themeDevanagari}
            </span>{' '}
            · {OFFICIAL_BRANDING.themeTagline}
          </p>
          <p className="mt-3 text-sm font-semibold text-navy">
            {OFFICIAL_BRANDING.dates.day1Label} &amp; {OFFICIAL_BRANDING.dates.day2Label}
          </p>
        </div>

        {/* Master Schedule Summary */}
        <section className="print-break-inside-avoid grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="border-b border-parchment-hairline pb-2 font-display text-lg font-bold text-navy">
              Day 1 Timetable ({day1.length} Events)
            </h2>
            <p className="mt-1 text-xs font-semibold text-gold-text">
              {OFFICIAL_BRANDING.dates.inauguration}
            </p>
            <ul className="mt-3 space-y-1.5 text-xs">
              {day1.map((e) => (
                <li key={e.id} className="flex justify-between gap-2 border-b border-parchment-hairline/50 py-1">
                  <span className="font-semibold text-navy">{e.title}</span>
                  <span className="shrink-0 tabular-nums text-navy/80">
                    {formatTime12h(e.startTime)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="border-b border-parchment-hairline pb-2 font-display text-lg font-bold text-navy">
              Day 2 Timetable ({day2.length} Events)
            </h2>
            <p className="mt-1 text-xs font-semibold text-gold-text">
              {OFFICIAL_BRANDING.dates.day2Label}
            </p>
            <ul className="mt-3 space-y-1.5 text-xs">
              {day2.map((e) => (
                <li key={e.id} className="flex justify-between gap-2 border-b border-parchment-hairline/50 py-1">
                  <span className="font-semibold text-navy">{e.title}</span>
                  <span className="shrink-0 tabular-nums text-navy/80">
                    {formatTime12h(e.startTime)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* All Event Cards Compiled for Print */}
        <section className="print-break-before space-y-4">
          <h2 className="border-b-2 border-gold pb-2 font-display text-2xl font-bold text-navy">
            Competition Compendium ({events.length} Live Events · {committees.length} Committees)
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            {events.map((evt) => {
              const committee = getCommitteeById(evt.committeeId);
              return (
                <div
                  key={evt.id}
                  className="print-break-inside-avoid rounded-xl border border-parchment-hairline bg-parchment p-4 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold uppercase tracking-wider text-gold-text">
                        {committee?.name ?? evt.committeeId}
                      </p>
                      <h3 className="mt-0.5 font-display text-base font-bold text-navy">
                        {evt.title}
                      </h3>
                    </div>
                    <span className="rounded bg-navy px-2 py-0.5 font-bold text-white tabular-nums">
                      ₹{evt.fee}
                    </span>
                  </div>

                  <p className="mt-1.5 font-semibold text-navy/85 tabular-nums">
                    {evt.day} · {formatTime12h(evt.startTime)}–{formatTime12h(evt.endTime)} ·{' '}
                    {evt.teamSize} · {evt.venue}
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-navy/85">
                    {evt.rules.slice(0, 5).map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                  <p className="mt-2 border-t border-parchment-hairline pt-1.5 font-semibold text-navy">
                    Coordinator: {evt.coordinatorName} (+91 {evt.coordinatorPhone})
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </article>
      </main>
    </PageReveal>
  );
}
