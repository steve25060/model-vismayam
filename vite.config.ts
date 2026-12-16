import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const base = process.env.VITE_BASE || '/';
const BASE_TITLE = "Model Vismayam 2027 — वलय | KSD's Model College";

interface CommitteeJson {
  id: string;
  slug: string;
  name: string;
  tagline?: string;
  description?: string;
}

interface EventJson {
  id: string;
  slug: string;
  committeeId: string;
  title: string;
  subtitle?: string;
  description: string;
  day?: 'Day 1' | 'Day 2';
  startTime?: string;
  endTime?: string;
  venue?: string;
  fee: number | null;
  onSpotEntry?: boolean;
  registrationUrl?: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function resolveSiteOrigin(): string {
  const envOrigin = process.env.VITE_SITE_ORIGIN?.trim();
  const rawOrigin = envOrigin || 'https://model-vismayam.pages.dev/';
  return rawOrigin.endsWith('/') ? rawOrigin : `${rawOrigin}/`;
}

function buildRouteHtml(
  template: string,
  opts: {
    title: string;
    description: string;
    canonicalUrl: string;
    jsonLd?: Record<string, unknown>;
  },
): string {
  const safeTitleText = escapeHtmlText(opts.title);
  const safeTitleAttr = escapeHtmlAttr(opts.title);
  const safeDescAttr = escapeHtmlAttr(opts.description);
  const safeUrlAttr = escapeHtmlAttr(opts.canonicalUrl);

  let html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${safeTitleText}</title>`)
    .replace(
      /(<meta\s+name="description"\s+content=")[^"]+("\s*\/>)/,
      `$1${safeDescAttr}$2`,
    )
    .replace(
      /(<link\s+rel="canonical"\s+href=")[^"]+("\s*\/>)/,
      `$1${safeUrlAttr}$2`,
    )
    .replace(
      /(<meta\s+property="og:title"\s+content=")[^"]+("\s*\/>)/,
      `$1${safeTitleAttr}$2`,
    )
    .replace(
      /(<meta\s+property="og:description"\s+content=")[^"]+("\s*\/>)/,
      `$1${safeDescAttr}$2`,
    )
    .replace(
      /(<meta\s+property="og:url"\s+content=")[^"]+("\s*\/>)/,
      `$1${safeUrlAttr}$2`,
    )
    .replace(
      /(<meta\s+name="twitter:title"\s+content=")[^"]+("\s*\/>)/,
      `$1${safeTitleAttr}$2`,
    )
    .replace(
      /(<meta\s+name="twitter:description"\s+content=")[^"]+("\s*\/>)/,
      `$1${safeDescAttr}$2`,
    );

  if (opts.jsonLd) {
    const serialized = JSON.stringify(opts.jsonLd).replace(/</g, '\\u003c');
    html = html.replace(
      '</head>',
      `    <script type="application/ld+json">${serialized}</script>\n  </head>`,
    );
  }
  return html;
}

function writeStaticRoutePage(outDir: string, routePath: string, html: string): void {
  const clean = routePath.replace(/^\/+|\/+$/g, '');
  if (!clean) return;
  const targetDir = path.join(outDir, clean);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

function toIsoDateTime(day: 'Day 1' | 'Day 2' | undefined, hhmm: string | undefined): string | undefined {
  if (!day) return undefined;
  const datePart = day === 'Day 1' ? '2027-01-22' : '2027-01-23';
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm.trim())) {
    return datePart;
  }
  return `${datePart}T${hhmm.trim()}:00+05:30`;
}

function spaAndSeoFilesPlugin(): Plugin {
  let outDir = 'dist';
  let projectRoot = process.cwd();
  return {
    name: 'spa-and-seo-files',
    configResolved(resolved) {
      outDir = path.resolve(resolved.root, resolved.build.outDir);
      projectRoot = resolved.root;
    },
    transformIndexHtml(html) {
      const siteOrigin = resolveSiteOrigin();
      return html
        .replace(
          /(<meta\s+property="og:image"\s+content=")[^"]+("\s*\/>)/,
          `$1${siteOrigin}og-cover.jpg$2`,
        )
        .replace(
          /(<meta\s+name="twitter:image"\s+content=")[^"]+("\s*\/>)/,
          `$1${siteOrigin}og-cover.jpg$2`,
        )
        .replace(
          /(<meta\s+property="og:url"\s+content=")[^"]+("\s*\/>)/,
          `$1${siteOrigin}$2`,
        )
        .replace(
          /(<link\s+rel="canonical"\s+href=")[^"]+("\s*\/>)/,
          `$1${siteOrigin}$2`,
        );
    },
    closeBundle() {
      const siteOrigin = resolveSiteOrigin();

      const committeesPath = path.join(projectRoot, 'src/data/committees.json');
      const eventsPath = path.join(projectRoot, 'src/data/events.json');
      const committees: CommitteeJson[] = fs.existsSync(committeesPath)
        ? (JSON.parse(fs.readFileSync(committeesPath, 'utf8')) as CommitteeJson[])
        : [];
      const events: EventJson[] = fs.existsSync(eventsPath)
        ? (JSON.parse(fs.readFileSync(eventsPath, 'utf8')) as EventJson[])
        : [];
      const committeeMap = new Map(committees.map((c) => [c.id, c]));

      const staticPaths = [
        {
          path: '',
          priority: '1.0',
          changefreq: 'weekly',
          title: BASE_TITLE,
          description:
            "Model Vismayam 2027 (वलय — The World Beyond Imagination): Official inter-collegiate fest portal of Keraleeya Samajam (Regd.) Dombivli's Model College (Empowered Autonomous). 22–23 January 2027.",
        },
        {
          path: 'events',
          priority: '0.9',
          changefreq: 'daily',
          title: `All Competitions · ${BASE_TITLE}`,
          description: `Browse all ${events.length} inter-collegiate competitions across ${committees.length} committees at Model Vismayam 2027, KSD's Model College, Dombivli East.`,
        },
        {
          path: 'committees',
          priority: '0.9',
          changefreq: 'weekly',
          title: `Committees & Realms · ${BASE_TITLE}`,
          description: `Explore all ${committees.length} student-led committees and academic forums curating Model Vismayam 2027 — वलय at Model College, Dombivli East.`,
        },
        {
          path: 'schedule',
          priority: '0.9',
          changefreq: 'daily',
          title: `Schedule & Clash Checker · ${BASE_TITLE}`,
          description:
            'Plan Day 1 (22 Jan 2027) and Day 2 (23 Jan 2027) at Model Vismayam 2027 with live timing clash detection and offline .ics calendar export.',
        },
        {
          path: 'rules',
          priority: '0.7',
          changefreq: 'monthly',
          title: `General Rules · ${BASE_TITLE}`,
          description:
            'Official participant eligibility, ID card verification, registration fees, judging rules, and Best College / Best Contingent award criteria for Model Vismayam 2027.',
        },
        {
          path: 'faq',
          priority: '0.8',
          changefreq: 'weekly',
          title: `Participant FAQs · ${BASE_TITLE}`,
          description:
            'Answers on registration, squad fees, clash checking, college ID requirements, and campus reporting for Model Vismayam 2027.',
        },
        {
          path: 'gallery',
          priority: '0.7',
          changefreq: 'weekly',
          title: `Legacy & Visual Archive · ${BASE_TITLE}`,
          description:
            'Highlights, official posters, and visual legacy from Model Vismayam at KSD Model College (Empowered Autonomous), Dombivli East.',
        },
        {
          path: 'contact',
          priority: '0.7',
          changefreq: 'monthly',
          title: `Campus Directions & Contact · ${BASE_TITLE}`,
          description:
            "Campus address, Central Line Dombivli East transit directions, map, and Fest Core Council contacts for Model Vismayam 2027 at KSD's Model College.",
        },
      ];

      const dynamicPaths = [
        ...committees.map((c) => ({
          path: `committees/${c.slug}`,
          priority: '0.8',
          changefreq: 'weekly',
        })),
        ...events.map((e) => ({
          path: `events/${e.slug}`,
          priority: '0.8',
          changefreq: 'weekly',
        })),
      ];

      const today = new Date().toISOString().slice(0, 10);
      const urlNodes = [...staticPaths, ...dynamicPaths]
        .map(
          (item) => `  <url>
    <loc>${escapeXml(`${siteOrigin}${item.path}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`,
        )
        .join('\n');

      const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlNodes}
</urlset>
`;

      const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${siteOrigin}sitemap.xml
`;

      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemapXml, 'utf8');
      fs.writeFileSync(path.join(outDir, 'robots.txt'), robotsTxt, 'utf8');

      const indexHtmlPath = path.join(outDir, 'index.html');
      if (fs.existsSync(indexHtmlPath)) {
        const template = fs.readFileSync(indexHtmlPath, 'utf8');

        for (const item of staticPaths) {
          if (!item.path) continue;
          const html = buildRouteHtml(template, {
            title: item.title,
            description: item.description,
            canonicalUrl: `${siteOrigin}${item.path}`,
          });
          writeStaticRoutePage(outDir, item.path, html);
        }

        for (const comm of committees) {
          const routePath = `committees/${comm.slug}`;
          const desc =
            comm.description ||
            comm.tagline ||
            `Competitions and coordinators hosted by ${comm.name} at Model Vismayam 2027.`;
          const html = buildRouteHtml(template, {
            title: `${comm.name} · ${BASE_TITLE}`,
            description: desc.slice(0, 160),
            canonicalUrl: `${siteOrigin}${routePath}`,
          });
          writeStaticRoutePage(outDir, routePath, html);
        }

        for (const evt of events) {
          const routePath = `events/${evt.slug}`;
          const canonicalUrl = `${siteOrigin}${routePath}`;
          const comm = committeeMap.get(evt.committeeId);
          const startDate = toIsoDateTime(evt.day, evt.startTime) ?? '2027-01-22';
          const endDate = toIsoDateTime(evt.day, evt.endTime) ?? '2027-01-23';

          const eventJsonLd: Record<string, unknown> = {
            '@context': 'https://schema.org',
            '@type': 'Event',
            name: evt.title,
            description: evt.description,
            url: canonicalUrl,
            image: `${siteOrigin}og-cover.jpg`,
            startDate,
            endDate,
            eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
            eventStatus: 'https://schema.org/EventScheduled',
            location: {
              '@type': 'Place',
              name: evt.venue
                ? `${evt.venue}, KSD's Model College (Empowered Autonomous)`
                : "KSD's Model College (Empowered Autonomous), Dombivli East",
              address: {
                '@type': 'PostalAddress',
                streetAddress: 'Plot No. P-27, MIDC Residential Area, Phase II, Near Regency Estate',
                addressLocality: 'Dombivli East',
                addressRegion: 'Maharashtra',
                postalCode: '421203',
                addressCountry: 'IN',
              },
            },
            organizer: {
              '@type': 'Organization',
              name: comm ? `${comm.name} · Model Vismayam 2027` : "KSD's Model College — Model Vismayam 2027",
              url: siteOrigin,
            },
          };

          if (evt.fee !== null) {
            eventJsonLd.offers = {
              '@type': 'Offer',
              price: String(evt.fee),
              priceCurrency: 'INR',
              availability: 'https://schema.org/InStock',
              url: evt.registrationUrl || canonicalUrl,
            };
          }

          const html = buildRouteHtml(template, {
            title: `${evt.title} · ${BASE_TITLE}`,
            description: evt.description.slice(0, 160),
            canonicalUrl,
            jsonLd: eventJsonLd,
          });
          writeStaticRoutePage(outDir, routePath, html);
        }
      }
    },
  };
}

