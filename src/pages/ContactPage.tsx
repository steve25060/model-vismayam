import { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, GraduationCap, Mail, MapPin, MessageCircle, Phone, UserCheck } from 'lucide-react';
import { PageReveal, StaggerReveal } from '../components/MotionPrimitives';
import { OFFICIAL_BRANDING } from '../lib/branding';
import { toTelHref } from '../utils/clashChecker';

interface CouncilMember {
  name: string;
  classLabel: string;
  post: string;
  phoneDisplay: string;
  telHref: string;
}

const FEST_CORE_COUNCIL: CouncilMember[] = [
  {
    name: 'Krithika Purandar Anchan',
    classLabel: 'TY BAF',
    post: 'President',
    phoneDisplay: '+91 98337 40690',
    telHref: 'tel:+919833740690',
  },
  {
    name: 'Stavan Wadekar',
    classLabel: 'TY B.Sc. CS',
    post: 'General Secretary',
    phoneDisplay: '+91 86929 48825',
    telHref: 'tel:+918692948825',
  },
  {
    name: 'Shreya Suresh Shetty',
    classLabel: 'TY B.Sc. Microbiology',
    post: 'Lady Representative',
    phoneDisplay: '+91 90297 87817',
    telHref: 'tel:+919029787817',
  },
];

