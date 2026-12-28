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
  MessageCircle,
  Phone,
  Share2,
  Users,
} from 'lucide-react';
import { PageReveal } from '../components/MotionPrimitives';
import { EventCard } from '../components/EventCard';
import { events, getCommitteeById, getEventBySlug, getEventsByCommittee } from '../data/festData';
import { useSavedSchedule } from '../hooks/useSavedSchedule';
import { OFFICIAL_BRANDING } from '../lib/branding';
import { renderMultilingualText } from '../lib/textFormat';
import {
  eventsOverlap,
  formatEventDate,
  formatTime12h,
  hasScheduledSlot,
  toTelHref,
} from '../utils/clashChecker';
import { copyTextToClipboard, toSafeHttpsUrl } from '../utils/safeUrl';
import { toSquadPitchWhatsAppHref, toWhatsAppCoordinatorHref } from '../utils/whatsapp';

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
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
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
          to="/events/"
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
    if (!isMountedRef.current) return;
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      if (isMountedRef.current) setCopyStatus('idle');
    }, delayMs);
  };

  const safeRegistrationUrl = toSafeHttpsUrl(event.registrationUrl, [
    'docs.google.com',
    'forms.gle',
  ]);
  const handleCopyShareLink = async () => {
    const shareUrl = `${OFFICIAL_BRANDING.socials.website}/events/${event.slug}/`;
    const ok = await copyTextToClipboard(shareUrl);
    if (!isMountedRef.current) return;
    setCopyStatus(ok ? 'copied' : 'blocked');
    scheduleResetCopyStatus(ok ? 2600 : 3000);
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
            a: 'No. Organizers cannot adjust schedules on event day. Check your personal timetable on the Schedule & Clash Checker page before registering.',
          },
          {
            q: 'How and when is the entry fee collected?',
            a: 'Registrations are submitted online via the Google Form, and the entry fee is collected in person on the day of the event at check-in.',
          },
        ];

  const totalRounds = event.rounds?.length ?? event.roundsCount ?? 1;
  const coordinatorNames = event.coordinatorName
    .split(',')
    .map((n) => n.trim())
    .filter(Boolean);
  const coordinatorPhones = event.coordinatorPhone
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  const squadPitchHref = toSquadPitchWhatsAppHref(
    event,
    committee?.name,
  );

  const callableCoordinatorPhones = coordinatorPhones
    .map((phone, idx) => {
      const matchedName =
        coordinatorPhones.length > 1 && coordinatorNames.length === coordinatorPhones.length
          ? coordinatorNames[idx]
          : coordinatorNames[0] || event.coordinatorName;
      return {
        phone,
        digits: phone.replace(/[^\d]/g, ''),
        name: matchedName,
        label:
          coordinatorPhones.length > 1 && coordinatorNames.length === coordinatorPhones.length
            ? `Call ${coordinatorNames[idx]}`
            : coordinatorPhones.length > 1
              ? `Call ${phone}`
              : 'Call Coordinator',
        whatsappLabel:
          coordinatorPhones.length > 1 && coordinatorNames.length === coordinatorPhones.length
            ? `WhatsApp ${coordinatorNames[idx]}`
            : 'WhatsApp Coordinator',
        href: toTelHref(phone),
        whatsappHref: toWhatsAppCoordinatorHref(phone, matchedName ?? event.coordinatorName, event.title),
      };
    })
    .filter((entry) => entry.digits.length >= 10 && entry.href);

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
      if (targetTab) setActiveTab(targetTab.id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <PageReveal>
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 sm:mb-6">
          <Link
            to="/events/"
            className="inline-flex min-h-[44px] items-center gap-1.5 py-1.5 text-sm font-semibold text-gold-text hover:text-navy"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to All Competitions
          </Link>

          <div className="flex w-full items-center gap-2 sm:w-auto">
            <a
              href={squadPitchHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-sage px-2.5 py-2 text-[11px] font-semibold text-parchment-elevated hover:bg-sage/90 sm:flex-none sm:px-3.5 sm:text-xs"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
              Squad Pitch on WhatsApp
            </a>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-parchment-hairline bg-parchment-elevated px-2.5 py-2 text-[11px] font-semibold text-navy hover:border-gold sm:px-3.5 sm:text-xs"
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check className="h-3.5 w-3.5 shrink-0 text-sage sm:h-4 sm:w-4" aria-hidden="true" />
                  Link Copied
                </>
              ) : copyStatus === 'blocked' ? (
                <>
                  <Share2 className="h-3.5 w-3.5 shrink-0 text-terracotta sm:h-4 sm:w-4" aria-hidden="true" />
                  Copy URL
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 shrink-0 text-gold-text sm:h-4 sm:w-4" aria-hidden="true" />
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

        {/* Unified Event Card: Compact Header + Immediately Visible Tabs + Panel Content */}
        <section className="rounded-3xl border border-parchment-hairline bg-parchment-card p-5 shadow-parchment sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            {committee && (
              <Link
                to={`/committees/${committee.slug}/`}
                className="inline-flex min-h-[40px] items-center rounded-full border border-gold/50 bg-parchment-subtle px-3.5 py-1.5 text-xs font-semibold text-gold-text hover:bg-parchment-hairline/50"
              >
                {committee.name}
              </Link>
            )}
            {event.isFlagship && (
              <span className="rounded-full bg-navy px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F3DDA8]">
                Flagship Event
              </span>
            )}
            {event.onSpotEntry && (
              <span className="rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-sage">
                On-the-Spot Entry Available
              </span>
            )}
          </div>

          <h1 className="mt-3 font-display text-2xl font-extrabold text-navy sm:text-4xl">
            {renderMultilingualText(event.title)}
          </h1>
          {event.subtitle && (
            <p className="mt-0.5 font-script text-lg italic font-semibold text-gold-text sm:text-xl">
              {renderMultilingualText(event.subtitle)}
            </p>
          )}

          {/* Interactive Tabs: About · Rules · Timeline · FAQs · Contact */}
          <div
            role="tablist"
            aria-label="Event information sections"
            className="mt-5 flex flex-wrap gap-2 border-y border-parchment-hairline py-3.5"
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
                      ? 'text-parchment-elevated'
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

          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 sm:mt-6"
          >
            <div
              id="panel-about"
              role="tabpanel"
              aria-labelledby="tab-about"
              tabIndex={0}
              hidden={activeTab !== 'about'}
              className="space-y-5"
            >
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold text-navy">About This Competition</h2>
                {event.posterUrl && (
                  <div className="w-full overflow-hidden rounded-2xl border border-gold/45 bg-parchment/90 p-1.5 shadow-parchment">
                    <img
                      src={`${import.meta.env.BASE_URL}${event.posterUrl}`}
                      alt={`${event.title} official event poster`}
                      width={1280}
                      height={720}
                      className="block h-auto w-full rounded-xl"
                    />
                  </div>
                )}
                {event.description && (
                  <p className="max-w-prose leading-relaxed text-navy/85">{renderMultilingualText(event.description)}</p>
                )}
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

              <dl className="grid grid-cols-1 gap-4 rounded-2xl border border-parchment-hairline bg-parchment p-4 sm:grid-cols-3">
                <div>
                  <dt className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Date &amp; Time
                  </dt>
                  <dd className="mt-1 text-sm font-bold text-navy tabular-nums">
                    {event.day ? `${formatEventDate(event.day)} (${event.day})` : 'Date TBA'}
                    <span className="block text-xs font-medium text-navy/80">
                      {event.startTime ? formatTime12h(event.startTime) : 'Time TBA'}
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
                  <dt className="text-xs font-semibold uppercase tracking-wider text-gold-text">
                    Entry Fee
                  </dt>
                  <dd className="mt-1 font-sans text-xl font-bold text-navy tabular-nums">
                    {event.feeLabel ?? (event.fee !== null ? `₹${event.fee}` : 'TBA')}
                    {event.fee !== null && event.fee !== 0 && (
                      <span className="mt-1 block font-sans text-xs font-medium text-navy/80">
                        Amount will be collected on event day
                      </span>
                    )}
                    {event.prizePool && (
                      <span className="block font-sans text-xs font-medium text-sage">
                        {event.prizePool}
                      </span>
                    )}
                  </dd>
                </div>
              </dl>

              {potentialClashes.length > 0 && (
                <div className="flex items-start gap-2.5 rounded-xl border border-terracotta/50 bg-terracotta-soft px-4 py-3 text-sm text-navy">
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
                          {renderMultilingualText(c.title)} ({formatTime12h(c.startTime)})
                        </span>
                      ))}
                      .
                    </p>
                  </div>
                </div>
              )}

              {/* Primary Action CTAs */}
              <div className="flex flex-wrap gap-3">
                {event.onSpotEntry ? (
                  <span className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-sage px-5 py-3 text-sm font-semibold text-parchment-elevated">
                    On-the-Spot Registration Available
                  </span>
                ) : safeRegistrationUrl ? (
                  <a
                    href={safeRegistrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-navy px-6 py-3 text-sm font-semibold text-parchment-elevated hover:bg-navy-hover"
                  >
                    Register via Google Form
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-gold/55 bg-parchment-sand px-5 py-3 text-sm font-semibold text-gold-text">
                    Google Form Opening Soon
                  </span>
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
                {(event.rules.length > 0
                  ? event.rules
                  : ['Official competition guidelines will be briefed by the organizing committee at check-in.']
                ).map((rule, idx) => (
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
                    <span>{renderMultilingualText(rule)}</span>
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
                    Reporting time is <strong>30 minutes prior</strong> to the slot start ({formatEventDate(event.day)},{' '}
                    {formatTime12h(event.startTime)}).
                  </>
                ) : (
                  <>
                    Reporting is <strong>30 minutes prior</strong> to the scheduled round. Exact timings for this{' '}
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
                    <span className="text-sm font-semibold text-navy">{renderMultilingualText(round)}</span>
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
                Student Coordinator Desk
              </h2>
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-parchment-hairline bg-parchment p-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold-text">
                    {`Student Coordinator · ${committee?.name ?? 'Event Desk'}`}
                  </p>
                  {coordinatorNames.length > 0 &&
                  coordinatorNames.length === coordinatorPhones.length ? (
                    <ul className="mt-1.5 space-y-1.5">
                      {coordinatorNames.map((name, idx) => (
                        <li
                          key={`${name}-${coordinatorPhones[idx]}`}
                          className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5"
                        >
                          <span className="font-display text-lg font-bold text-navy sm:text-xl">
                            {renderMultilingualText(name)}
                          </span>
                          <span className="text-sm text-navy/80 tabular-nums">
                            +91 {coordinatorPhones[idx]}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <>
                      <p className="mt-1 font-display text-xl font-bold text-navy">
                        {renderMultilingualText(event.coordinatorName)}
                      </p>
                      {coordinatorPhones.length > 0 ? (
                        <p className="mt-0.5 text-sm text-navy/80 tabular-nums">
                          {coordinatorPhones.map((ph) => `+91 ${ph}`).join(' · ')}
                        </p>
                      ) : (
                        <p className="mt-0.5 text-sm text-navy/75">
                          Coordinator contact details will be updated shortly.
                        </p>
                      )}
                    </>
                  )}
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {callableCoordinatorPhones.map((entry) => (
                    <div key={entry.phone} className="flex flex-wrap gap-2">
                      {entry.whatsappHref && (
                        <a
                          href={entry.whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Message ${entry.name} on WhatsApp about ${event.title}`}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sage px-4 py-2.5 text-sm font-semibold text-parchment-elevated hover:bg-sage/90"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          {entry.whatsappLabel}
                        </a>
                      )}
                      <a
                        href={entry.href}
                        aria-label={`Call ${entry.name} at +91 ${entry.phone}`}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-parchment-elevated hover:bg-navy-hover"
                      >
                        <Phone className="h-4 w-4" aria-hidden="true" />
                        {entry.label}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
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
                    ? `More from ${committee.name}`
                    : 'Explore More Competitions'}
                </h2>
                <Link
                  to="/events/"
                  className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-semibold text-gold-text underline-offset-4 hover:text-navy hover:underline"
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
