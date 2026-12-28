# পুরাকীর্তি অ্যাটলাস — Purakirti Atlas

A bilingual (Bangla-first, English layer) interactive map of Bangladesh's
**555 gazetted archaeological sites**, built from the Department of
Archaeology's published registry. **477 sites (85.9%) are mapped** from GPS
coordinates printed in the Department's own district PDFs; the other 78 are
listed with district/locality and a "GPS not published" badge — never pinned
by guesswork.

![Atlas home](docs/screenshots/home-desktop.png)

## Why this exists

The official list is not a visitor product: eight division pages leading to
59 district PDFs, most of them in legacy Bijoy encoding, with no map, no
search and no filters. Purakirti Atlas turns that registry into a
map-first atlas with per-record provenance: every site page shows its
gazette reference, coordinate source and quality, the Department's
description quoted as published, and a link to the source PDF.

Honesty rules, enforced in code and tests:

- No invented sites, coordinates, periods or history. Unmapped stays unmapped.
- English names/types/images exist only where a Wikidata match exists
  (154/555, 27.7%); low-confidence matches are flagged in the UI.
- Descriptions are attributed source text (Bangla, as published), not
  generated summaries. Dept text has no stated licence — attribution +
  source-PDF link per site; seek permission before commercial reuse.
- The registry sums to **555** (division pages updated Jun–Aug 2026), one
  more than the **554** the Cultural Affairs Minister quoted to Parliament
  in Sep 2026. Both numbers are stated on the method page.
- 3 site names extract garbled from mixed-font PDFs; they are displayed
  as-is with a source link, not repaired by guesswork.
- Distances are haversine straight-line, labelled as such. No opening
  hours or ticket prices anywhere — the sources don't publish them.
- No analytics, no accounts, no tracking cookies (hence no cookie banner).

## Coverage (27 Dec 2026 dataset)

| | Count |
|---|---|
| Gazetted sites in registry | 555 |
| Mapped (published GPS) | 477 (85.9%) |
| GPS not published | 78 (66 missing, 9 DMS-overflow, 2 incomplete, 1 unparseable) |
| Districts with sites | 59 / 64 |
| Wikidata-matched (EN name/type) | 154 (27.7%) — 126 high / 20 medium / 8 low confidence |
| With Wikimedia Commons photo | 139 (25.0%) |
| With gazette year extracted | 540 |

Dhaka Division is the least mapped (65.8%): Shariatpur's PDF has no GPS at
all (0/6), Cumilla has 11 unmapped, Dhaka district 9. Full breakdown on the
in-app method page; raw numbers in `data/stats.json`.

## Features

- **Atlas** — MapLibre GL clustered map (477 points) with a sandstone-tinted
  OpenFreeMap Positron basemap, synced list, division/district/type/
  gazette-era filters, EN/বাংলা search, shareable URL state, mobile
  map/list toggle. Type filter honestly covers only the 154 enriched sites.
- **Site pages** — all 555 pre-rendered at `/sites/[id]`: BN/EN names,
  location, gazette ref + year, attributed description, Commons photo with
  credit + licence, coordinates with source/quality/raw printed value,
  mini-map (or an explicit unmapped state), Google Maps directions,
  Wikipedia/Wikidata/source-PDF links, nearby sites (straight-line).
- **Registry** — full 555 grouped by division, mapped/unmapped filter, search.
- **Trails** — 4 curated routes (Sonargaon/Panam, Paharpur–Mahasthangarh,
  Bagerhat Sixty Dome cluster, Old Dhaka) built only from mapped sites;
  numbered stops, dashed straight segments labelled "not road routing".
- **Method & sources** — coverage, 554 vs 555, Bijoy conversion, matching
  method, licences, limitations, correction policy.
- **PWA** — manifest + service worker caching the shell and dataset JSON;
  map tiles are opportunistic runtime cache only. This is **not** an
  offline map and never claims to be.
- Launch basics: sitemap (all 555 sites), robots, OG image (Bangla shaped
  via Chromium screenshot — satori cannot shape Bangla), favicon, custom
  404, per-page meta, WCAG AA palette (contrast-computed), alt text,
  security headers. No forms, so no form validation/spam surface.

## Architecture

- Next.js 16 App Router + React 19 + TypeScript strict + Tailwind CSS v4 +
  MapLibre GL JS + lucide-react. Static-first: every route pre-rendered.
- `data/sites.json` (555 records, 1.4 MB) is the committed dataset; the
  atlas client receives slim summaries, detail pages read the full record
  server-side. `scripts/copy-dataset.mjs` copies the dataset to
  `public/data/` at build time for the service worker cache.
