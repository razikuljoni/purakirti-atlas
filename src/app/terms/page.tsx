import type { Metadata } from "next";
import { TermsClient } from "@/components/legal-client";

export const metadata: Metadata = {
  title: "ব্যবহারের শর্ত — Terms",
  description: "Purakirti Atlas terms of use and data reuse licences.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return <TermsClient />;
}
