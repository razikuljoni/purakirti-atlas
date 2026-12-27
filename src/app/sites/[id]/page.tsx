import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteDetail, { type NearbySite } from "@/components/site-detail";
import { siteById, sites, summaries, toSummary } from "@/lib/data";
import { haversineKm } from "@/lib/geo";

export function generateStaticParams() {
  return sites.map((s) => ({ id: s.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const site = siteById.get(id);
  if (!site) return {};
  const title = site.nameEn ? `${site.nameBn} (${site.nameEn})` : site.nameBn;
  const description = `${site.locationText}, ${site.districtBn} — ${site.descriptionBn.slice(0, 150)}`;
  return {
    title,
    description,
    alternates: { canonical: `/sites/${site.id}` },
    openGraph: {
      title,
      description,
      type: "article",
      images: site.image ? [{ url: site.image.thumbUrl, alt: site.nameBn }] : undefined,
    },
  };
}

export default async function SitePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const site = siteById.get(id);
  if (!site) notFound();

  let nearby: NearbySite[] = [];
  if (site.lat !== null && site.lng !== null) {
    nearby = summaries
      .filter((s) => s.id !== site.id && s.lat !== null && s.lng !== null)
      .map((summary) => ({
        summary,
        km: haversineKm(
          { lat: site.lat!, lng: site.lng! },
          { lat: summary.lat!, lng: summary.lng! },
        ),
      }))
      .sort((a, b) => a.km - b.km)
      .slice(0, 6);
  }

  return <SiteDetail site={site} summary={toSummary(site)} nearby={nearby} />;
}
