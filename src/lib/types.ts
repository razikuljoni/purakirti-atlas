export interface SiteImage {
  url: string;
  thumbUrl: string;
  credit: string;
  licence: string;
  licenceUrl: string | null;
  descriptionUrl: string;
}

export interface Site {
  id: string;
  nameBn: string;
  nameEn: string | null;
  division: string;
  divisionBn: string;
  district: string;
  districtBn: string;
  locationText: string;
  headingBn: string | null;
  serialInDistrict: number;
  subSerial: string | null;
  lat: number | null;
  lng: number | null;
  coordSource: string | null;
  coordQuality: string;
  coordRaw: string | null;
  gazetteRef: string;
  gazetteYear: number | null;
  descriptionBn: string;
  type: string | null;
  inceptionYear: number | null;
  image: SiteImage | null;
  wikidataQid: string | null;
  wikipediaEn: string | null;
  wikipediaBn: string | null;
  matchConfidence: "high" | "medium" | "low" | null;
  matchMethod: string | null;
  matchNameSimilarity: number | null;
  matchDistanceM: number | null;
  sourcePdfUrl: string;
  sourcePublishDate: string;
}

/** Slim record shipped to the atlas client component (no long descriptions). */
export interface SiteSummary {
  id: string;
  nameBn: string;
  nameEn: string | null;
  division: string;
  divisionBn: string;
  district: string;
  districtBn: string;
  locationText: string;
  lat: number | null;
  lng: number | null;
  gazetteYear: number | null;
  type: string | null;
  hasImage: boolean;
  matchConfidence: Site["matchConfidence"];
}

export type Lang = "bn" | "en";
