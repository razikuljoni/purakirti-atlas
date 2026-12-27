import type { SiteSummary } from "./types";

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/**
 * Normalise a search string for EN/বাংলা matching: lowercase, fold Bangla
 * digits to ASCII, strip Latin diacritics, drop punctuation and zero-width
 * joiners, collapse whitespace. Bangla letters are left intact.
 */
export function normalizeSearch(input: string): string {
  return input
    .replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)))
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\u200c\u200d]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function siteMatchesQuery(site: SiteSummary, rawQuery: string): boolean {
  const q = normalizeSearch(rawQuery);
  if (!q) return true;
  const haystack = normalizeSearch(
    [
      site.nameBn,
      site.nameEn ?? "",
      site.district,
      site.districtBn,
      site.division,
      site.divisionBn,
      site.locationText,
      site.type ?? "",
    ].join(" "),
  );
  return q.split(" ").every((token) => haystack.includes(token));
}

export interface AtlasFilters {
  query: string;
  division: string;
  district: string;
  type: string;
  era: string;
  mappedOnly: boolean;
}

export const emptyFilters: AtlasFilters = {
  query: "",
  division: "",
  district: "",
  type: "",
  era: "",
  mappedOnly: false,
};

/** Gazette-era buckets. gazetteYear is the earliest year extracted from the
 *  gazette reference text (540 of 555 sites) — a heuristic, labelled as such. */
export const ERAS: { value: string; bn: string; en: string; test: (y: number) => boolean }[] = [
  { value: "pre-1900", bn: "১৯০০-এর আগে", en: "Before 1900", test: (y) => y < 1900 },
  { value: "1900-1947", bn: "১৯০০–১৯৪৭", en: "1900–1947", test: (y) => y >= 1900 && y <= 1947 },
  { value: "1948-1971", bn: "১৯৪৮–১৯৭১", en: "1948–1971", test: (y) => y >= 1948 && y <= 1971 },
  { value: "1972-2000", bn: "১৯৭২–২০০০", en: "1972–2000", test: (y) => y >= 1972 && y <= 2000 },
  { value: "2001+", bn: "২০০১ থেকে", en: "2001 onwards", test: (y) => y >= 2001 },
];

export function filterSites(sites: SiteSummary[], f: AtlasFilters): SiteSummary[] {
  const era = ERAS.find((e) => e.value === f.era);
  return sites.filter((s) => {
    if (f.division && s.division !== f.division) return false;
    if (f.district && s.district !== f.district) return false;
    if (f.type && s.type !== f.type) return false;
    if (era && (s.gazetteYear === null || !era.test(s.gazetteYear))) return false;
    if (f.mappedOnly && s.lat === null) return false;
    if (f.query && !siteMatchesQuery(s, f.query)) return false;
    return true;
  });
}