export function ContactPage() {
  const [addressCopied, setAddressCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyAddress = async () => {
    const fullAddress = `${OFFICIAL_BRANDING.address.line1}, ${OFFICIAL_BRANDING.address.line2}`;
    try {
      await navigator.clipboard.writeText(fullAddress);
      setAddressCopied(true);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = fullAddress;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      try {
        temp.select();
        document.execCommand('copy');
        setAddressCopied(true);
      } finally {
        temp.remove();
      }
    }
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setAddressCopied(false);
      copyTimerRef.current = null;
    }, 2400);
  };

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
            <div className="rounded-2xl border border-parchment-hairline bg-parchment-card p-6 shadow-parchment transition-colors hover:border-gold">
              <h2 className="font-display text-xl font-bold text-navy">College Campus</h2>
              <p className="mt-2 text-sm font-semibold text-navy">
                {OFFICIAL_BRANDING.address.line1}
              </p>
              <p className="mt-1 flex items-start gap-2 text-sm text-navy/80">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" aria-hidden="true" />
                <span>{OFFICIAL_BRANDING.address.line2}</span>
              </p>
              <p className="mt-2 rounded-xl border border-gold/35 bg-parchment px-3 py-2 text-xs leading-relaxed text-navy/85">
                <strong className="text-navy">By Train (Central Line):</strong> Alight at{' '}
                <strong>Thakurli East</strong> (or <strong>Dombivli East</strong>), then take a shared or metered auto-rickshaw toward{' '}
                <strong>Khambalpada / Kanchangaon (Model College Campus)</strong>.
              </p>

              <div className="mt-4 space-y-2 border-t border-parchment-hairline pt-4 text-sm text-navy/85">
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-gold-text" aria-hidden="true" />
                  <a
                    href={`mailto:${OFFICIAL_BRANDING.collegePortal.email}`}
                    className="inline-flex min-h-[44px] items-center font-medium underline hover:text-gold-text"
                  >
                    {OFFICIAL_BRANDING.collegePortal.email}
                  </a>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-gold-text" aria-hidden="true" />
                  <span className="inline-flex flex-wrap items-center gap-x-2">
                    <a
                      href={toTelHref(OFFICIAL_BRANDING.collegePortal.phonePrimary)}
                      className="inline-flex min-h-[44px] items-center font-mono text-xs font-semibold underline hover:text-gold-text"
                    >
                      {OFFICIAL_BRANDING.collegePortal.phonePrimary}
                    </a>
                    <span aria-hidden="true">/</span>
                    <a
                      href={toTelHref(OFFICIAL_BRANDING.collegePortal.phoneSecondary)}
                      className="inline-flex min-h-[44px] items-center font-mono text-xs font-semibold underline hover:text-gold-text"
                    >
                      {OFFICIAL_BRANDING.collegePortal.phoneSecondary}
                    </a>
                  </span>
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <a
                  href={OFFICIAL_BRANDING.address.mapsQueryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated transition-transform hover:-translate-y-0.5 hover:bg-navy-hover"
                >
                  Open Directions in Google Maps
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gold bg-parchment-elevated px-4 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-parchment-subtle"
                >
                  {addressCopied ? (
                    <>
                      <Check className="h-4 w-4 text-sage" aria-hidden="true" />
                      Address Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-gold-text" aria-hidden="true" />
                      Copy Address
                    </>
                  )}
                </button>
                <span className="sr-only" aria-live="polite">
                  {addressCopied ? 'Campus address copied to clipboard.' : ''}
                </span>
              </div>
            </div>
          </StaggerReveal>

          <StaggerReveal index={1} className="lg:col-span-7">
            <div className="relative h-[360px] overflow-hidden rounded-2xl border border-parchment-hairline bg-parchment-card shadow-parchment">
              <div
                aria-hidden="true"
                className="absolute inset-0 flex flex-col items-center justify-center bg-parchment p-6 text-center"
              >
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
                  rel="noopener noreferrer"
                  tabIndex={-1}
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gold bg-parchment-elevated px-4 py-2 text-xs font-semibold text-navy hover:bg-parchment-subtle"
                >
                  Open External Google Maps
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <iframe
                title="Map of KSD's Model College, Dombivli East"
                src={OFFICIAL_BRANDING.address.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer"
                allow="geolocation 'none'; camera 'none'; microphone 'none'; payment 'none'"
                sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                className="relative z-10 h-full w-full border-0 sepia-[0.22] contrast-[0.96] brightness-[0.95]"
              />
            </div>
          </StaggerReveal>
        </div>

        {/* Fest Core Student Council */}
        <section className="mt-12 border-t border-parchment-hairline pt-10" aria-labelledby="core-council-heading">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-gold-text">
              Student Leadership
            </p>
            <h2 id="core-council-heading" className="mt-2 font-display text-2xl font-bold text-navy sm:text-3xl">
              Fest Core Council
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-navy/80">
              Reach out directly to our student council leads for contingent registrations, coordination, or general queries.
            </p>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEST_CORE_COUNCIL.map((member, idx) => (
              <StaggerReveal key={`${member.post}-${member.name}`} index={idx + 2}>
                <article className="flex h-full flex-col justify-between rounded-2xl border border-parchment-hairline bg-parchment-card p-6 shadow-parchment transition-colors hover:border-gold">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-parchment px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-text">
                      <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {member.post}
                    </span>
                    <h3 className="mt-3 font-display text-xl font-bold text-navy">
                      {member.name}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-terracotta">
                      <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {member.classLabel}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-parchment-hairline pt-4">
                    <a
                      href={`https://wa.me/${member.telHref.replace(/^tel:\+?/, '')}?text=${encodeURIComponent(`Hi ${member.name}, I have a query about Model Vismayam 2027 (Model College, Dombivli).`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Message ${member.name}, ${member.post}, on WhatsApp`}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-sage px-3.5 py-2.5 text-xs font-semibold text-parchment-elevated transition-colors hover:bg-sage/90"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      WhatsApp
                    </a>
                    <a
                      href={member.telHref}
                      aria-label={`Call ${member.name}, ${member.post}, at ${member.phoneDisplay}`}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-navy px-3.5 py-2.5 font-mono text-xs font-semibold text-parchment-elevated tabular-nums transition-transform hover:-translate-y-0.5 hover:bg-navy-hover"
                    >
                      <Phone className="h-4 w-4 text-gold-soft" aria-hidden="true" />
                      {member.phoneDisplay}
                    </a>
                  </div>
                </article>
              </StaggerReveal>
            ))}
          </div>
        </section>
      </main>
    </PageReveal>
  );
}
