import type { Metadata } from "next";
import RegistryClient from "@/components/registry-client";
import { divisions, summaries } from "@/lib/data";
import { stats } from "@/lib/stats";

export const metadata: Metadata = {
  title: "তালিকা — Registry",
  description: `All ${stats.total} gazetted archaeological sites in Bangladesh, grouped by division — including the ${stats.total - stats.mapped} without published GPS.`,
  alternates: { canonical: "/registry" },
};

export default function RegistryPage() {
  return <RegistryClient summaries={summaries} divisions={divisions} />;
}
