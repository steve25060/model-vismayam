import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const base = process.env.VITE_BASE || '/';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function resolveSiteOrigin(baseUrl: string): string {
  const envOrigin = process.env.VITE_SITE_ORIGIN?.trim();
  const rawOrigin =
    envOrigin ||
    (baseUrl === '/model-vismayam/'
      ? 'https://steve25060.github.io/model-vismayam/'
      : 'https://vismayam.model-college.edu.in/');
  return rawOrigin.endsWith('/') ? rawOrigin : `${rawOrigin}/`;
}

function spaAndSeoFilesPlugin(baseUrl: string): Plugin {
  let outDir = 'dist';
  let projectRoot = process.cwd();
  return {
    name: 'spa-and-seo-files',
    configResolved(resolved) {
      outDir = path.resolve(resolved.root, resolved.build.outDir);
      projectRoot = resolved.root;
    },
    transformIndexHtml(html) {
      const siteOrigin = resolveSiteOrigin(baseUrl);
      return html.replace(
        /(<meta\s+property="og:image"\s+content=")[^"]+("\s*\/>)/,
        `$1${siteOrigin}og-cover.jpg$2`,
      );
    },
    closeBundle() {
      const indexHtml = path.join(outDir, 'index.html');
      const isGhPages = baseUrl === '/model-vismayam/';
      if (fs.existsSync(indexHtml)) {
        if (isGhPages) {
          fs.copyFileSync(indexHtml, path.join(outDir, '404.html'));
          fs.writeFileSync(path.join(outDir, '.nojekyll'), '');
        } else {
          // Cloudflare Pages uses _redirects (200) for SPA deep links and must not have 404.html
          fs.writeFileSync(path.join(outDir, '_redirects'), '/* /index.html 200\n', 'utf8');
        }
      }

      const siteOrigin = resolveSiteOrigin(baseUrl);

      const committeesPath = path.join(projectRoot, 'src/data/committees.json');
      const eventsPath = path.join(projectRoot, 'src/data/events.json');
      const committees = fs.existsSync(committeesPath)
        ? (JSON.parse(fs.readFileSync(committeesPath, 'utf8')) as { slug: string }[])
        : [];
      const events = fs.existsSync(eventsPath)
        ? (JSON.parse(fs.readFileSync(eventsPath, 'utf8')) as { slug: string }[])
        : [];

      const staticPaths = [
        { path: '', priority: '1.0', changefreq: 'weekly' },
        { path: 'events', priority: '0.9', changefreq: 'daily' },
        { path: 'committees', priority: '0.9', changefreq: 'weekly' },
        { path: 'schedule', priority: '0.9', changefreq: 'daily' },
        { path: 'rules', priority: '0.7', changefreq: 'monthly' },
        { path: 'faq', priority: '0.8', changefreq: 'weekly' },
        { path: 'gallery', priority: '0.7', changefreq: 'weekly' },
        { path: 'contact', priority: '0.7', changefreq: 'monthly' },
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
    },
  };
}

export default defineConfig({
  base,
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
  plugins: [
    react(),
    spaAndSeoFilesPlugin(base),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'og-cover.jpg', 'art/*.webp'],
      manifest: {
        name: 'Model Vismayam 2027 — Vismayam वलय',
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
        globPatterns: ['**/*.{js,css,html,ico,svg,webp,jpg,json}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        navigateFallback: `${base}index.html`,
        navigateFallbackDenylist: [/sitemap\.xml$/, /robots\.txt$/, /\.admin$/],
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
      },
    }),
  ],
});