export default defineConfig({
  base,
  server: {
    port: 5173,
  },
  preview: {
    port: 4173,
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom)[\\/]/,
            },
            {
              name: 'motion-vendor',
              test: /node_modules[\\/](motion|framer-motion)[\\/]/,
            },
            {
              name: 'gsap-vendor',
              test: /node_modules[\\/]gsap[\\/]/,
            },
          ],
        },
      },
    },
  },
  plugins: [
    react(),
    spaAndSeoFilesPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.svg',
        'art/hero-parchment.webp',
        'art/valay-inner-core.webp',
        'art/valay-outer-ring.webp',
      ],
      manifest: {
        name: 'Model Vismayam 2027 — वलय',
        short_name: 'Vismayam 2027',
        description:
          "The World Beyond Imagination — Annual Inter-Collegiate Fest of KSD's Model College (Empowered Autonomous), Dombivli East.",
        theme_color: '#D5B380',
        background_color: '#D5B380',
        display: 'standalone',
        start_url: base,
        scope: base,
        icons: [
          {
            src: `${base}favicon.svg`,
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,svg}'],
        globIgnores: ['**/og-cover.jpg', '**/posters/**', '**/gallery/**', '**/art/vines-frame.webp'],
        maximumFileSizeToCacheInBytes: 2 * 1024 * 1024,
        navigateFallback: `${base}index.html`,
        navigateFallbackDenylist: [
          /^\/sitemap\.xml$/,
          /^\/robots\.txt$/,
          /^\/humans\.txt$/,
          /^\/_redirects$/,
          /^\/_headers$/,
          /^\/cdn-cgi\//,
          /\.admin$/,
        ],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /\/(?:art|posters|gallery)\/.*\.(?:webp|png|jpg|jpeg)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'vismayam-media-v1',
              cacheableResponse: {
                statuses: [0, 200],
              },
              expiration: {
                maxEntries: 80,
                maxAgeSeconds: 60 * 60 * 24 * 30,
                purgeOnQuotaError: true,
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'google-fonts-stylesheets',
              cacheableResponse: {
                statuses: [0, 200],
              },
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webfonts',
              cacheableResponse: {
                statuses: [0, 200],
              },
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
        ],
      },
    }),
  ],
});
