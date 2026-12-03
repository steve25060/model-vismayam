import { Link } from 'react-router-dom';
import { ArrowRight, Users } from 'lucide-react';
import { Committees3DShowcase } from '../components/Committees3DShowcase';
import { PageReveal, StaggerReveal } from '../components/MotionPrimitives';
import { committees, getEventsByCommittee } from '../data/festData';

export function CommitteesPage() {
  return (
    <PageReveal>
      <main id="main-content" tabIndex={-1} className="w-full">
        {/* Interactive Active-Theory-Style 3D Spatial Showcase across all 14 Committees */}
        <Committees3DShowcase
          committees={committees}
          eyebrow="14 Departments & Student Forums"
          heading="Committees & Realms"
          description="Swipe or drag across the 3D spatial archive of all 14 committees, or tap any card to open its dedicated micro-site."
          headingLevel="h1"
        />

        {/* Quick-Jump Parchment Index Directory */}
        <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
          <div className="border-b border-parchment-hairline pb-5">
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-gold-text">
              Quick Index
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-navy sm:text-3xl">
              All {committees.length} Participating Committees
            </h2>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {committees.map((c, idx) => {
              const count = getEventsByCommittee(c.id).length;
              return (
                <StaggerReveal key={c.id} index={idx}>
                  <Link
                    to={`/committees/${c.slug}`}
                    className="group flex h-full flex-col justify-between rounded-2xl border border-parchment-hairline bg-parchment-elevated p-6 shadow-parchment transition-all duration-300 hover:-translate-y-1 hover:border-gold"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-gold-text">
                          {c.department}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                            c.status === 'live'
                              ? 'bg-sage-soft text-sage'
                              : 'bg-terracotta-soft text-terracotta'
                          }`}
                        >
                          {c.status === 'live' && (
                            <span className="h-1.5 w-1.5 rounded-full bg-sage motion-safe:animate-pulse" />
                          )}
                          {c.status === 'live' ? 'Live' : 'Coming Soon'}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-xl font-bold text-navy transition-colors group-hover:text-gold-text">
                        {c.name}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-navy/75">{c.tagline}</p>
                      <p className="mt-3 text-sm leading-relaxed text-navy/80">{c.description}</p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-parchment-hairline pt-4 text-xs font-semibold text-navy">
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Users className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
                        {count > 0 ? `${count} Competitions` : 'Lineup Updating'}
                      </span>
                      <span className="inline-flex min-h-[44px] items-center gap-1 text-gold-text">
                        Micro-Site
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </StaggerReveal>
              );
            })}
          </div>
        </section>
      </main>
    </PageReveal>
  );
}