- Language: Bangla default, EN toggle persisted in `localStorage`
  (never sent anywhere). Site names fall back to Bangla where no English
  name is published — never transliterated silently.
- Search normalisation folds Bangla digits, strips Latin diacritics and
  punctuation while preserving Bangla combining marks (unit-tested — an
  early version stripped vowel signs; the test caught it).

### Data pipeline (`scripts/`, Python)

Rerunnable: `sh scripts/run_pipeline.sh` (downloads cached in `data/raw/`,
gitignored, ~35 MB).

1. `fetch_dept.py` — archaeology.gov.bd sitemap → 8 division pages → 59
   district PDFs.
2. `parse_dept.py` — positional text extraction, per-PDF column detection,
   Bijoy (SutonnyMJ) → Unicode via the vendored MIT `bijoy-unicode`
   package (`scripts/vendor/`, licence included), GPS parsing (DMS /
   degrees+decimal-minutes / decimal, Bangla + ASCII digits). Invalid
   coordinates are never repaired.
3. `fetch_wikidata.py` + `match.py` — Wikidata SPARQL (CC0) candidates,
   Bangla-name similarity + proximity matching, one-to-one, confidence
   tiers recorded per site. Median dept↔Wikidata distance: 15 m.
4. `fetch_commons.py` — per-file image licence/credit metadata.
5. `build_dataset.py` — emits `data/sites.json` + `data/stats.json`,
   validated against claimed district counts and the Bangladesh bbox.

See `spike-report.md` for the data-spike findings and
`data/README-data.md` for the field-by-field schema.

## Quickstart

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build && pnpm start
pnpm test         # Vitest: search, filters, haversine, dataset integrity, trails
pnpm test:e2e     # Playwright desktop 1440 + mobile 360, incl. axe
pnpm screenshots  # docs/screenshots/* (server must be running on :3200)
```

## Deploy notes

- Set **`NEXT_PUBLIC_SITE_URL`** (see `.env.example`) to the real origin
  before a deploy build — canonical/OG/sitemap/robots derive from it. On
  Vercel, `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` are used as
  fallbacks if unset; otherwise the fallback is a placeholder
  (`purakirti-atlas.example.com`) that must never ship.
- Vercel connects directly with defaults (`pnpm install`, `pnpm build`;
  `prebuild` copies `data/` into `public/data/`). Images are served
  unoptimized from Wikimedia Commons thumbs (already sized), so no
  image-optimizer server is needed. Force HTTPS at the host (HSTS header
  is already set in `next.config.ts`).
- Basemap tiles come from the OpenFreeMap public instance
  (`tiles.openfreemap.org`, no key, attribution required, **no SLA** —
  donation-funded). The style is fetched and recoloured toward sandstone
  at runtime, falling back to stock Positron. For production resilience,
  self-host OpenMapTiles or point `STYLE_URL` in
  `src/components/atlas-map.tsx` at another Positron-compatible style.
- Nothing here is deployed yet; domain/deploy/push are owner decisions.

## Known limitations

- 78 sites unmapped; English layer partial (27.7%); descriptions Bangla-only.
- Gazette year is a heuristic extraction, not a verified gazette date.
- A few dept/Wikidata coordinates disagree by 3–4 km (flagged per record).
- Trail lines are straight segments, not routes; verify access locally.

## Screenshots

Desktop 1440 and mobile 360 captures of home, filtered atlas, site detail
(mapped + unmapped), registry, trails, trail detail and method live in
`docs/screenshots/`.

## Verification (27 Dec 2026, local production build)

- Vitest: 21 tests (search normalisation incl. Bangla vowel-sign
  preservation, filters/eras, haversine, dataset integrity vs stats.json,
  trail stops mapped).
- Playwright: 32 tests, desktop 1440 + mobile 360 — home map/list,
  EN/বাংলা search, filters, unmapped badge, language toggle, detail
  (mapped/unmapped/404), registry, trails, method; axe 0 violations on
  home/registry/trails/method/site-detail at both viewports.
- Lighthouse (home, mobile emulation, local): performance 71,
  accessibility 100, best-practices 96, SEO 100. Measured in a sandbox
  where tile egress is proxy-blocked for Chrome, so performance is a
  floor, not a production figure.
- Screenshot audit at 1440 + 360 for every surface (`docs/screenshots/`);
  it caught a real bug — MapLibre's CSS collapsing the map container to
  height 0 — fixed in `globals.css` and noted in `AGENTS.md`.
