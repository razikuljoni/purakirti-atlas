import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrailDetail } from "@/components/trails-client";
import { siteById, toSummary } from "@/lib/data";
import { trailBySlug, trails } from "@/lib/trails";

export function generateStaticParams() {
  return trails.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const trail = trailBySlug.get(slug);
  if (!trail) return {};
  return {
    title: `${trail.titleBn} — ${trail.titleEn}`,
    description: trail.introEn,
    alternates: { canonical: `/trails/${trail.slug}` },
  };
}

export default async function TrailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const trail = trailBySlug.get(slug);
  if (!trail) notFound();
  const stops = trail.stopIds.map((id) => toSummary(siteById.get(id)!));
  return <TrailDetail trail={trail} stops={stops} />;
}
