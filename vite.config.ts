import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const base = process.env.VITE_BASE || '/';
const BASE_TITLE = "Model Vismayam 2027 — वलय | 22nd and 23rd January 2027";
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
  let ogCoverVersion = '2';
  return {
    name: 'spa-and-seo-files',
    configResolved(resolved) {
      outDir = path.resolve(resolved.root, resolved.build.outDir);
      projectRoot = resolved.root;
      const ogCoverPath = path.join(resolved.publicDir, 'og-cover.jpg');
      if (fs.existsSync(ogCoverPath)) {
        ogCoverVersion = crypto
          .createHash('sha256')
          .update(fs.readFileSync(ogCoverPath))
          .digest('hex')
          .slice(0, 8);
      }
    },
    transformIndexHtml(html) {
      const siteOrigin = resolveSiteOrigin();
      const safeOriginAttr = escapeHtmlAttr(siteOrigin);
      const safeOriginJson = escapeJsonLd(siteOrigin).slice(1, -1);
      const ogCoverUrlAttr = `${safeOriginAttr}og-cover.jpg?v=${ogCoverVersion}`;
      return html
        .replace(
          /(<meta\s+property="og:image"\s+content=")[^"]+("\s*\/>)/,
          (_m, p1: string, p2: string) => `${p1}${ogCoverUrlAttr}${p2}`,
        )
        .replace(
          /(<meta\s+name="twitter:image"\s+content=")[^"]+("\s*\/>)/,
          (_m, p1: string, p2: string) => `${p1}${ogCoverUrlAttr}${p2}`,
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
            "The World Beyond Imagination · Explore 25 inter-collegiate competitions across 15 committees at KSD's Model College (Empowered Autonomous), Dombivli East.",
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
          title: `Rules & Awards · ${BASE_TITLE}`,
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
    <loc>${escapeXml(item.path ? `${siteOrigin}${item.path}/` : siteOrigin)}</loc>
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

        // Hidden /admin route (excluded from sitemap.xml, noindex/nofollow)
        const adminHtml = buildRouteHtml(template, {
          title: `Admin · ${BASE_TITLE}`,
          description: 'Admin portal for Model Vismayam 2027.',
          robots: 'noindex, nofollow',
        });
        writeStaticRoutePage(outDir, 'admin', adminHtml);

        for (const item of staticPaths) {
          if (!item.path) continue;
          const html = buildRouteHtml(template, {
            title: item.title,
            description: item.description,
            canonicalUrl: `${siteOrigin}${item.path}/`,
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
            canonicalUrl: `${siteOrigin}${routePath}/`,
          });
          writeStaticRoutePage(outDir, routePath, html);
        }

        for (const evt of events) {
          const routePath = `events/${evt.slug}`;
          const canonicalUrl = `${siteOrigin}${routePath}/`;
          const comm = committeeMap.get(evt.committeeId);
          const startDate = toIsoDateTime(evt.day, evt.startTime) ?? '2027-01-22';

          const eventJsonLd: Record<string, unknown> = {
            '@context': 'https://schema.org',
            '@type': 'Event',
            name: evt.title,
            description: evt.description,
            url: canonicalUrl,
            image: `${siteOrigin}og-cover.jpg?v=${ogCoverVersion}`,
            startDate,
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

const VERSIONED_PUBLIC_DIRS = ['art', 'posters', 'gallery'] as const;
const VERSIONED_ASSET_EXT_RE = /\.(?:webp|png|jpe?g|svg)$/i;
const DIR_ASSET_REF_RE =
  /(art|posters|gallery)\/([a-zA-Z0-9._-]+\.(?:webp|png|jpe?g|svg))(?:\?v=[a-zA-Z0-9_-]+)?/g;
const VAR_ASSET_REF_RE =
  /((?:ART_BASE|GALLERY_BASE)\}\/)([a-zA-Z0-9._-]+\.(?:webp|png|jpe?g|svg))(?:\?v=[a-zA-Z0-9_-]+)?/g;

function buildPublicAssetHashes(publicDir: string): Record<string, string> {
  const hashes: Record<string, string> = {};

  const walk = (absDir: string, relPrefix: string) => {
    if (!fs.existsSync(absDir)) return;
    for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
      const absPath = path.join(absDir, entry.name);
      const relPath = `${relPrefix}/${entry.name}`;
      if (entry.isDirectory()) {
        walk(absPath, relPath);
      } else if (entry.isFile() && VERSIONED_ASSET_EXT_RE.test(entry.name)) {
        hashes[relPath] = crypto
          .createHash('sha256')
          .update(fs.readFileSync(absPath))
          .digest('hex')
          .slice(0, 8);
      }
    }
  };

  for (const dir of VERSIONED_PUBLIC_DIRS) {
    walk(path.join(publicDir, dir), dir);
  }

  return hashes;
}

function versionPublicAssetRefs(source: string, hashes: Record<string, string>): string {
  const withDirRefs = source.replace(
    DIR_ASSET_REF_RE,
    (match, dir: string, file: string) => {
      const hash = hashes[`${dir}/${file}`];
      return hash ? `${dir}/${file}?v=${hash}` : match;
    },
  );
  return withDirRefs.replace(
    VAR_ASSET_REF_RE,
    (match, prefix: string, file: string) => {
      const dir = prefix.startsWith('ART_BASE') ? 'art' : 'gallery';
      const hash = hashes[`${dir}/${file}`];
      return hash ? `${prefix}${file}?v=${hash}` : match;
    },
  );
}

function publicAssetVersionPlugin(): Plugin {
  let hashes: Record<string, string> = {};

  return {
    name: 'public-asset-version',
    enforce: 'pre',
    configResolved(resolved) {
      hashes = buildPublicAssetHashes(resolved.publicDir);
    },
    transformIndexHtml(html) {
      return versionPublicAssetRefs(html, hashes);
    },
    transform(code, id) {
      const cleanId = (id.split('?')[0] ?? id).replace(/\\/g, '/');
      if (!cleanId.includes('/src/') || !/\.(?:[jt]sx?|json)$/.test(cleanId)) {
        return null;
      }
      const updated = versionPublicAssetRefs(code, hashes);
      return updated === code ? null : { code: updated, map: null };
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
    emptyOutDir: true,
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
    publicAssetVersionPlugin(),
    spaAndSeoFilesPlugin(),
    VitePWA({
      selfDestroying: true,
      injectRegister: null,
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
    }),
  ],
});
