import type { Metadata } from "next";
import { PrivacyClient } from "@/components/legal-client";

export const metadata: Metadata = {
  title: "গোপনীয়তা — Privacy",
  description: "Purakirti Atlas privacy: no accounts, no analytics, no tracking cookies.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return <PrivacyClient />;
}
