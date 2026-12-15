# Model Vismayam 2027 — *Vismayam वलय*

Official web platform for **Model Vismayam 2027** (*Vismayam वलय — The World Beyond Imagination*), hosted by **Keraleeya Samajam (Regd.) Dombivli's Model College (Empowered Autonomous)**.

## Architecture & Tech Stack

- **Framework:** React 19 + TypeScript (strict) + Vite + Tailwind CSS
- **Routing:** React Router (`/` 6-chapter scroll portal + 11 functional routes + `*` fallback)
- **Motion:** GSAP (`ScrollTrigger` + `matchMedia`) + native scroll sync + Canvas 2D golden dust & botanical leaves
- **Offline PWA:** `vite-plugin-pwa` (`registerType: 'autoUpdate'`) precaching app shell, layered artwork, and competition schedules

## Data Pipeline (`scripts/sync-sheet.ts`)

Validate existing data (`src/data/events.json`):

```bash
npx tsx scripts/sync-sheet.ts
```

Sync from a published Master Google Sheet CSV:

```bash
SHEET_CSV_URL="https://docs.google.com/spreadsheets/d/<SHEET_ID>/export?format=csv" npx tsx scripts/sync-sheet.ts
```

Expected columns:
`id, slug, title, committeeId, day, startTime, endTime, venue, format, teamSize, fee, prizePool, preSub, preSubDeadline, description, rules, registrationUrl, whatsappUrl, coordinatorName, coordinatorPhone, posterUrl, subtitle, isFlagship, onSpotEntry`
(`rules` entries separated by `|`; `day` strictly `Day 1` or `Day 2`; times in 24h `HH:MM`; links starting with `https://`).

## Verification & Build

```bash
npm run lint
npx tsc -b
npm run build
```

## Cloudflare Deployment

Deploy via **Cloudflare Pages** (Git integration or Direct Upload) or **Cloudflare Workers Static Assets** (`npx wrangler deploy`):

- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Production URL:** `https://model-vismayam.pages.dev` (project name `model-vismayam`)
- **SPA deep-link routing:** `public/_redirects` (`/* /index.html 200`) and `wrangler.jsonc` (`"pages_build_output_dir": "./dist"`)
- **Edge caching & security headers:** `public/_headers`
- **Auto-deploy (GitHub Actions):** [.github/workflows/deploy-cloudflare.yml](.github/workflows/deploy-cloudflare.yml) deploys `dist` to `model-vismayam` on every push to `main` (requires `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` GitHub repository secrets)
- **Canonical / OG / Sitemap URL (optional):** Set `VITE_SITE_ORIGIN` in Cloudflare build environment variables if attaching a custom domain; defaults to `CF_PAGES_URL` or `https://model-vismayam.pages.dev/`
- **Custom domain:** Point `CNAME` `vismayam.model-college.edu.in` → `<project>.pages.dev` (or add the custom domain in Cloudflare Workers & Pages)
