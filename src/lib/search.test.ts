import { describe, expect, it } from "vitest";
import { emptyFilters, filterSites, normalizeSearch, siteMatchesQuery } from "./search";
import { summaries } from "./data";

describe("normalizeSearch", () => {
  it("lowercases and strips Latin diacritics", () => {
    expect(normalizeSearch("Vihāra")).toBe("vihara");
    expect(normalizeSearch("  Panam   City ")).toBe("panam city");
  });
  it("folds Bangla digits to ASCII", () => {
    expect(normalizeSearch("ষাট ৬০")).toBe("ষাট 60");
  });
  it("drops punctuation and zero-width joiners", () => {
    expect(normalizeSearch("পানাম-শহর (পানাম)")).toBe("পানাম শহর পানাম");
  });
});

describe("siteMatchesQuery", () => {
  const panam = summaries.find((s) => s.id === "dhaka-narayanganj-04")!;
  it("matches English name, Bangla name and district", () => {
    expect(siteMatchesQuery(panam, "panam")).toBe(true);
    expect(siteMatchesQuery(panam, "পানাম")).toBe(true);
    expect(siteMatchesQuery(panam, "narayanganj")).toBe(true);
    expect(siteMatchesQuery(panam, "নারায়ণগঞ্জ")).toBe(true);
  });
  it("requires every token", () => {
    expect(siteMatchesQuery(panam, "panam bogura")).toBe(false);
  });
});

describe("filterSites", () => {
  it("filters by division and district", () => {
    const bagerhat = filterSites(summaries, {
      ...emptyFilters,
      division: "Khulna",
      district: "Bagerhat",
    });
    expect(bagerhat).toHaveLength(20);
    expect(bagerhat.every((s) => s.district === "Bagerhat")).toBe(true);
  });
  it("mappedOnly excludes unmapped sites", () => {
    const mapped = filterSites(summaries, { ...emptyFilters, mappedOnly: true });
    expect(mapped).toHaveLength(477);
    expect(mapped.every((s) => s.lat !== null)).toBe(true);
  });
  it("type filter only returns enriched sites", () => {
    const mosques = filterSites(summaries, { ...emptyFilters, type: "mosque" });
    expect(mosques.length).toBeGreaterThan(0);
    expect(mosques.every((s) => s.type === "mosque")).toBe(true);
  });
  it("era filter respects gazette year buckets and excludes unknown years", () => {
    const pre1900 = filterSites(summaries, { ...emptyFilters, era: "pre-1900" });
    expect(pre1900.length).toBeGreaterThan(0);
    expect(pre1900.every((s) => s.gazetteYear !== null && s.gazetteYear < 1900)).toBe(true);
    const recent = filterSites(summaries, { ...emptyFilters, era: "2001+" });
    expect(recent.every((s) => s.gazetteYear !== null && s.gazetteYear >= 2001)).toBe(true);
  });
  it("search finds Bangla names", () => {
    const results = filterSites(summaries, { ...emptyFilters, query: "ষাট গম্বুজ" });
    expect(results.some((s) => s.id === "khulna-bagerhat-01")).toBe(true);
  });
});
