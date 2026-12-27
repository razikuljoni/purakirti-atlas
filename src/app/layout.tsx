import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { fraunces, hindSiliguri, plexMono, serifBengali } from "./fonts";
import { Footer, Header } from "@/components/chrome";
import { ServiceWorkerRegister } from "@/components/sw-register";
import { LangProvider } from "@/lib/i18n";
import { siteUrl } from "@/lib/site-url";
import { stats } from "@/lib/stats";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "পুরাকীর্তি অ্যাটলাস — Purakirti Atlas",
    template: "%s · পুরাকীর্তি অ্যাটলাস",
  },
  description: `বাংলাদেশের গেজেটভুক্ত ${stats.total}টি প্রত্নতাত্ত্বিক স্থাপনার দ্বিভাষিক মানচিত্র — ${stats.mapped}টি GPS-সহ মানচিত্রে, বাকিগুলো তালিকায়। A bilingual map of Bangladesh's ${stats.total} gazetted archaeological sites, ${stats.mapped} of them mapped from published GPS.`,
  applicationName: "Purakirti Atlas",
  keywords: [
    "Bangladesh archaeology",
    "gazetted sites",
    "পুরাকীর্তি",
    "প্রত্নতত্ত্ব অধিদপ্তর",
    "heritage map Bangladesh",
    "Panam City",
    "Paharpur",
    "Sixty Dome Mosque",
  ],
  openGraph: {
    type: "website",
    siteName: "Purakirti Atlas",
    title: "পুরাকীর্তি অ্যাটলাস — Purakirti Atlas",
    description: `Bangladesh's ${stats.total} gazetted archaeological sites on one bilingual map — ${stats.mapped} mapped from published GPS coordinates, the rest listed honestly.`,
    locale: "bn_BD",
    alternateLocale: "en_US",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#7c2d1e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="bn"
      className={`${serifBengali.variable} ${fraunces.variable} ${hindSiliguri.variable} ${plexMono.variable}`}
    >
      <body className="min-h-screen antialiased">
        <LangProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-brick focus:px-4 focus:py-2 focus:text-surface"
          >
            মূল অংশে যান / Skip to content
          </a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <ServiceWorkerRegister />
        </LangProvider>
      </body>
    </html>
  );
}
