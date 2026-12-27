import type { Metadata } from "next";
import { TrailsIndex } from "@/components/trails-client";
import { siteById, toSummary } from "@/lib/data";
import { trails } from "@/lib/trails";

export const metadata: Metadata = {
  title: "ভ্রমণপথ — Trails",
  description:
    "Curated trails through gazetted archaeological sites in Bangladesh — Sonargaon/Panam, Paharpur–Mahasthangarh, Bagerhat, Old Dhaka. Straight-line distances, mapped stops only.",
  alternates: { canonical: "/trails" },
};

export default function TrailsPage() {
  const stopsBySlug = Object.fromEntries(
    trails.map((t) => [
      t.slug,
      t.stopIds.map((id) => toSummary(siteById.get(id)!)),
    ]),
  );
  return <TrailsIndex trails={trails} stopsBySlug={stopsBySlug} />;
}
