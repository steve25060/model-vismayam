import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, AtSign, Check, Clock, Copy, Phone } from 'lucide-react';
import { EventCard } from '../components/EventCard';
import { PageReveal, StaggerReveal } from '../components/MotionPrimitives';
import { getCommitteeBackdrop, getCommitteeVisual } from '../data/committeeVisuals';
import { committees, getCommitteeBySlug, getEventsByCommittee } from '../data/festData';
import { useSavedSchedule } from '../hooks/useSavedSchedule';
import { renderMultilingualText } from '../lib/textFormat';
import { toTelHref } from '../utils/clashChecker';

export function CommitteeDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const committee = slug ? getCommitteeBySlug(slug) : undefined;
  const { isSaved, toggleEvent, clashingIds } = useSavedSchedule();
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const copied = copiedSlug === (slug ?? null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [slug]);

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

  const committeeIndex = committees.findIndex((c) => c.id === committee.id);
  const prevCommittee =
    committeeIndex > 0 ? committees[committeeIndex - 1] : committees[committees.length - 1];
  const nextCommittee =
    committeeIndex < committees.length - 1 ? committees[committeeIndex + 1] : committees[0];

  const committeeEvents = getEventsByCommittee(committee.id);
  const leadTelHref = committee.leadPhone ? toTelHref(committee.leadPhone) : '';
  const RealmIcon = getCommitteeVisual(committee.id).icon;

  const handleCopyMicroSite = async () => {
    const shareUrl = window.location.href;
    const currentSlug = slug ?? null;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedSlug(currentSlug);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = shareUrl;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      try {
        temp.select();
        document.execCommand('copy');
        setCopiedSlug(currentSlug);
      } finally {
        temp.remove();
      }
    }
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedSlug(null);
      copyTimerRef.current = null;
    }, 2400);
  };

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

        <section
          style={{ background: getCommitteeBackdrop(committee.id) }}
          className="rounded-3xl border border-gold/40 p-6 shadow-parchment sm:p-8"
        >
          <div
            className={
              committee.bannerUrl
                ? 'lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-8'
                : undefined
            }
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-parchment-elevated px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
                  <RealmIcon className="h-3.5 w-3.5 text-navy" aria-hidden="true" />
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
              <p className="mt-1 font-script text-xl italic font-semibold text-terracotta">
                {renderMultilingualText(committee.tagline)}
              </p>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-navy-ink/90">
                {committee.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-gold/30 pt-5 text-sm">
                {leadTelHref && (
                  <a
                    href={leadTelHref}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-4 py-2 font-semibold text-parchment-elevated hover:bg-navy-hover"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Lead: {committee.leadName} ({committee.leadPhone})
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleCopyMicroSite}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gold/60 bg-parchment-elevated px-4 py-2 text-xs font-semibold text-navy transition-colors hover:bg-parchment-subtle"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-sage" aria-hidden="true" />
                      Link Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-gold-text" aria-hidden="true" />
                      Copy Micro-Site Link
                    </>
                  )}
                </button>
                {committee.instagramHandle && (
                  <span className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-parchment-hairline bg-parchment-elevated/80 px-3.5 py-2 text-xs font-medium text-navy/85">
                    <AtSign className="h-4 w-4 text-gold-text" aria-hidden="true" />
                    {committee.instagramHandle}
                  </span>
                )}
                <span className="sr-only" aria-live="polite">
                  {copied ? 'Committee micro-site link copied to clipboard.' : ''}
                </span>
              </div>
            </div>

            {committee.bannerUrl && (
              <div className="mt-6 overflow-hidden rounded-2xl border border-gold/45 bg-parchment/90 p-1.5 shadow-parchment lg:mt-0">
                <img
                  src={`${import.meta.env.BASE_URL}${committee.bannerUrl}`}
                  alt={`${committee.name} official forum banner`}
                  decoding="async"
                  className="block h-auto w-full rounded-xl"
                />
              </div>
            )}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-navy">
            Competitions by {renderMultilingualText(committee.shortName)} ({committeeEvents.length})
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

        {/* Previous / Next Committee Realm Navigation */}
        <nav
          aria-label="Browse neighboring committees"
          className="mt-12 grid gap-3 border-t border-parchment-hairline pt-6 sm:grid-cols-2"
        >
          <Link
            to={`/committees/${prevCommittee.slug}`}
            className="group flex min-h-[60px] items-center gap-3 rounded-2xl border border-parchment-hairline bg-parchment-card px-4 py-3 transition-colors hover:border-gold hover:bg-parchment-elevated"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-gold-text transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-gold-text">
                Previous Realm
              </span>
              <span className="block truncate font-display text-sm font-bold text-navy">
                {renderMultilingualText(prevCommittee.name)}
              </span>
            </div>
          </Link>

          <Link
            to={`/committees/${nextCommittee.slug}`}
            className="group flex min-h-[60px] items-center justify-end gap-3 rounded-2xl border border-parchment-hairline bg-parchment-card px-4 py-3 text-right transition-colors hover:border-gold hover:bg-parchment-elevated"
          >
            <div className="min-w-0">
              <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-gold-text">
                Next Realm
              </span>
              <span className="block truncate font-display text-sm font-bold text-navy">
                {renderMultilingualText(nextCommittee.name)}
              </span>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-gold-text transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </nav>
      </main>
    </PageReveal>
  );
}
