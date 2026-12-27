# Purakirti Atlas — data spike report

Date: 27 Dec 2026. Question: is the official gazetted-site list actually
obtainable, parseable, and mappable enough to build on?

## Verdict: PROCEED

The spike gate passes with room to spare. The official list is online,
complete, and — the research note's biggest unknown — **carries GPS
coordinates for most sites in the source PDFs themselves**. No pivot and
no mapped-subset compromise needed: build the full 555-site atlas, with
78 unmapped sites shown in list/district views.

## Bad news first

- The count is **555, not 554**. Division pages (updated Jun–Aug 2026)
  sum to 555; the Minister's Sep 2026 Parliament figure was 554. One site
  was likely gazetted/added between the page updates and the speech, or
  the speech rounded from an older list. Dataset follows the published
  list itself.
- **78 sites (14.1%) have no usable coordinate**: 66 missing ("-" in
  source), 9 DMS-overflow, 2 incomplete, 1 garbled. Shariatpur's PDF has
  no GPS at all (0/6). Cumilla (11 unmapped) and Dhaka district (9) are
  the other concentrations. Dhaka division overall is only ~66% mapped
  vs 83–94% elsewhere.
- English enrichment is thin: Wikidata matched only 154/555 (27.7%),
  images 139 (25.0%), English names 150. Most gazetted mounds/dhaps
  simply have no Wikidata item. Bangla-first UI is not a preference,
  it is what the data supports.
- Dept text has **no stated licence**. Descriptions are reproduced as
  published with attribution; commercial reuse needs permission.
- 3 site names extract garbled from mixed-font PDFs; a few dept GPS
  points disagree with Wikidata by 3–4 km despite exact name matches.

## What was found

- archaeology.gov.bd sitemap → 8 division pages (Unicode HTML tables:
  district, count, publish date, PDF link) → 59 district PDFs on Oracle
  object storage (35 MB raw, cached; 5 districts have zero sites).
- PDFs: Word-2019 A4-landscape 7-column tables — serial, name, photo,
  location, **GPS coordinate**, gazette/notification reference, brief
  description. Template vintages vary (column widths, ASCII vs Bangla
  serial digits, one template numbers columns 2–7 as 1–6, continuation
  pages without headers); parser derives boundaries per PDF.
- **All 555 rows parsed; every district matches its claimed count.**
  11 are sub-entries (Natore Rani Bhabani palace complex, serial 1
  (ক)–(ত)) under a group heading.
- Coordinates: 471 dept GPS parse cleanly (84.9%; DMS 454,
  degrees+decimal-minutes 10, decimal degrees 12; ASCII and Bangla
  digits), +6 filled from matched Wikidata = **477 mapped (85.9%)**,
  all inside Bangladesh bbox, ids unique, 8 divisions / 64 districts
  normalised.
- Gazette references present for all 555; a year extracts for 540
  (1889–2026) — enough for a gazette-era filter/timeline.
- Dept GPS quality cross-check: for 154 Wikidata matches, median
  dept↔Wikidata distance is **15 m** (p90 ~0.5 km). The official
  coordinates are genuinely good, not district centroids.

## Bijoy encoding

Confirmed: SutonnyMJ Bijoy ANSI in most PDFs (WinAnsi, no ToUnicode),
mixed with Unicode Bangla fonts in newer ones. Vendored the MIT-licensed
`bijoy-unicode` Python package (KovaPDF, v1.0.1, licence in
`scripts/vendor/bijoy_unicode/LICENSE`; code inspected — no network).
Hand-verified conversions, all correct:

