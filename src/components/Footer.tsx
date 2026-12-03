import { Link } from 'react-router-dom';
import { MapPin, Printer } from 'lucide-react';
import { OFFICIAL_BRANDING } from '../lib/branding';

export function Footer() {
  return (
    <footer className="no-print mt-auto border-t border-parchment-hairline bg-parchment-subtle/80 text-navy">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-3 md:col-span-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold bg-parchment-elevated font-display text-lg font-bold text-navy">
                V
              </span>
              <div>
                <p className="font-display text-lg font-bold tracking-wide text-navy">
                  {OFFICIAL_BRANDING.festTitle} ·{' '}
                  <span className="font-devanagari-clean text-terracotta">
                    {OFFICIAL_BRANDING.themeDevanagari}
                  </span>
                </p>
                <p className="font-script text-base italic font-semibold text-gold-text">
                  {OFFICIAL_BRANDING.themeEnglish} — {OFFICIAL_BRANDING.themeTagline}
                </p>
              </div>
            </div>

            <p className="text-sm font-semibold text-navy">
              {OFFICIAL_BRANDING.trustAndCollege}
            </p>
            <p className="max-w-prose text-xs leading-relaxed text-navy/85">
              {OFFICIAL_BRANDING.accreditation}
            </p>
            <p className="flex items-start gap-2 pt-1 text-xs text-navy/85">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-text" aria-hidden="true" />
              <span>{OFFICIAL_BRANDING.address.line2}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:col-span-6">
            <div>
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-gold-text">
                Explore
              </h2>
              <ul className="mt-2 space-y-0.5 text-sm">
                <li>
                  <Link
                    className="inline-flex min-h-[44px] items-center py-1 hover:text-gold-text"
                    to="/events"
                  >
                    All Competitions
                  </Link>
                </li>
                <li>
                  <Link
                    className="inline-flex min-h-[44px] items-center py-1 hover:text-gold-text"
                    to="/committees"
                  >
                    Committees
                  </Link>
                </li>
                <li>
                  <Link
                    className="inline-flex min-h-[44px] items-center py-1 hover:text-gold-text"
                    to="/schedule"
                  >
                    My Schedule &amp; Clash Check
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-gold-text">
                Participant Desk
              </h2>
              <ul className="mt-2 space-y-0.5 text-sm">
                <li>
                  <Link
                    className="inline-flex min-h-[44px] items-center py-1 hover:text-gold-text"
                    to="/rules"
                  >
                    Official Rules
                  </Link>
                </li>
                <li>
                  <Link
                    className="inline-flex min-h-[44px] items-center gap-1.5 py-1 hover:text-gold-text"
                    to="/brochure"
                  >
                    <Printer className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
                    Print Brochure
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-gold-text">
                Connect
              </h2>
              <ul className="mt-2 space-y-0.5 text-sm">
                <li>
                  <a
                    href={OFFICIAL_BRANDING.socials.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center py-1 hover:text-gold-text"
                  >
                    Instagram ({OFFICIAL_BRANDING.socials.handle})
                  </a>
                </li>
                <li>
                  <a
                    href={OFFICIAL_BRANDING.socials.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center py-1 hover:text-gold-text"
                  >
                    Facebook
                  </a>
                </li>
                <li>
                  <Link
                    className="inline-flex min-h-[44px] items-center py-1 hover:text-gold-text"
                    to="/contact"
                  >
                    Campus Directions
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-parchment-hairline pt-6 text-xs text-navy/80 sm:flex-row sm:items-center">
          <p>
            © 2027 Keraleeya Samajam (Regd.) Dombivli&apos;s Model College (Empowered Autonomous).
          </p>
          <p>Model Vismayam 2027 · Offline-Ready Campus Web App</p>
        </div>
      </div>
    </footer>
  );
}
