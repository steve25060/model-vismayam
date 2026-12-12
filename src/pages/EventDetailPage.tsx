import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  Clock,
  ExternalLink,
  FileWarning,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  Users,
} from 'lucide-react';
import { PageReveal } from '../components/MotionPrimitives';
import { EventCard } from '../components/EventCard';
import { events, getCommitteeById, getEventBySlug, getEventsByCommittee } from '../data/festData';
import { useSavedSchedule } from '../hooks/useSavedSchedule';
import { renderMultilingualText } from '../lib/textFormat';
import { eventsOverlap, formatTime12h, hasScheduledSlot, toTelHref } from '../utils/clashChecker';

type DetailTab = 'about' | 'rules' | 'timeline' | 'faqs' | 'contact';

export function EventDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const event = slug ? getEventBySlug(slug) : undefined;
  const [tabState, setTabState] = useState<{ slug?: string; tab: DetailTab }>({
    slug,
    tab: 'about',
  });
  const [copyState, setCopyState] = useState<{
    slug?: string;
    status: 'idle' | 'copied' | 'blocked';
  }>({
    slug,
    status: 'idle',
  });
  const activeTab = tabState.slug === slug ? tabState.tab : 'about';
  const copyStatus = copyState.slug === slug ? copyState.status : 'idle';
  const setActiveTab = (tab: DetailTab) => setTabState({ slug, tab });
  const setCopyStatus = (status: 'idle' | 'copied' | 'blocked') =>
    setCopyState({ slug, status });

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [slug]);

  const { isSaved, toggleEvent, savedEvents, clashingIds } = useSavedSchedule();

  if (!event) {
    return (
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-3xl font-bold text-navy">Competition Not Found</h1>
        <p className="mt-3 text-sm text-navy/80">
          The event URL you visited does not match an active 2027 competition.
        </p>
        <Link
          to="/events"
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated"
        >
          Browse All Events
        </Link>
      </main>
    );
  }

  const committee = getCommitteeById(event.committeeId);
  const saved = isSaved(event.id);
  const potentialClashes = savedEvents.filter((other) => eventsOverlap(event, other));

  const scheduleResetCopyStatus = (delayMs: number) => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      setCopyStatus('idle');
    }, delayMs);
  };

  const handleCopyShareLink = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopyStatus('copied');
        scheduleResetCopyStatus(2600);
        return;
      }
      throw new Error('Clipboard API unavailable');
    } catch {
      const temp = document.createElement('textarea');
      try {
        temp.value = shareUrl;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        const ok = document.execCommand('copy');
        setCopyStatus(ok ? 'copied' : 'blocked');
      } catch {
        setCopyStatus('blocked');
      } finally {
        temp.remove();
      }
      scheduleResetCopyStatus(3000);
    }
  };

  const faqs =
    event.faqs && event.faqs.length > 0
      ? event.faqs
      : [
          {
            q: 'Is valid college ID proof mandatory at check-in?',
            a: 'Yes. Per official fest rules, upload and carry your current academic year college ID card or fee receipt.',
          },
          {
            q: 'Can timings be adjusted if I register for another overlapping event?',
            a: 'No. Organizers cannot adjust schedules on event day. Check your personal timetable on the /schedule Clash Checker before registering.',
          },
        ];

  const totalRounds = event.rounds?.length ?? event.roundsCount ?? 1;
  const coordinatorTelHref = toTelHref(event.coordinatorPhone);
  const teacherPhones = event.teacherHeadPhone
    ? event.teacherHeadPhone
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean)
    : [];
  const showSeparateTeacherHead =
    Boolean(event.teacherHeadName) && event.teacherHeadName !== event.coordinatorName;

  const tabs: { id: DetailTab; label: string }[] = [
    { id: 'about', label: 'About' },
    { id: 'rules', label: `Rules (${event.rules.length})` },
    { id: 'timeline', label: 'Timeline' },
    { id: 'faqs', label: `FAQs (${faqs.length})` },
    { id: 'contact', label: 'Contact' },
  ];

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx = -1;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;

    if (nextIdx >= 0) {
      e.preventDefault();
      const targetTab = tabs[nextIdx];
      setActiveTab(targetTab.id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <PageReveal>
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/events"
            className="inline-flex min-h-[44px] items-center gap-1.5 py-2 text-sm font-semibold text-gold-text hover:text-navy"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to All Competitions
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-parchment-hairline bg-parchment-elevated px-3.5 py-2 text-xs font-semibold text-navy hover:border-gold"
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check className="h-4 w-4 text-sage" aria-hidden="true" />
                  Share Link Copied
                </>
              ) : copyStatus === 'blocked' ? (
                <>
                  <Share2 className="h-4 w-4 text-terracotta" aria-hidden="true" />
                  Copy URL from Address Bar
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4 text-gold-text" aria-hidden="true" />
                  Copy Share Link
                </>
              )}
            </button>
            <span role="status" aria-live="polite" className="sr-only">
              {copyStatus === 'copied'
                ? 'Competition share link copied to clipboard.'
                : copyStatus === 'blocked'
                  ? 'Clipboard access blocked. Copy the URL from your browser address bar.'
                  : ''}
            </span>
          </div>
        </div>

        {/* Header Card */}
        <section className="rounded-3xl border border-parchment-hairline bg-parchment-card p-6 shadow-parchment sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            {committee && (
              <Link
                to={`/committees/${committee.slug}`}
                className="inline-flex min-h-[44px] items-center rounded-full border border-gold/50 bg-parchment-subtle px-3.5 py-1.5 text-xs font-semibold text-gold-text hover:bg-parchment-hairline/50"
              >
                {committee.name}
              </Link>
            )}
            {event.isFlagship && (
              <span className="rounded-full bg-navy px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F3DDA8]">
                Flagship Event
              </span>
            )}
            {event.preSub && (
              <span className="inline-flex items-center gap-1 rounded-full bg-terracotta-soft px-3 py-1 text-xs font-semibold text-terracotta">
                <FileWarning className="h-3.5 w-3.5" aria-hidden="true" />
                Pre-Submission Required
                {event.preSubDeadline ? ` · ${event.preSubDeadline}` : ''}
              </span>
            )}
            {event.onSpotEntry && (
              <span className="rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-sage">
                On-the-Spot Entry Available
              </span>
            )}
          </div>

          <h1 className="mt-4 font-display text-3xl font-extrabold text-navy sm:text-4xl">
            {renderMultilingualText(event.title)}
          </h1>
          {event.subtitle && (
            <p className="mt-1 font-script text-xl italic font-semibold text-gold-text">
              {renderMultilingualText(event.subtitle)}
            </p>
          )}

          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-parchment-hairline bg-parchment p-4 sm:grid-cols-4">
            <div>
              <dt className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Schedule
              </dt>
              <dd className="mt-1 text-sm font-bold text-navy tabular-nums">
                {event.day ?? 'Dates TBA'}
                <span className="block text-xs font-medium text-navy/80">
                  {event.startTime && event.endTime
                    ? `${formatTime12h(event.startTime)} – ${formatTime12h(event.endTime)}`
                    : 'Timings TBA'}
                </span>
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                Format
              </dt>
              <dd className="mt-1 text-sm font-bold text-navy">
                {event.format}
                <span className="block text-xs font-medium text-navy/80">{event.teamSize}</span>
              </dd>
            </div>

            <div>
              <dt className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Venue
              </dt>
              <dd className="mt-1 text-sm font-bold text-navy">
                {event.venue ?? 'Venue TBA'}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-gold-text">
                Entry Fee
              </dt>
              <dd className="mt-1 font-display text-xl font-extrabold text-navy tabular-nums">
                {event.feeLabel ?? (event.fee !== null ? `₹${event.fee}` : 'TBA')}
                {event.prizePool && (
                  <span className="block font-sans text-xs font-medium text-sage">
                    {event.prizePool}
                  </span>
                )}
              </dd>
            </div>
          </dl>

          {potentialClashes.length > 0 && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-terracotta/50 bg-terracotta-soft px-4 py-3 text-sm text-navy">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
              <div>
                <p className="font-semibold text-terracotta">
                  Overlaps with your saved schedule on {event.day}
                </p>
                <p className="mt-0.5 text-xs text-navy/85">
                  Conflicts with:{' '}
                  {potentialClashes.map((c, idx) => (
                    <span key={c.id}>
                      {idx > 0 ? ', ' : ''}
                      {renderMultilingualText(c.title)} ({formatTime12h(c.startTime)}–{formatTime12h(c.endTime)})
                    </span>
                  ))}
                  .
                </p>
              </div>
            </div>
          )}

          {/* Primary Action CTAs */}
          <div className="mt-6 flex flex-wrap gap-3">
            {event.onSpotEntry ? (
              <span className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-sage px-5 py-3 text-sm font-semibold text-parchment-elevated">
                On-the-Spot Venue Registration (No Form Needed)
              </span>
            ) : event.registrationUrl ? (
              <a
                href={event.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-navy px-6 py-3 text-sm font-semibold text-parchment-elevated hover:bg-navy-hover"
              >
                Register Now
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <span className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-gold/55 bg-parchment-sand px-5 py-3 text-sm font-semibold text-gold-text">
                Registration Link Opening Soon
              </span>
            )}

            {event.whatsappUrl && (
              <a
                href={event.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-sage bg-sage-soft px-5 py-3 text-sm font-semibold text-sage hover:bg-sage/15"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Join WhatsApp Group
              </a>
            )}

            <button
              type="button"
              onClick={() => toggleEvent(event.id)}
              aria-pressed={saved}
              className={`inline-flex min-h-[46px] items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-colors ${
                saved
                  ? 'border-gold bg-parchment-subtle text-gold-text'
                  : 'border-parchment-hairline bg-parchment text-navy hover:border-gold'
              }`}
            >
              {saved ? (
                <>
                  <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                  Saved in My Schedule
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
                  Add to My Schedule
                </>
              )}
            </button>
          </div>
        </section>

        {/* Interactive Tabs: About · Rules · Timeline · FAQs · Contact */}
        <section className="mt-8 rounded-3xl border border-parchment-hairline bg-parchment-card p-6 sm:p-8">
          <div
            role="tablist"
            aria-label="Event information sections"
            className="flex flex-wrap gap-2 border-b border-parchment-hairline pb-4"
          >
            {tabs.map((tab, idx) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`relative min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-navy text-parchment-elevated'
                      : 'bg-parchment text-navy/85 hover:bg-parchment-subtle hover:text-navy'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="event-detail-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-navy"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6">
            <div
              id="panel-about"
              role="tabpanel"
              aria-labelledby="tab-about"
              tabIndex={0}
              hidden={activeTab !== 'about'}
              className="space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-navy">About This Competition</h2>
              <p className="max-w-prose leading-relaxed text-navy/85">{event.description}</p>
              {event.topics && event.topics.length > 0 && (
                <div className="rounded-2xl border border-parchment-hairline bg-parchment p-5">
                  <h3 className="font-display text-sm font-bold uppercase tracking-wider text-gold-text">
                    Themes / Topics
                  </h3>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-navy/90">
                    {event.topics.map((topic, idx) => (
                      <li key={`${idx}-${topic.slice(0, 24)}`}>{topic}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div
              id="panel-rules"
              role="tabpanel"
              aria-labelledby="tab-rules"
              tabIndex={0}
              hidden={activeTab !== 'rules'}
            >
              <h2 className="font-display text-xl font-bold text-navy">
                Official Rules &amp; Guidelines
              </h2>
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-navy/90">
                {event.rules.map((rule, idx) => (
                  <li
                    key={`${idx}-${rule.slice(0, 24)}`}
                    className="flex items-start gap-3 rounded-xl border border-parchment-hairline/70 bg-parchment p-3.5"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-parchment-elevated tabular-nums"
                    >
                      {idx + 1}
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div
              id="panel-timeline"
              role="tabpanel"
              aria-labelledby="tab-timeline"
              tabIndex={0}
              hidden={activeTab !== 'timeline'}
              className="space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-navy">Rounds &amp; Timeline</h2>
              <p className="text-sm text-navy/85">
                {hasScheduledSlot(event) ? (
                  <>
                    Reporting time is <strong>30 minutes prior</strong> to the slot start ({event.day},{' '}
                    {formatTime12h(event.startTime)} – {formatTime12h(event.endTime)}) at{' '}
                    <strong>{event.venue ?? 'Venue TBA'}</strong>.
                  </>
                ) : (
                  <>
                    Reporting is <strong>30 minutes prior</strong> to the scheduled round. Exact timings and room allocations for this{' '}
                    <strong>{totalRounds}-round</strong> event will be published shortly.
                  </>
                )}
              </p>
              <div className="space-y-3">
                {(event.rounds ?? ['Single Championship Round']).map((round, idx) => (
                  <div
                    key={`${idx}-${round.slice(0, 24)}`}
                    className="flex items-center gap-3 rounded-xl border border-parchment-hairline bg-parchment px-4 py-3"
                  >
                    <span className="rounded-md bg-gold/20 px-2.5 py-1 font-display text-xs font-bold text-gold-text tabular-nums">
                      Stage {idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-navy">{round}</span>
                  </div>
                ))}
              </div>
            </div>

            <div
              id="panel-faqs"
              role="tabpanel"
              aria-labelledby="tab-faqs"
              tabIndex={0}
              hidden={activeTab !== 'faqs'}
              className="space-y-3"
            >
              <h2 className="font-display text-xl font-bold text-navy">
                Frequently Asked Questions
              </h2>
              {faqs.map((faq, idx) => (
                <div
                  key={`${idx}-${faq.q.slice(0, 24)}`}
                  className="rounded-xl border border-parchment-hairline bg-parchment p-4"
                >
                  <h3 className="font-semibold text-navy">{faq.q}</h3>
                  <p className="mt-1.5 text-sm text-navy/80">{faq.a}</p>
                </div>
              ))}
            </div>

            <div
              id="panel-contact"
              role="tabpanel"
              aria-labelledby="tab-contact"
              tabIndex={0}
              hidden={activeTab !== 'contact'}
              className="space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-navy">
                Coordinator &amp; Faculty Desk
              </h2>
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-parchment-hairline bg-parchment p-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold-text">
                    {showSeparateTeacherHead
                      ? `Student Lead · ${committee?.shortName ?? 'Event Desk'}`
                      : `Faculty Event Head · ${committee?.shortName ?? 'Event Desk'}`}
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-navy">
                    {renderMultilingualText(event.coordinatorName)}
                  </p>
                  {event.coordinatorPhone && (
                    <p className="mt-0.5 text-sm text-navy/80 tabular-nums">
                      +91 {event.coordinatorPhone}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-3">
                  {coordinatorTelHref && (
                    <a
                      href={coordinatorTelHref}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-parchment-elevated hover:bg-navy-hover"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      {showSeparateTeacherHead ? 'Call Coordinator' : 'Call Event Head'}
                    </a>
                  )}
                  {event.whatsappUrl && (
                    <a
                      href={event.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-sage bg-sage-soft px-4 py-2.5 text-sm font-semibold text-sage"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      WhatsApp Desk
                    </a>
                  )}
                </div>
              </div>

              {showSeparateTeacherHead && event.teacherHeadName && (
                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-parchment-hairline bg-parchment p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold-text">
                      Teacher Event Head · {committee?.shortName ?? 'Faculty Desk'}
                    </p>
                    <p className="mt-1 font-display text-xl font-bold text-navy">
                      {renderMultilingualText(event.teacherHeadName)}
                    </p>
                    {teacherPhones.length > 0 && (
                      <p className="mt-0.5 text-sm text-navy/80 tabular-nums">
                        {teacherPhones.map((ph) => `+91 ${ph}`).join(' · ')}
                      </p>
                    )}
                  </div>

                  {teacherPhones.length > 0 && (
                    <div className="flex flex-wrap gap-2.5">
                      {teacherPhones.map((ph) => {
                        const href = toTelHref(ph);
                        if (!href) return null;
                        return (
                          <a
                            key={ph}
                            href={href}
                            aria-label={`Call teacher head at +91 ${ph}`}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gold bg-parchment-elevated px-4 py-2.5 text-sm font-semibold text-navy hover:bg-parchment-subtle"
                          >
                            <Phone className="h-4 w-4 text-gold-text" aria-hidden="true" />
                            {teacherPhones.length > 1 ? `Call ${ph}` : 'Call Teacher Head'}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Related Competitions */}
        {(() => {
          const sameCommittee = getEventsByCommittee(event.committeeId).filter((e) => e.id !== event.id);
          const related =
            sameCommittee.length > 0
              ? sameCommittee.slice(0, 3)
              : events.filter((e) => e.id !== event.id).slice(0, 3);
          if (related.length === 0) return null;
          return (
            <section className="mt-10 border-t border-parchment-hairline pt-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-navy">
                  {sameCommittee.length > 0 && committee
                    ? `More from ${committee.shortName}`
                    : 'Explore More Competitions'}
                </h2>
                <Link
                  to="/events"
                  className="text-sm font-semibold text-gold-text underline-offset-4 hover:text-navy hover:underline"
                >
                  View all {events.length} events
                </Link>
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((rel) => (
                  <EventCard
                    key={rel.id}
                    event={rel}
                    isSaved={isSaved(rel.id)}
                    hasClash={clashingIds.has(rel.id)}
                    onToggleSave={toggleEvent}
                  />
                ))}
              </div>
            </section>
          );
        })()}
      </main>
    </PageReveal>
  );
}
