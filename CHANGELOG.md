# Changelog

## 1.0.0 — 2026-12-27

- Data spike + pipeline: 555-site gazetted registry parsed from Department
  of Archaeology division pages and 59 district PDFs (Bijoy → Unicode),
  477 sites mapped from published GPS (85.9%), Wikidata enrichment for 154,
  Commons photos for 139. Dataset + stats committed.
- Atlas home: MapLibre clustered map with sandstone-tinted OpenFreeMap
  basemap, synced list, division/district/type/gazette-era filters,
  EN/বাংলা search, URL state, mobile map/list toggle.
- Site detail pages for all 555 sites with provenance, credits, nearby
  sites and explicit unmapped states; full registry view grouped by
  division.
- Four curated trails from mapped sites only, straight-line distances
  labelled; method/sources page with coverage and the 554 vs 555 note.
- Bangla-first UI with EN toggle; privacy/terms; PWA manifest + service
  worker (shell + dataset; tiles opportunistic, no offline-map claim);
  sitemap/robots/OG/favicon/404; Vitest + Playwright/axe suites; CI.
