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

## Cloudflare Pages Deployment

- Build command: `npm run build`
- Output directory: `dist`
- SPA routing fallback: `public/_redirects` (`/* /index.html 200`)
- Subdomain: Point `CNAME` `vismayam.model-college.edu.in` → `<project>.pages.dev`
