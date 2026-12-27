import type { Metadata } from "next";
import MethodClient from "@/components/method-client";

export const metadata: Metadata = {
  title: "পদ্ধতি ও উৎস — Method & sources",
  description:
    "How Purakirti Atlas was built: coverage (477 of 555 mapped), the 554 vs 555 discrepancy, Bijoy-to-Unicode conversion, Wikidata matching, sources, licences and limitations.",
  alternates: { canonical: "/method" },
};

export default function MethodPage() {
  return <MethodClient />;
}
