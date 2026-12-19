import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const base = process.env.VITE_BASE || '/';
const BASE_TITLE = "Model Vismayam 2027 — वलय | KSD's Model College";
const DEFAULT_SITE_ORIGIN = 'https://model-vismayam.pages.dev/';
const ALLOWED_ORIGIN_HOSTS = [
  'model-vismayam.pages.dev',
  'model-college.edu.in',
] as const;
const ALLOWED_REGISTRATION_HOSTS = ['docs.google.com', 'forms.gle'] as const;
const SAFE_ROUTE_SEGMENT_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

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

function escapeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function resolveSiteOrigin(): string {
  const envOrigin = process.env.VITE_SITE_ORIGIN?.replace(/[\r\n]/g, '').trim();
  if (!envOrigin) return DEFAULT_SITE_ORIGIN;
  try {
    const parsed = new URL(envOrigin);
    if (parsed.protocol !== 'https:') return DEFAULT_SITE_ORIGIN;
    const host = parsed.hostname.toLowerCase();
    const isAllowed = ALLOWED_ORIGIN_HOSTS.some(
      (allowed) => host === allowed || host.endsWith(`.${allowed}`),
    );
    if (!isAllowed) return DEFAULT_SITE_ORIGIN;
    const normalizedPath = parsed.pathname.endsWith('/') ? parsed.pathname : `${parsed.pathname}/`;
    return `${parsed.origin}${normalizedPath}`;
  } catch {
    return DEFAULT_SITE_ORIGIN;
  }
}

function toSafeRegistrationUrl(raw: string | undefined, fallback: string): string {
  if (!raw) return fallback;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:') return fallback;
    const host = parsed.hostname.toLowerCase();
    const isAllowed = ALLOWED_REGISTRATION_HOSTS.some(
      (allowed) => host === allowed || host.endsWith(`.${allowed}`),
    );
    return isAllowed ? parsed.toString() : fallback;
  } catch {
    return fallback;
  }
}

