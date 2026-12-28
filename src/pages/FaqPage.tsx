import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck2,
  ChevronDown,
  HelpCircle,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { PageReveal } from '../components/MotionPrimitives';
import { OFFICIAL_BRANDING } from '../lib/branding';

type FaqCategory = 'All' | 'Eligibility & Check-In' | 'Registration & Fees' | 'Schedule & Planner' | 'Campus & Conduct';

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'All'>;
  question: string;
  answer: string;
}

const CATEGORIES: FaqCategory[] = [
  'All',
  'Eligibility & Check-In',
  'Registration & Fees',
  'Schedule & Planner',
  'Campus & Conduct',
];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-id-proof',
    category: 'Eligibility & Check-In',
    question: 'What ID proof is mandatory at registration and on fest day?',
    answer:
      'Every participant must upload and physically carry a valid current Academic Year College ID Card or official current-year Fee Receipt. Entry to competition rooms and registration desks is permitted only after ID verification.',
  },
  {
    id: 'faq-intercollegiate',
    category: 'Eligibility & Check-In',
    question: 'Can students from different colleges form a single team?',
    answer:
      'No. Teams must consist exclusively of students from the same college. Team composition follows each competition’s official rules on its event page. Individual (Solo) entries represent your home college, and every team member must carry valid academic ID proof on fest day.',
  },
  {
    id: 'faq-reporting-time',
    category: 'Eligibility & Check-In',
    question: 'How early should participants report before their slot starts?',
    answer:
      'Participants must report at least 30 minutes prior to their scheduled round start time for attendance, briefing, and team/sheet allotment. Late arrivals risk slot forfeiture at the judges’ and coordinators’ discretion.',
  },
  {
    id: 'faq-registration-open',
    category: 'Registration & Fees',
    question: 'How do registrations and fee collection work for 2027 events?',
    answer:
      'All event registrations are submitted online through each competition’s official Google Form (links are added on the event pages as each committee opens them). No fee is collected online—entry fees for every event are collected in person on the day of the event at check-in.',
  },
  {
    id: 'faq-fee-unit',
    category: 'Registration & Fees',
    question: 'Are listed team entry fees charged per participant or per team?',
    answer:
      'Where noted (such as ₹50 per team or ₹100 per team), the fee covers the full registered squad. In solo events, the listed fee applies per individual entry. Check the Entry Fee box on each competition page so your team brings the exact amount on event day.',
  },
  {
    id: 'faq-refunds-clash',
    category: 'Registration & Fees',
    question: 'Can organizers adjust my event timing or refund fees if two slots overlap?',
    answer:
      'No. Under official Model Vismayam rules, organizers cannot modify round schedules on fest day for overlapping registrations, and fees paid on event day are non-refundable. Always verify your saved shortlist using the Clash Checker before submitting your Google Form.',
  },
  {
    id: 'faq-schedule-builder',
    category: 'Schedule & Planner',
    question: 'How do I use the My Schedule & Clash Check builder?',
    answer:
      'Open the Events or Schedule page, expand any event (+), and tap Save. Your browser stores your shortlist locally, flags any overlapping Day 1 or Day 2 slots, totals your event-day entry fees, and lets you export an offline .ics calendar file. Note: The organisers will not modify or adjust event schedule to accommodate any participants’ event clashes. Students must plan their participation accordingly.',
  },
  {
    id: 'faq-ics-download',
    category: 'Schedule & Planner',
    question: 'Why does the .ics export button activate only after timings are confirmed?',
    answer:
      'Calendar (.ics) invites require confirmed festival dates and timings. As soon as a committee locks its Day 1 or Day 2 slot, saved events automatically become exportable for Google Calendar, Apple Calendar, and Outlook.',
  },
  {
    id: 'faq-materials-props',
    category: 'Campus & Conduct',
    question: 'Do we need to bring our own art supplies, clay, or props?',
    answer:
      'Yes, unless an event rule explicitly states supplies are provided (for example, A4 paper in Bolka Brand Round 2). Events like Clay Carnival require bringing your own clay and sculpting tools, and Wings & Wonders requires newspaper materials, glue, scissors, and sketch pens. Props that could damage college property are strictly prohibited.',
  },
  {
    id: 'faq-phones-rules',
    category: 'Campus & Conduct',
    question: 'Are mobile phones allowed inside competition rounds?',
    answer:
      'Mobile phone rules vary strictly by round. Photography/video rounds allow phones where stated, whereas events like Clay Carnival, Wings & Wonders, and Legal Clinic’s The Justice League (including its Act It Out round) strictly prohibit phones or internet references during active rounds.',
  },
  {
    id: 'faq-campus-reach',
    category: 'Campus & Conduct',
    question: 'Where is the festival venue located?',
    answer:
      `All on-campus competitions are held at ${OFFICIAL_BRANDING.address.line1}, ${OFFICIAL_BRANDING.address.line2}.`,
  },
  {
    id: 'faq-updates',
    category: 'Campus & Conduct',
    question: 'Where are reporting alerts and rule clarifications shared?',
    answer:
      'Reporting alerts and clarifications are shared by your organizing committee. You can reach any competition coordinator or student committee lead directly via the phone numbers listed on the competition page and under Contact & Core Council.',
  },
];

