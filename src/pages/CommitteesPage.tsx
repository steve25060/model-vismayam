import { Committees3DShowcase } from '../components/Committees3DShowcase';
import { PageReveal } from '../components/MotionPrimitives';
import { getCommitteeVisual } from '../data/committeeVisuals';
import { committees, getEventsByCommittee } from '../data/festData';
import { renderMultilingualText } from '../lib/textFormat';

export function CommitteesPage() {
  return (
    <PageReveal>
      <main id="main-content" tabIndex={-1} className="w-full">
        {/* Quick-Jump Directory Strip across all participating Committees */}
        <nav
          aria-label="Jump to committee realm"
          className="mx-auto max-w-6xl px-4 pt-6 sm:px-6"
        >
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-parchment-hairline bg-parchment-card/90 p-3 shadow-sm">
            <span className="px-2 font-mono text-xs font-bold uppercase tracking-wider text-gold-text">
              Quick Jump:
            </span>
            {committees.map((c) => {
              const Icon = getCommitteeVisual(c.id).icon;
              const count = getEventsByCommittee(c.id).length;
              return (
                <a
                  key={c.id}
                  href={`#realm-${c.slug}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-gold/40 bg-parchment-elevated px-3 py-1 text-xs font-semibold text-navy transition-colors hover:border-gold hover:bg-parchment-subtle"
                >
                  <Icon className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
                  <span>{renderMultilingualText(c.shortName)}</span>
                  <span className="font-mono text-[11px] text-navy/70 tabular-nums">({count})</span>
                </a>
              );
            })}
          </div>
        </nav>

        {/* Interactive Scroll-Drawn Serpentine Snake Showcase across all participating Committees */}
        <Committees3DShowcase
          committees={committees}
          eyebrow={`${committees.length} Departments & Student Forums`}
          heading="Committees & Realms"
          description={`Scroll along the golden snake trail connecting all ${committees.length} committees and their competitions, or jump to any dedicated micro-site.`}
          headingLevel="h1"
        />
      </main>
    </PageReveal>
  );
}