function buildRouteHtml(
  template: string,
  opts: {
    title: string;
    description: string;
    canonicalUrl?: string;
    robots?: string;
    jsonLd?: Record<string, unknown>;
  },
): string {
  const safeTitleText = escapeHtmlText(opts.title);
  const safeTitleAttr = escapeHtmlAttr(opts.title);
  const safeDescAttr = escapeHtmlAttr(opts.description);
  const safeUrlAttr = opts.canonicalUrl ? escapeHtmlAttr(opts.canonicalUrl) : '';

  let html = template
    .replace(/<title>[^<]*<\/title>/, () => `<title>${safeTitleText}</title>`)
    .replace(
      /(<meta\s+name="description"\s+content=")[^"]+("\s*\/>)/,
      (_m, p1: string, p2: string) => `${p1}${safeDescAttr}${p2}`,
    )
    .replace(
      /(<link\s+rel="canonical"\s+href=")[^"]+("\s*\/>)/,
      (_m, p1: string, p2: string) => (safeUrlAttr ? `${p1}${safeUrlAttr}${p2}` : ''),
    )
    .replace(
      /(<meta\s+property="og:title"\s+content=")[^"]+("\s*\/>)/,
      (_m, p1: string, p2: string) => `${p1}${safeTitleAttr}${p2}`,
    )
    .replace(
      /(<meta\s+property="og:description"\s+content=")[^"]+("\s*\/>)/,
      (_m, p1: string, p2: string) => `${p1}${safeDescAttr}${p2}`,
    )
    .replace(
      /(<meta\s+property="og:url"\s+content=")[^"]+("\s*\/>)/,
      (_m, p1: string, p2: string) => (safeUrlAttr ? `${p1}${safeUrlAttr}${p2}` : ''),
    )
    .replace(
      /(<meta\s+name="twitter:title"\s+content=")[^"]+("\s*\/>)/,
      (_m, p1: string, p2: string) => `${p1}${safeTitleAttr}${p2}`,
    )
    .replace(
      /(<meta\s+name="twitter:description"\s+content=")[^"]+("\s*\/>)/,
      (_m, p1: string, p2: string) => `${p1}${safeDescAttr}${p2}`,
    );

  if (opts.robots) {
    const safeRobotsAttr = escapeHtmlAttr(opts.robots);
    html = html.replace(
      '</head>',
      () => `    <meta name="robots" content="${safeRobotsAttr}" />\n  </head>`,
    );
  }

  if (opts.jsonLd) {
    const serialized = escapeJsonLd(opts.jsonLd);
    html = html.replace(
      '</head>',
      () => `    <script type="application/ld+json">${serialized}</script>\n  </head>`,
    );
  }
  return html;
}

function isSafeRoutePath(routePath: string): boolean {
  const clean = routePath.replace(/^\/+|\/+$/g, '');
  if (!clean) return false;
  return clean.split('/').every((segment) => SAFE_ROUTE_SEGMENT_RE.test(segment));
}

function writeStaticRoutePage(outDir: string, routePath: string, html: string): void {
  const clean = routePath.replace(/^\/+|\/+$/g, '');
  if (!isSafeRoutePath(clean)) {
    throw new Error(`Unsafe static route path rejected: "${routePath}"`);
  }
  const resolvedOutDir = path.resolve(outDir);
  const targetDir = path.resolve(resolvedOutDir, clean);
  if (!targetDir.startsWith(`${resolvedOutDir}${path.sep}`)) {
    throw new Error(`Route path escapes output directory: "${routePath}"`);
  }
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
      const safeOriginAttr = escapeHtmlAttr(siteOrigin);
      const safeOriginJson = escapeJsonLd(siteOrigin).slice(1, -1);
      return html
        .replace(
          /(<meta\s+property="og:image"\s+content=")[^"]+("\s*\/>)/,
          (_m, p1: string, p2: string) => `${p1}${safeOriginAttr}og-cover.jpg${p2}`,
        )
        .replace(
          /(<meta\s+name="twitter:image"\s+content=")[^"]+("\s*\/>)/,
          (_m, p1: string, p2: string) => `${p1}${safeOriginAttr}og-cover.jpg${p2}`,
        )
        .replace(
          /(<meta\s+property="og:url"\s+content=")[^"]+("\s*\/>)/,
          (_m, p1: string, p2: string) => `${p1}${safeOriginAttr}${p2}`,
        )
        .replace(
          /(<link\s+rel="canonical"\s+href=")[^"]+("\s*\/>)/,
          (_m, p1: string, p2: string) => `${p1}${safeOriginAttr}${p2}`,
        )
        .replaceAll('https://model-vismayam.pages.dev/', () => safeOriginJson);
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
            "Highlights, official posters, and visual legacy from Model Vismayam at KSD's Model College (Empowered Autonomous), Dombivli East.",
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

        // Dedicated 404.html so Cloudflare Pages returns genuine HTTP 404 for unknown paths
        const notFoundHtml = buildRouteHtml(template, {
          title: `Page Not Found · ${BASE_TITLE}`,
          description:
            "The requested page could not be found on Model Vismayam 2027, KSD's Model College, Dombivli East.",
          robots: 'noindex, follow',
        });
        fs.writeFileSync(path.join(outDir, '404.html'), notFoundHtml, 'utf8');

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
                streetAddress: 'Model College Campus, Khambalpada Road, Kanchangaon, Thakurli',
                addressLocality: 'Dombivli East',
                addressRegion: 'Maharashtra',
                postalCode: '421201',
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
              url: toSafeRegistrationUrl(evt.registrationUrl, canonicalUrl),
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
    sourcemap: false,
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
        'favicon.ico',
        'favicon.svg',
        'favicon-48x48.png',
        'favicon-96x96.png',
        'apple-touch-icon.png',
        'icon-192.png',
        'icon-512.png',
        'art/hero-parchment.webp',
        'art/valay-inner-core.webp',
        'art/valay-outer-ring.webp',
        'art/valay-orb-ring.webp',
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
            src: `${base}icon-192.png`,
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: `${base}icon-512.png`,
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: `${base}favicon.svg`,
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,svg}'],
        globIgnores: [
          '**/og-cover.jpg',
          '**/posters/**',
          '**/gallery/**',
          '**/art/vines-frame.webp',
          '**/404.html',
          '**/googled0d1e56a0fb6634c.html',
        ],
        maximumFileSizeToCacheInBytes: 2 * 1024 * 1024,
        navigateFallback: `${base}index.html`,
        navigateFallbackDenylist: [
          /^\/sitemap\.xml$/,
          /^\/robots\.txt$/,
          /^\/humans\.txt$/,
          /^\/_redirects$/,
          /^\/_headers$/,
          /^\/404\.html$/,
          /^\/googled0d1e56a0fb6634c\.html$/,
          /^\/cdn-cgi\//,
          /\.admin$/,
          /\.(?:webp|png|jpg|jpeg|svg|ico|xml|txt|webmanifest|ics)$/i,
        ],
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /\/(?:art|posters|gallery)\/.*\.(?:webp|png|jpg|jpeg)$/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'vismayam-media-v3',
              networkTimeoutSeconds: 3,
              cacheableResponse: {
                statuses: [200],
              },
              expiration: {
                maxEntries: 80,
                maxAgeSeconds: 60 * 60 * 24 * 7,
                purgeOnQuotaError: true,
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/css2?\b/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'google-fonts-stylesheets',
              cacheableResponse: {
                statuses: [200],
              },
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 30,
                purgeOnQuotaError: true,
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/s\//i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webfonts',
              cacheableResponse: {
                statuses: [200],
              },
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 365,
                purgeOnQuotaError: true,
              },
            },
          },
        ],
      },
    }),
  ],
});