export function FaqPage() {
  const [category, setCategory] = useState<FaqCategory>('All');
  const [query, setQuery] = useState('');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    'faq-id-proof': true,
    'faq-schedule-builder': true,
  });

  const filteredFaqs = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!needle) return true;
      return `${item.question} ${item.answer} ${item.category}`.toLowerCase().includes(needle);
    });
  }, [category, query]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <PageReveal>
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <div className="border-b border-parchment-hairline pb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-parchment-elevated px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Participant Help Desk
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold text-navy sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy/85">
            Practical answers on college ID verification, team fees, the Clash Checker &amp;{' '}
            <code className="rounded border border-gold/30 bg-parchment-elevated px-1.5 py-0.5 font-mono text-xs font-semibold text-navy">
              .ics
            </code>{' '}
            planner, campus transit, and fest-day reporting.
          </p>
        </div>

        {/* Search & Category Filter Bar */}
        <section
          aria-label="Filter frequently asked questions"
          className="mt-6 space-y-4 rounded-2xl border border-parchment-hairline bg-parchment-sand p-4 shadow-sm sm:p-5"
        >
          <div className="relative">
            <label htmlFor="faq-search" className="sr-only">
              Search FAQ topics
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-text"
              aria-hidden="true"
            />
            <input
              id="faq-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID card, fees, .ics calendar, transport, materials..."
              className="min-h-[44px] w-full rounded-xl border border-parchment-hairline bg-parchment-elevated py-2 pl-10 pr-4 text-sm text-navy placeholder:text-navy/75 focus:border-navy"
            />
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter FAQs by category">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                onClick={() => setCategory(cat)}
                className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'border-navy bg-navy text-parchment-elevated'
                    : 'border-parchment-hairline bg-parchment-elevated text-navy hover:border-gold'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <p
            aria-live="polite"
            className="font-mono text-xs font-semibold uppercase tracking-wider text-gold-text tabular-nums"
          >
            Showing {filteredFaqs.length} of {FAQ_ITEMS.length} FAQs
          </p>
          {filteredFaqs.length > 0 && (() => {
            const allExpanded = filteredFaqs.every((item) => Boolean(openIds[item.id]));
            return (
              <button
                type="button"
                onClick={() => {
                  if (allExpanded) {
                    setOpenIds({});
                  } else {
                    const next: Record<string, boolean> = {};
                    for (const item of filteredFaqs) next[item.id] = true;
                    setOpenIds(next);
                  }
                }}
                className="inline-flex min-h-[44px] items-center rounded-lg border border-parchment-hairline bg-parchment-elevated px-3.5 py-2 font-mono text-xs font-semibold text-navy transition-colors hover:border-gold hover:bg-parchment-subtle"
              >
                {allExpanded ? 'Collapse All' : 'Expand All'}
              </button>
            );
          })()}
        </div>

        {/* Accordion List */}
        <section aria-label="Questions and answers" className="mt-3 space-y-3">
          {filteredFaqs.length === 0 ? (
            <div className="rounded-2xl border border-parchment-hairline bg-parchment-card p-8 text-center">
              <p className="font-display text-lg font-bold text-navy">No matching FAQ found</p>
              <p className="mt-1 text-sm text-navy/80">
                Try clearing your search or checking the Official Rules &amp; Campus Contact pages.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setQuery('');
                }}
                className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-parchment-elevated hover:bg-navy-hover"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredFaqs.map((item) => {
              const isOpen = Boolean(openIds[item.id]);
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-parchment-hairline bg-parchment-card shadow-sm transition-colors hover:border-gold"
                >
                  <h2 className="font-display text-base font-bold leading-snug text-navy sm:text-lg">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      onClick={() => toggleItem(item.id)}
                      className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <span className="min-w-0">
                        <span className="block font-mono text-[11px] font-bold uppercase tracking-wider text-gold-text">
                          {item.category}
                        </span>
                        <span className="mt-0.5 block">{item.question}</span>
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-navy transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-terracotta' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h2>

                  <div
                    id={`faq-panel-${item.id}`}
                    aria-hidden={!isOpen}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div
                        className={`border-t border-parchment-hairline/70 px-5 pb-5 pt-3.5 text-sm leading-relaxed text-navy-ink/90 ${
                          isOpen ? 'visible' : 'invisible'
                        }`}
                      >
                        {item.answer}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>

        {/* Bottom Helpful Links */}
        <section className="mt-10 grid gap-4 sm:grid-cols-3">
          <Link
            to="/rules/"
            className="flex min-h-[44px] items-center gap-3 rounded-2xl border border-parchment-hairline bg-parchment-card p-4 transition-colors hover:border-gold"
          >
            <ShieldCheck className="h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
            <div>
              <p className="font-display text-sm font-bold text-navy">General Rules</p>
              <p className="text-xs text-navy/75">Mandatory campus &amp; competition guidelines</p>
            </div>
          </Link>
          <Link
            to="/schedule/"
            className="flex min-h-[44px] items-center gap-3 rounded-2xl border border-parchment-hairline bg-parchment-card p-4 transition-colors hover:border-gold"
          >
            <CalendarCheck2 className="h-5 w-5 shrink-0 text-gold-text" aria-hidden="true" />
            <div>
              <p className="font-display text-sm font-bold text-navy">Schedule &amp; Clash Check</p>
              <p className="text-xs text-navy/75">Build your personal fest shortlist</p>
            </div>
          </Link>
          <Link
            to="/contact/"
            className="flex min-h-[44px] items-center gap-3 rounded-2xl border border-parchment-hairline bg-parchment-card p-4 transition-colors hover:border-gold"
          >
            <MapPin className="h-5 w-5 shrink-0 text-sage" aria-hidden="true" />
            <div>
              <p className="font-display text-sm font-bold text-navy">Campus &amp; Core Council</p>
              <p className="text-xs text-navy/75">Directions &amp; direct phone contacts</p>
            </div>
          </Link>
        </section>
      </main>
    </PageReveal>
  );
}