| Bijoy (extracted) | Unicode |
|---|---|
| cÖZœZË¡ Awa`ßi KZ©…K msiwÿZ †NvwlZ cyivKxwZ©i ZvwjKv | প্রত্নতত্ত্ব অধিদপ্তর কর্তৃক সংরক্ষিত ঘোষিত পুরাকীর্তির তালিকা |
| mvZM¤^yR gmwR` (mvZ gmwR`) | সাতগম্বুজ মসজিদ (সাত মসজিদ) |
| jvjevM `y‡M©i `wÿY-c~e© †ZviY | লালবাগ দুর্গের দক্ষিণ-পূর্ব তোরণ |
| ¯‹‡Üi avc | স্কন্ধের ধাপ |
| ‡MvKzj †ga | গোকুল মেধ |
| evMavbx HwZnvwmK Rv‡g gmwR` | বাগধানী ঐতিহাসিক জামে মসজিদ |
| cywVqv ivRevox | পুঠিয়া রাজবাড়ী |
| Mfb©‡g›U Ae †e½‡ji cÖÁvcb b¤^i: 2637 wewea 30 wW‡m¤^i 1922 | গভর্নমেন্ট অব বেঙ্গলের প্রজ্ঞাপন নম্বর: ২৬৩৭ বিবিধ ৩০ ডিসেম্বর ১৯২২ |

Caveats: English words inside Bijoy columns need an allowlist (else
"Protected Monuments" → gibberish); 3 names in mixed-Unicode-font PDFs
extract garbled at the PDF level (converter cannot fix those).

## Wikidata matching samples (10)

| Registry (dept) | Wikidata | Sim | Dist | Conf |
|---|---|---|---|---|
| ষাট গম্বুজ (মসজিদ), Bagerhat | Sixty Dome Mosque Q2834259 | 1.00 | 3 m | high |
| পাহাড়পুর বৌদ্ধ বিহার (সোমপুর মহাবিহার), Naogaon | Q305044 (no EN label) | 1.00 | 4 m | high |
| ছোট সোনা মসজিদ, Chapainawabganj | Choto Sona Mosque | 1.00 | 7 m | high |
| পানাম শহর (পানাম নগর), Narayanganj | Panam City | 1.00 | 6 m | high |
| মহাস্থানগড়, Bogura | Mahasthangarh | 1.00 | 239 m | high |
| শালবন রাজার প্রাসাদ (শালবন বিহার), Cumilla | Shalban Vihara | 0.80 | 59 m | medium |
| সিতাকোট স্তুপ (বিহার), Dinajpur | Shita Coat Bihar | 0.76 | 11 m | medium |
| আর্মেনিয়ান চার্চ, Dhaka | Armenian Church | 0.71 | 12 m | medium |
| শ্রী শ্রী ঢাকেশ্বরী মন্দির, Dhaka (no dept GPS) | Dhakeshwari Temple | 0.96 | — | medium |
| লালবাগ দুর্গের হাম্মাম, Dhaka | Lalbagh Fort (parent complex) | 0.64 | 76 m | low |

Matching: 126 high / 20 medium / 8 low. Low matches are flagged in the
dataset; treat their English name/image as approximate. Wikipedia list
article cross-check: ~170 notable sites only — the dept list is ~3.3×
larger, which is the product wedge.

## Risks for the build

1. Licence/attribution for dept descriptions (mitigate: attribution +
   link to source PDF per site, already in dataset).
2. 78 unmapped sites must not look broken: district/list views, "GPS not
   published" state; optionally community/Wikidata fill later — never
   geocode-guess.
3. English layer is partial (27.7%): design Bangla-first, English as
   progressive enhancement; do not machine-transliterate names silently.
4. Source drift: dept pages update (2024→2026 vintages already mixed);
   pipeline is rerunnable and cached, counts validated per district.
5. A handful of dept/Wikidata coordinate disagreements (3–4 km) and
   garbled names — surface `coordQuality`/`matchDistanceM`, don't hide.

## Recommendation

**Proceed** with the full atlas on this dataset: 555 sites, 477 mapped
(85.9%), 139 with licensed Commons images, gazette refs + Bangla
descriptions for all. The data story (official list, Bijoy PDFs, GPS
rescue, honest coverage) is itself a strong portfolio narrative.
