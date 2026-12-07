import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Phone, QrCode } from 'lucide-react';
import { EventCard } from '../components/EventCard';
import { PageReveal, StaggerReveal } from '../components/MotionPrimitives';
import { committees, getCommitteeBySlug, getEventsByCommittee } from '../data/festData';
import { useSavedSchedule } from '../hooks/useSavedSchedule';
import { renderMultilingualText } from '../lib/textFormat';
import { toTelHref } from '../utils/clashChecker';

export function CommitteeDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const committee = slug ? getCommitteeBySlug(slug) : undefined;
  const { isSaved, toggleEvent, clashingIds } = useSavedSchedule();

  if (!committee) {
    return (
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-3xl font-bold text-navy">Committee Not Found</h1>
        <p className="mt-2 text-sm text-navy/80">
          Please select a committee from our directory.
        </p>
        <Link
          to="/committees"
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated"
        >
          All Committees
        </Link>
      </main>
    );
  }

  const committeeEvents = getEventsByCommittee(committee.id);
  const leadTelHref = committee.leadPhone ? toTelHref(committee.leadPhone) : '';

  return (
    <PageReveal>
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
        <Link
          to="/committees"
          className="mb-6 inline-flex min-h-[44px] items-center gap-1.5 py-2 text-sm font-semibold text-gold-text hover:text-navy"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All {committees.length} Committees
        </Link>

      <section className="rounded-3xl border border-parchment-hairline bg-parchment-card p-6 shadow-parchment sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full border border-gold/50 bg-parchment-subtle px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
            {committee.department}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
              committeeEvents.length > 0
                ? 'bg-sage-soft text-sage'
                : 'bg-terracotta-soft text-terracotta'
            }`}
          >
            {committeeEvents.length > 0 ? '2027 Lineup Live' : '2027 Lineup Updating'}
          </span>
        </div>

        <h1 className="mt-4 font-display text-3xl font-extrabold text-navy sm:text-4xl">
          {renderMultilingualText(committee.name)}
        </h1>
        <p className="mt-1 font-script text-xl italic font-semibold text-gold-text">
          {renderMultilingualText(committee.tagline)}
        </p>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-navy/85">
          {committee.description}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-parchment-hairline pt-5 text-sm">
          {leadTelHref && (
            <a
              href={leadTelHref}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-4 py-2 font-semibold text-parchment-elevated hover:bg-navy-hover"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Lead: {committee.leadName} ({committee.leadPhone})
            </a>
          )}
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-navy/70">
            <QrCode className="h-4 w-4 text-gold-text" aria-hidden="true" />
            Shareable QR Micro-Site: <code>/committees/{committee.slug}</code>
          </span>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-navy">
          Competitions by {committee.shortName} ({committeeEvents.length})
        </h2>

        {committeeEvents.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-gold/40 bg-parchment-card p-8 text-center">
            <Clock className="mx-auto h-8 w-8 text-terracotta" aria-hidden="true" />
            <h3 className="mt-3 font-display text-xl font-bold text-navy">
              Events Dropping Soon
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-navy/80">
              {renderMultilingualText(committee.name)} is finalizing its 2027 problem statements, timings, and registration links. Check back shortly or explore other live committees!
            </p>
            <Link
              to="/events"
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated"
            >
              Browse All Live Events
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {committeeEvents.map((evt, idx) => (
              <StaggerReveal key={evt.id} index={idx}>
                <EventCard
                  event={evt}
                  isSaved={isSaved(evt.id)}
                  hasClash={clashingIds.has(evt.id)}
                  onToggleSave={toggleEvent}
                />
              </StaggerReveal>
            ))}
          </div>
        )}
      </section>
      </main>
    </PageReveal>
  );
}
