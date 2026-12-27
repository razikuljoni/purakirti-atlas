import sitesJson from "../../data/sites.json";
import { stats } from "./stats";
import type { Site, SiteSummary } from "./types";

export const sites = sitesJson as unknown as Site[];
export { stats };

export const siteById = new Map(sites.map((s) => [s.id, s]));

export function toSummary(s: Site): SiteSummary {
  return {
    id: s.id,
    nameBn: s.nameBn,
    nameEn: s.nameEn,
    division: s.division,
    divisionBn: s.divisionBn,
    district: s.district,
    districtBn: s.districtBn,
    locationText: s.locationText,
    lat: s.lat,
    lng: s.lng,
    gazetteYear: s.gazetteYear,
    type: s.type,
    hasImage: Boolean(s.image),
    matchConfidence: s.matchConfidence,
  };
}

export const summaries: SiteSummary[] = sites.map(toSummary);

export const divisions: { en: string; bn: string; total: number; mapped: number }[] =
  Object.entries(stats.byDivision)
    .map(([en, v]) => {
      const bn = sites.find((s) => s.division === en)?.divisionBn ?? en;
      return { en, bn, total: v.total, mapped: v.mapped };
    })
    .sort((a, b) => b.total - a.total);

export const districts: { en: string; bn: string; division: string; total: number }[] =
  Object.entries(stats.byDistrict)
    .filter(([, v]) => v.total > 0)
    .map(([en, v]) => {
      const bn = sites.find((s) => s.district === en)?.districtBn ?? en;
      return { en, bn, division: v.division, total: v.total };
    })
    .sort((a, b) => a.en.localeCompare(b.en));

export const siteTypes: { type: string; count: number }[] = (() => {
  const counts = new Map<string, number>();
  for (const s of sites) if (s.type) counts.set(s.type, (counts.get(s.type) ?? 0) + 1);
  return [...counts.entries()]
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);
})();
