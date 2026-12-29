import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { OFFICIAL_BRANDING } from '../lib/branding';
import { BrandLogo, VismayamWordmark } from './BrandLogo';

export function Footer() {
  return (
    <footer className="relative z-20 mt-auto border-t border-parchment-hairline/80 bg-parchment-deep/80 text-navy backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-6">
            <div className="flex items-center gap-3.5">
              <BrandLogo className="h-10 w-10 shrink-0 drop-shadow-sm sm:h-12 sm:w-12" />
              <div className="min-w-0 leading-tight">
                <p className="whitespace-nowrap font-display text-[15px] font-extrabold tracking-wide min-[390px]:text-base sm:text-xl">
                  <VismayamWordmark /> <span className="text-navy">·</span>{' '}
                  <span className="font-devanagari-clean text-terracotta">
                    {OFFICIAL_BRANDING.themeDevanagari}
                  </span>
                </p>
                <p className="mt-0.5 font-script text-sm italic font-medium text-gold-text sm:text-lg">
                  {OFFICIAL_BRANDING.themeEnglish} — {OFFICIAL_BRANDING.themeTagline}
                </p>
              </div>
            </div>

            <div className="ml-5 space-y-1.5 border-l-2 border-gold/45 pl-8 sm:ml-6 sm:pl-9">
              <div>
                <p className="font-display text-[11px] font-bold uppercase tracking-[0.06em] text-gold-text">
                  Keraleeya Samajam (Regd.) Dombivli&apos;s
                </p>
                <p className="mt-0.5 font-display text-sm font-extrabold uppercase leading-tight tracking-wide text-navy sm:text-base">
                  Model College{' '}
                  <span className="block text-[13.5px] font-semibold leading-tight text-gold-text sm:inline sm:text-[15.5px]">
                    (Empowered Autonomous)
                  </span>
                </p>
              </div>

              <div className="space-y-0.5 text-xs leading-relaxed text-navy-ink">
                <p>Affiliated to the University of Mumbai</p>
                <p>
                  Re-Accredited with Grade{' '}
                  <span className="font-bold text-terracotta">&lsquo;A&rsquo;</span> by NAAC
                </p>
                <p>
                  Conferred{' '}
                  <span className="font-bold text-terracotta">
                    &lsquo;Best College (Urban Category)&rsquo;
                  </span>{' '}
                  for 2024–25 by the University of Mumbai
                </p>
              </div>

              <p className="flex items-start gap-2 pt-0.5 text-xs leading-relaxed text-navy/85">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" aria-hidden="true" />
                <span>{OFFICIAL_BRANDING.address.line2}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:col-span-6">
            <div>
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-gold-text">
                Explore
              </h2>
              <ul className="mt-2 space-y-0.5 text-sm">
                <li>
                  <Link
                    className="inline-flex min-h-[44px] items-center py-1 transition-colors hover:text-gold-text"
                    to="/events/"
                  >
                    All Competitions
                  </Link>
                </li>
                <li>
                  <Link
                    className="inline-flex min-h-[44px] items-center py-1 transition-colors hover:text-gold-text"
                    to="/committees/"
                  >
                    Committees
                  </Link>
                </li>
                <li>
                  <Link
                    className="inline-flex min-h-[44px] items-center py-1 transition-colors hover:text-gold-text"
                    to="/schedule/"
                  >
                    My Schedule &amp; Clash Check
                  </Link>
                </li>
                <li>
                  <Link
                    className="inline-flex min-h-[44px] items-center py-1 transition-colors hover:text-gold-text"
                    to="/gallery/"
                  >
                    Gallery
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
                    className="inline-flex min-h-[44px] items-center py-1 transition-colors hover:text-gold-text"
                    to="/rules/"
                  >
                    Rules &amp; Awards
                  </Link>
                </li>
                <li>
                  <Link
                    className="inline-flex min-h-[44px] items-center py-1 transition-colors hover:text-gold-text"
                    to="/faq/"
                  >
                    Participant FAQs
                  </Link>
                </li>
                <li>
                  <Link
                    className="inline-flex min-h-[44px] items-center py-1 transition-colors hover:text-gold-text"
                    to="/contact/"
                  >
                    Campus &amp; Core Council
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
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center py-1 transition-colors hover:text-gold-text"
                  >
                    Instagram ({OFFICIAL_BRANDING.socials.handle})
                  </a>
                </li>
                <li>
                  <a
                    href={OFFICIAL_BRANDING.socials.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center py-1 transition-colors hover:text-gold-text"
                  >
                    Facebook
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-parchment-hairline pt-6 text-xs text-navy/80">
          <p>
            © 2027 Keraleeya Samajam (Regd.) Dombivli&apos;s Model College (Empowered Autonomous).
          </p>
          <a
            href={`${import.meta.env.BASE_URL}sitemap.xml`}
            className="inline-flex min-h-[44px] items-center font-medium text-gold-text transition-colors hover:text-navy"
          >
            XML Sitemap
          </a>
        </div>

        <p className="mt-3 border-t border-parchment-hairline/50 pt-4 text-center text-xs font-medium text-navy/85">
          Designed &amp; built with ❤️ by{' '}
          <span className="font-bold text-navy">Stavan Wadekar</span>
        </p>
      </div>
    </footer>
  );
}
