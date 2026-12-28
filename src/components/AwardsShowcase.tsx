import { Award, BadgeCheck, Sparkles, Trophy } from 'lucide-react';
import { FolioCornerSparks, IMPERIAL_FOLIO_BACKGROUND } from './FolioDecor';
import { events } from '../data/festData';

interface AwardsShowcaseProps {
  variant?: 'home' | 'rules';
}

const AWARDS_ITEMS = [
  {
    id: 'best-college-award',
    title: 'Best College Award',
    description:
      'Prestigious overall championship honour awarded to the top-performing visiting college across Model Vismayam 2027.',
    icon: Trophy,
    iconBoxClass: 'border-gold/55 bg-parchment-subtle text-gold-text',
  },
  {
    id: 'cash-prizes-winner-certificates',
    title: 'Exciting Cash Prizes & Winner Certificates',
    description: `Winners across all ${events.length} inter-collegiate competitions receive cash prizes and official merit certificates.`,
    icon: Award,
    iconBoxClass: 'border-terracotta/45 bg-terracotta-soft text-terracotta',
  },
  {
    id: 'e-certificate-every-participant',
    title: 'E-Certificate for Every Participant',
    description:
      'Every registered participant receives an official Model Vismayam 2027 digital participation certificate.',
    icon: BadgeCheck,
    iconBoxClass: 'border-navy/35 bg-parchment-elevated text-navy',
  },
] as const;

export function AwardsShowcase({ variant = 'home' }: AwardsShowcaseProps) {
  if (variant === 'rules') {
    return (
      <section
        aria-labelledby="awards-honours-heading"
        className="mt-8 rounded-3xl border border-gold/55 bg-parchment-card p-6 shadow-parchment sm:p-8"
      >
        <div className="flex flex-col gap-1">
          <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-gold-text">
            Participate · Perform · Celebrate Excellence
          </p>
          <div className="mt-1 flex items-center gap-2.5">
            <Trophy className="h-5 w-5 text-gold-text" aria-hidden="true" />
            <h2
              id="awards-honours-heading"
              className="font-display text-2xl font-bold text-navy"
            >
              Awards &amp; Certificates
            </h2>
          </div>
        </div>

        <div className="mt-6 grid gap-3.5 md:grid-cols-3">
          {AWARDS_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-2xl border border-parchment-hairline/90 bg-parchment p-4 shadow-sm transition-colors hover:border-gold sm:p-5"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${item.iconBoxClass}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold uppercase tracking-wide text-navy sm:text-base">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-navy/85">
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

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6 sm:pb-14">
      <div
        data-reveal-block
        data-mobile-reveal
        style={{ background: IMPERIAL_FOLIO_BACKGROUND }}
        className="relative mx-auto overflow-hidden rounded-3xl border border-gold/65 px-5 py-8 shadow-medallion sm:px-10 sm:py-10"
      >
        <FolioCornerSparks />

        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-parchment-elevated px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-text sm:text-xs">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            Participate · Perform · Celebrate Excellence
          </span>

          <h2 className="mt-4 font-display text-2xl font-bold text-navy sm:text-4xl">
            Awards &amp; Honours
          </h2>

          {/* Ornamental Celestial Rule */}
          <div
            aria-hidden="true"
            className="mx-auto mt-3 flex max-w-xs items-center justify-center gap-3 text-gold-text/75"
          >
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/70" />
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-terracotta" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/70" />
          </div>
        </div>

        <div className="mx-auto mt-7 grid max-w-5xl gap-4 md:grid-cols-3">
          {AWARDS_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="flex items-start gap-4 rounded-2xl border border-gold/50 bg-parchment-elevated/90 p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-gold-text md:flex-col"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${item.iconBoxClass}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold uppercase tracking-wide text-navy sm:text-base">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-navy/85">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
