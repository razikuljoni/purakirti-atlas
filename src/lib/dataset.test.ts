import { describe, expect, it } from "vitest";
import { divisions, districts, siteById, sites } from "./data";
import { stats } from "./stats";
import { trails } from "./trails";

/**
 * Dataset integrity: the committed JSON must keep matching stats.json and
 * the honesty rules (no guessed coordinates, provenance always present).
 */
describe("dataset integrity", () => {
  it("counts match stats.json", () => {
    expect(sites).toHaveLength(stats.total);
    expect(sites.filter((s) => s.lat !== null)).toHaveLength(stats.mapped);
    expect(sites.filter((s) => s.image)).toHaveLength(stats.withImage);
    expect(sites.filter((s) => s.wikidataQid)).toHaveLength(stats.wikidataMatched);
    expect(stats.total).toBe(555);
    expect(stats.mapped).toBe(477);
  });

  it("ids are unique and every site has a Bangla name, gazette ref and source PDF", () => {
    expect(new Set(sites.map((s) => s.id)).size).toBe(sites.length);
    for (const s of sites) {
      expect(s.nameBn.length).toBeGreaterThan(0);
      expect(s.gazetteRef.length).toBeGreaterThan(0);
      expect(s.sourcePdfUrl).toMatch(/^https:\/\//);
      expect(s.descriptionBn.length).toBeGreaterThan(0);
    }
  });

  it("mapped coordinates fall inside the Bangladesh bounding box", () => {
    for (const s of sites) {
      if (s.lat === null) {
        expect(s.lng).toBeNull();
        expect(s.coordSource).toBeNull();
        continue;
      }
      expect(s.lat).toBeGreaterThanOrEqual(20.5);
      expect(s.lat).toBeLessThanOrEqual(26.7);
      expect(s.lng!).toBeGreaterThanOrEqual(88.0);
      expect(s.lng!).toBeLessThanOrEqual(92.7);
      expect(s.coordSource).toBeTruthy();
    }
  });

  it("8 divisions and 59 districts with sites, matching stats", () => {
    expect(divisions).toHaveLength(8);
    expect(districts).toHaveLength(stats.districtsWithSites);
    for (const d of divisions) {
      expect(sites.filter((s) => s.division === d.en)).toHaveLength(d.total);
      expect(
        sites.filter((s) => s.division === d.en && s.lat !== null),
      ).toHaveLength(d.mapped);
    }
  });

  it("English names only exist with a Wikidata match (never invented)", () => {
    for (const s of sites) {
      if (s.nameEn) expect(s.wikidataQid).toBeTruthy();
      if (s.image) {
        expect(s.image.credit.length).toBeGreaterThan(0);
        expect(s.image.licence.length).toBeGreaterThan(0);
      }
    }
    expect(sites.filter((s) => s.nameEn)).toHaveLength(150);
  });

  it("match confidence tiers match stats", () => {
    const byTier = (tier: string) =>
      sites.filter((s) => s.matchConfidence === tier).length;
    expect(byTier("high")).toBe(126);
    expect(byTier("medium")).toBe(20);
    expect(byTier("low")).toBe(8);
  });
});

describe("trails", () => {
  it("every stop exists in the dataset and is mapped", () => {
    for (const trail of trails) {
      expect(trail.stopIds.length).toBeGreaterThanOrEqual(4);
      expect(new Set(trail.stopIds).size).toBe(trail.stopIds.length);
      for (const id of trail.stopIds) {
        const site = siteById.get(id);
        expect(site, `${trail.slug} stop ${id}`).toBeTruthy();
        expect(site!.lat, `${trail.slug} stop ${id} mapped`).not.toBeNull();
        expect(site!.lng).not.toBeNull();
      }
    }
  });
});
