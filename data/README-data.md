# Purakirti Atlas — dataset

Built 27 Dec 2026 by the pipeline in `../scripts/` (rerun:
`sh scripts/run_pipeline.sh`; downloads cached in `data/raw/`).

## Files

- `sites.json` (1.4 MB) — 555 gazetted archaeological sites.
- `stats.json` — totals, coverage by division/district, sources/licences.
- `raw/` (35 MB, **exclude from final zip**; refetchable) — Dept division
  HTML, 59 district PDFs, Wikidata SPARQL result, Commons metadata,
  parsed `registry.json`, `dept-manifest.json`.

## Sources

1. **Department of Archaeology, Bangladesh** (archaeology.gov.bd, accessed
   27 Dec 2026). Sitemap → 8 division pages ("সংরক্ষিত পুরাকীর্তি"), each a
   Unicode HTML table: district, site count, publish date, PDF download.
   59 district PDFs (5 districts have none: Jamalpur, Rangamati,
   Cox's Bazar, Khagrachhari, Bandarban) hosted on Oracle object storage.
   Each PDF is a 7-column table: serial, site name, photo, location,
   **GPS coordinate**, notification/gazette reference, brief description.
   Division totals on the pages sum to **555** (Dhaka 111, Mymensingh 18,
   Rajshahi 153, Rangpur 59, Khulna 105, Barishal 28, Chattogram 64,
   Sylhet 17), updated Jun–Aug 2026 — one more than the 554 the Cultural
   Affairs Minister quoted to Parliament in Sep 2026 (UNB/Financial
   Express). All 555 rows parsed; every district matches its claimed count.
   No explicit licence on the site: attribute the Department; descriptions
   are reproduced as published — seek permission before commercial reuse.
2. **Wikidata** SPARQL (CC0, accessed 27 Dec 2026): 2,382 candidate items
   in Bangladesh with coordinates and heritage/building types.
3. **Wikimedia Commons** image metadata: per-file licence/credit
   (mostly CC BY-SA 4.0). Always display `image.credit` + `image.licence`.
4. **Wikipedia** "List of archaeological sites in Bangladesh" (CC BY-SA)
   used only as a cross-check: ~170 notable sites, far from complete.

## Encoding / parsing

PDF text is **Bijoy ANSI (SutonnyMJ)** in most files; newer PDFs mix
Unicode Bangla fonts. Words were extracted with positions
(`pdftotext -bbox`), columns assigned per-PDF from the header
column-number row, rows split by serial tokens (ASCII or Bangla digits,
plus 11 sub-entries like (ক)/(খ) under Natore serial 1), and Bijoy
converted with the vendored MIT `bijoy-unicode` package (KovaPDF,
`scripts/vendor/bijoy_unicode/`, licence included). Sample conversions
were verified by hand (see spike report). Known damage: 3 site names in
mixed-font PDFs extract garbled (Narsingdi 6, Bagerhat 20, Chattogram 6);
English words inside Bijoy columns are preserved via a small allowlist.

GPS appears as DMS (454), degrees+decimal-minutes (10) or decimal degrees
(12), in ASCII or Bangla digits. 471/555 (84.9%) parse cleanly and fall
inside Bangladesh. 72 are "-" (missing in source), 9 have DMS overflow
(minutes/seconds ≥ 60 — source typo or mixed-font extraction garble),
2 incomplete, 1 garbled. Invalid coordinates are **never** repaired or
invented: `lat/lng` stay null, `coordRaw` + `coordQuality` explain why.
6 further sites got coordinates from a matched Wikidata item
(`coordSource: "wikidata:Q…"`), for **477 mapped (85.9%)** total.

## Matching (registry ↔ Wikidata)

Bangla-name similarity (spelling-folded, parenthetical variants,
containment) + haversine proximity to dept GPS; greedy one-to-one.
154 matched (27.7%): 126 high, 20 medium, 8 low confidence — see
`matchMethod`, `matchNameSimilarity`, `matchDistanceM` per site.
Median dept↔Wikidata distance for matched sites is 15 m, which
cross-validates dept GPS quality; a few exact-name matches sit 3–4 km
apart (dept or Wikidata coordinate error — flagged by `matchDistanceM`).
Low-confidence matches may be a parent complex rather than the exact
structure (e.g. Lalbagh hammam → Lalbagh Fort); UI should treat
`nameEn`/`image` from low matches as approximate.
139 sites (25.0%) have a Commons image, 150 an English name,
112 an English Wikipedia link, 38 a Bangla Wikipedia link,
26 a Wikidata inception year, 154 a Wikidata type.

## Fields

`id` (division-district-serial slug), `nameBn`, `nameEn` (Wikidata only,
else null — never transliterated/invented), `division/divisionBn`,
`district/districtBn` (normalised: 8 divisions, 64 districts),
`locationText` (dept location column: upazila and/or area — not split
into a claimed upazila), `headingBn`, `serialInDistrict`, `subSerial`,
`lat/lng`, `coordSource`, `coordQuality`, `coordRaw`, `gazetteRef`,
`gazetteYear` (earliest 4-digit year in the gazette text, 540/555),
`descriptionBn` (dept brief description), `type`, `inceptionYear`,
`image{url,thumbUrl,credit,licence,licenceUrl,descriptionUrl}`,
`wikidataQid`, `wikipediaEn/Bn`, match fields, `sourcePdfUrl`,
`sourcePublishDate`.

## Limitations

- 78 sites unmapped (14.1%), concentrated in Cumilla (11), Dhaka (9),
  Shariatpur (6, no GPS in its PDF), Chapainawabganj (6), Narayanganj (5).
  They still have name/district/location/gazette/description for list and
  district views.
- English names/images/types exist only where Wikidata matched (27.7% /
  25.0%). The Bangla dept data is the complete layer; English is a bonus.
- Dept descriptions are official text with no stated licence.
- `gazetteYear` is a heuristic extraction, not a verified gazette date.
- A2A Google My Maps linked from the dept sitemap (Sylhet/Chattogram)
  returned 403 for KML export and was not used; dept PDFs already carry GPS.
