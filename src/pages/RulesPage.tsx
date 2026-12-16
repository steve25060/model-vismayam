import { Link } from 'react-router-dom';
import { Award, CheckCircle2, FileText, Printer, ShieldAlert, Trophy } from 'lucide-react';
import { PageReveal, StaggerReveal } from '../components/MotionPrimitives';

const GENERAL_RULES = [
  'Registration is valid only after uploading a valid current Academic Year College ID Card or Fee Receipt.',
  'Participants must register via the official registration link provided on each competition page and join the corresponding WhatsApp group for enrolment confirmation.',
  'All further updates, room changes, and reporting alerts will be communicated through the official WhatsApp group.',
  'Participants registering for more than one event must verify event timings carefully to avoid schedule clashes.',
  'The organizers are NOT responsible for any timing adjustment requests on the event day.',
  'Any misbehavior or misconduct on campus shall lead to immediate disqualification.',
  'Participants must strictly adhere to any pre-submission deadlines (such as audio tracks, stage cues, or digital entries) announced by the respective committee.',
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
              Official Guidelines &amp; Prizes
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">
              General Rules &amp; Awards
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-navy/80">
              Official inter-collegiate participation guidelines, awards, and eligibility rules for Model Vismayam 2027.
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

        {/* Awards & Prizes */}
        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <StaggerReveal index={0}>
            <div className="h-full rounded-2xl border border-gold/50 bg-parchment-card p-5 shadow-sm transition-transform hover:-translate-y-1">
              <Trophy className="h-7 w-7 text-gold-text" aria-hidden="true" />
              <h2 className="mt-3 font-display text-lg font-bold text-navy">Best College Award</h2>
              <p className="mt-1 text-sm text-navy/80">
                Awarded to the visiting college with the highest overall points tally across committees.
              </p>
            </div>
          </StaggerReveal>
          <StaggerReveal index={1}>
            <div className="h-full rounded-2xl border border-gold/50 bg-parchment-card p-5 shadow-sm transition-transform hover:-translate-y-1">
              <Award className="h-7 w-7 text-terracotta" aria-hidden="true" />
              <h2 className="mt-3 font-display text-lg font-bold text-navy">
                Cash Prizes &amp; Merit
              </h2>
              <p className="mt-1 text-sm text-navy/80">
                Competition winners receive cash prizes and merit certificates.
              </p>
            </div>
          </StaggerReveal>
          <StaggerReveal index={2}>
            <div className="h-full rounded-2xl border border-gold/50 bg-parchment-card p-5 shadow-sm transition-transform hover:-translate-y-1">
              <FileText className="h-7 w-7 text-sage" aria-hidden="true" />
              <h2 className="mt-3 font-display text-lg font-bold text-navy">
                Participant E-Certificates
              </h2>
              <p className="mt-1 text-sm text-navy/80">
                Every registered participant checking in receives an official participation E-Certificate.
              </p>
            </div>
          </StaggerReveal>
        </section>

        {/* General Rules List */}
        <section className="mt-10 rounded-3xl border border-parchment-hairline bg-parchment-card p-6 shadow-parchment sm:p-8">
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
                to="/faq"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-gold bg-parchment-elevated px-4 py-2 text-xs font-semibold text-navy transition-colors hover:bg-parchment-subtle"
              >
                Read Practical FAQs
              </Link>
              <Link
                to="/schedule"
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
