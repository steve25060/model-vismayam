import { Award, BadgeCheck, Trophy } from 'lucide-react';
import { events } from '../data/festData';

const AWARDS_ITEMS = [
  {
    id: 'best-college-award',
    title: 'Best College Award',
    description:
      'The prestigious overall championship honour, shall be awarded to the best-performing visiting college at Model Vismayam 2027.',
    icon: Trophy,
    iconBoxClass: 'border-gold/55 bg-parchment-subtle text-gold-text',
  },
  {
    id: 'cash-prizes-winner-certificates',
    title: 'Exciting Cash Prizes & Winner Certificates',
    description: `Winners of all ${events.length} inter-collegiate competitions are entitled to receive cash prizes and official merit certificates.`,
    icon: Award,
    iconBoxClass: 'border-terracotta/45 bg-terracotta-soft text-terracotta',
  },
  {
    id: 'e-certificate-every-participant',
    title: 'E-Certificate for All Participants',
    description:
      'Every registered participant will receive an official Model Vismayam 2027 digital participation certificate.',
    icon: BadgeCheck,
    iconBoxClass: 'border-navy/35 bg-parchment-elevated text-navy',
  },
] as const;

export function AwardsShowcase() {
  return (
    <section
      aria-labelledby="awards-honours-heading"
      className="mt-6 rounded-2xl border border-gold/50 bg-parchment-card p-4 shadow-parchment sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-gold-text" aria-hidden="true" />
          <h2
            id="awards-honours-heading"
            className="font-display text-lg font-bold text-navy sm:text-xl"
          >
            Awards &amp; Certificates
          </h2>
        </div>
        <p className="font-display text-[10px] font-bold uppercase tracking-[0.16em] text-gold-text">
          Participate · Perform · Celebrate Excellence
        </p>
      </div>

      <div className="mt-3.5 grid gap-2.5 md:grid-cols-3">
        {AWARDS_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className="flex items-start gap-2.5 rounded-xl border border-parchment-hairline/90 bg-parchment px-3 py-2.5 transition-colors hover:border-gold sm:p-3"
            >
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${item.iconBoxClass}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-xs font-bold uppercase tracking-wide text-navy">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs leading-snug text-navy/80">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
