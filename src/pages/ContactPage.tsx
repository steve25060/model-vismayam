import { ExternalLink, Mail, MapPin, Train } from 'lucide-react';
import { PageReveal, StaggerReveal } from '../components/MotionPrimitives';
import { OFFICIAL_BRANDING } from '../lib/branding';

export function ContactPage() {
  return (
    <PageReveal>
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
        <div className="border-b border-parchment-hairline pb-6">
          <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-gold-text">
            Venue &amp; Directions
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">
            Campus Directions &amp; Contacts
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-navy/80">
            All competitions take place inside KSD&apos;s Model College (Empowered Autonomous), Dombivli East.
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <StaggerReveal index={0} className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-parchment-hairline bg-parchment-elevated p-6 shadow-parchment transition-colors hover:border-gold">
              <h2 className="font-display text-xl font-bold text-navy">College Campus</h2>
              <p className="mt-2 text-sm font-semibold text-navy">
                {OFFICIAL_BRANDING.address.line1}
              </p>
              <p className="mt-1 flex items-start gap-2 text-sm text-navy/80">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" aria-hidden="true" />
                <span>{OFFICIAL_BRANDING.address.line2}</span>
              </p>

              <div className="mt-4 space-y-2 border-t border-parchment-hairline pt-4 text-sm text-navy/85">
                <p className="flex items-start gap-2">
                  <Train className="mt-0.5 h-4 w-4 shrink-0 text-gold-text" aria-hidden="true" />
                  <span>
                    <strong>Nearest Railhead:</strong> Dombivli Station (Central Railway). Auto-rickshaws and KDMT buses run directly to MIDC Phase II / Model College Gate (~12 mins).
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-gold-text" aria-hidden="true" />
                  <a
                    href={`mailto:${OFFICIAL_BRANDING.socials.email}`}
                    className="inline-flex min-h-[44px] items-center font-medium underline hover:text-gold-text"
                  >
                    {OFFICIAL_BRANDING.socials.email}
                  </a>
                </p>
              </div>

              <a
                href={OFFICIAL_BRANDING.address.mapsQueryUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated transition-transform hover:-translate-y-0.5 hover:bg-navy-hover"
              >
                Open Directions in Google Maps
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </StaggerReveal>

          <StaggerReveal index={1} className="lg:col-span-7">
            <div className="relative h-[360px] overflow-hidden rounded-2xl border border-parchment-hairline bg-parchment-elevated shadow-parchment">
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-parchment p-6 text-center">
                <MapPin className="h-7 w-7 text-terracotta" aria-hidden="true" />
                <p className="mt-2 font-display text-sm font-bold text-navy">
                  {OFFICIAL_BRANDING.address.line1}
                </p>
                <p className="mt-1 max-w-md text-xs text-navy/80">
                  {OFFICIAL_BRANDING.address.line2}
                </p>
                <a
                  href={OFFICIAL_BRANDING.address.mapsQueryUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gold bg-parchment-elevated px-4 py-2 text-xs font-semibold text-navy hover:bg-parchment-subtle"
                >
                  Open External Google Map
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <iframe
                title="Map of KSD's Model College, Dombivli East"
                src={OFFICIAL_BRANDING.address.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="relative z-10 h-full w-full border-0"
              />
            </div>
          </StaggerReveal>
        </div>
      </main>
    </PageReveal>
  );
}
