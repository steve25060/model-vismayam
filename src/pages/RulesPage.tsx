import { Link } from 'react-router-dom';
import { CheckCircle2, Printer, ShieldAlert } from 'lucide-react';
import { AwardsShowcase } from '../components/AwardsShowcase';
import { PageReveal, StaggerReveal } from '../components/MotionPrimitives';

const GENERAL_RULES = [
  'Registration is valid only after uploading a valid current Academic Year College ID Card or Fee Receipt. The College ID Card or Fee Receipt must be produced physically on the day of the event.',
  'Participants must register via the official Google Form link provided on each competition page (unless marked on-the-spot registration) and pay the entry fee in person on the event day at check-in.',
  'All further schedule updates and reporting instructions will be communicated by the respective organizing committee.',
  'Participants registering for more than one event must verify event timings carefully to avoid schedule clashes.',
  'The organizers are NOT responsible for any timing adjustment requests on the event day.',
  'Any misbehavior or misconduct on campus shall lead to immediate disqualification.',
  'For IT/CS events, participants must follow lab software protocols and ensure device/network readiness wherever required.',
  "All competitions are conducted within KSD's Model College (Empowered Autonomous) premises at Dombivli East.",
  "The Judges' decision will be final and binding across every competition.",
];

export function RulesPage() {
  return (
    <PageReveal>
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-parchment-hairline pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-gold-text">
              Official Guidelines
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">
              Rules &amp; Awards
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-navy/80">
              Official inter-collegiate participation guidelines, eligibility rules, awards, and certificates for Model Vismayam 2027.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="print:hidden inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-gold bg-parchment-elevated px-4 py-2 text-xs font-semibold text-navy shadow-sm transition-colors hover:bg-parchment-subtle"
          >
            <Printer className="h-4 w-4 text-gold-text" aria-hidden="true" />
            Print / Save PDF
          </button>
        </div>

        {/* Awards & Certificates */}
        <AwardsShowcase />

        {/* General Rules List */}
        <section className="mt-8 rounded-3xl border border-parchment-hairline bg-parchment-card p-6 shadow-parchment sm:p-8">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-5 w-5 text-terracotta" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-navy">
              Mandatory Rules for All Participants
            </h2>
          </div>

          <ol className="mt-6 space-y-3">
            {GENERAL_RULES.map((rule, idx) => (
              <li key={`${idx}-${rule.slice(0, 24)}`}>
                <StaggerReveal index={idx}>
                  <div className="flex items-start gap-3 rounded-xl border border-parchment-hairline/80 bg-parchment p-4 text-sm leading-relaxed text-navy/90 transition-colors hover:border-gold">
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-parchment-elevated tabular-nums"
                    >
                      {idx + 1}
                    </span>
                    <span className="pt-0.5">{rule}</span>
                  </div>
                </StaggerReveal>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sage/40 bg-sage-soft p-5">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 shrink-0 text-sage" aria-hidden="true" />
              <p className="text-sm font-medium text-navy">
                Before submitting Google Form registrations for multiple competitions (amount will be collected on event day), verify zero overlaps in the Clash Checker.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                to="/faq/"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-gold bg-parchment-elevated px-4 py-2 text-xs font-semibold text-navy transition-colors hover:bg-parchment-subtle"
              >
                Read Practical FAQs
              </Link>
              <Link
                to="/schedule/"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-navy px-5 py-2 text-xs font-semibold text-parchment-elevated transition-transform hover:-translate-y-0.5 hover:bg-navy-hover"
              >
                Check My Schedule
              </Link>
            </div>
          </div>
        </section>
      </main>
    </PageReveal>
  );
}
