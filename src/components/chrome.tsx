"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Languages } from "lucide-react";
import { num, pick, useLang } from "@/lib/i18n";
import { stats } from "@/lib/stats";

const NAV = [
  { href: "/", bn: "অ্যাটলাস", en: "Atlas" },
  { href: "/registry", bn: "তালিকা", en: "Registry" },
  { href: "/trails", bn: "ভ্রমণপথ", en: "Trails" },
  { href: "/method", bn: "পদ্ধতি ও উৎস", en: "Method & sources" },
];

export function Header() {
  const { lang, setLang } = useLang();
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-line-strong bg-sand/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center border border-brick bg-brick text-surface">
            <Compass className="h-5 w-5" aria-hidden />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-xl font-bold text-ink">
              পুরাকীর্তি অ্যাটলাস
            </span>
            <span className="block font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
              Purakirti Atlas · {num(lang, stats.mapped)}/{num(lang, stats.total)}{" "}
              {pick(lang, "মানচিত্রে", "mapped")}
            </span>
          </span>
        </Link>
        <nav
          className="order-3 flex w-full items-center gap-1 overflow-x-auto sm:order-2 sm:w-auto sm:flex-1 sm:justify-center"
          aria-label={pick(lang, "প্রধান নেভিগেশন", "Main navigation")}
        >
          {NAV.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap border-b-2 px-3 py-1.5 text-[15px] font-medium ${
                  active
                    ? "border-terracotta text-brick"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {pick(lang, item.bn, item.en)}
              </Link>
            );
          })}
        </nav>
        <div
          className="order-2 ml-auto flex items-center border border-line-strong bg-surface sm:order-3 sm:ml-0"
          role="group"
          aria-label={pick(lang, "ভাষা বেছে নিন", "Choose language")}
        >
          <Languages className="ml-2 h-4 w-4 text-muted" aria-hidden />
          {(["bn", "en"] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              className={`px-2.5 py-1.5 text-sm font-semibold ${
                lang === l ? "bg-brick text-surface" : "text-muted hover:text-ink"
              }`}
            >
              {l === "bn" ? "বাংলা" : "EN"}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const { lang } = useLang();
  return (
    <footer className="mt-16 border-t border-line-strong bg-sand-deep/60">
      <div className="mx-auto grid max-w-[1500px] gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-display text-lg font-bold">পুরাকীর্তি অ্যাটলাস</p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
            {pick(
              lang,
              `বাংলাদেশের গেজেটভুক্ত ${num(lang, stats.total)}টি প্রত্নতাত্ত্বিক স্থাপনার দ্বিভাষিক মানচিত্র — যার ${num(lang, stats.mapped)}টির GPS স্থানাঙ্ক প্রকাশিত আছে। বাকিগুলো তালিকায় আছে, মানচিত্রে অনুমান করে বসানো হয়নি।`,
              `A bilingual map of Bangladesh's ${stats.total} gazetted archaeological sites — ${stats.mapped} of them with published GPS coordinates. The rest are listed, never pinned by guesswork.`,
            )}
          </p>
        </div>
        <nav aria-label={pick(lang, "ফুটার নেভিগেশন", "Footer navigation")}>
          <p className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
            {pick(lang, "পৃষ্ঠা", "Pages")}
          </p>
          <ul className="mt-3 space-y-1.5 text-[15px]">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-teal underline-offset-4 hover:underline">
                  {pick(lang, item.bn, item.en)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/privacy" className="text-teal underline-offset-4 hover:underline">
                {pick(lang, "গোপনীয়তা", "Privacy")}
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-teal underline-offset-4 hover:underline">
                {pick(lang, "ব্যবহারের শর্ত", "Terms")}
              </Link>
            </li>
          </ul>
        </nav>
        <div className="text-sm leading-relaxed text-muted">
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase">
            {pick(lang, "উৎস ও কৃতজ্ঞতা", "Sources & credits")}
          </p>
          <p className="mt-3">
            {pick(
              lang,
              "তালিকা, GPS ও বিবরণ: প্রত্নতত্ত্ব অধিদপ্তর, বাংলাদেশ (archaeology.gov.bd)। ইংরেজি নাম, ধরন ও ছবির মেটাডেটা: Wikidata (CC0) ও Wikimedia Commons (প্রতিটি ছবির পাশে কৃতিত্ব ও লাইসেন্স)। মানচিত্রের টাইল: OpenFreeMap / OpenMapTiles, তথ্য © OpenStreetMap contributors।",
              "Registry, GPS and descriptions: Department of Archaeology, Bangladesh (archaeology.gov.bd). English names, types and image metadata: Wikidata (CC0) and Wikimedia Commons (credit and licence beside each image). Map tiles: OpenFreeMap / OpenMapTiles, data © OpenStreetMap contributors.",
            )}
          </p>
          <p className="mt-3">
            <Link href="/method" className="text-teal underline-offset-4 hover:underline">
              {pick(lang, "পদ্ধতি, কভারেজ ও সীমাবদ্ধতা →", "Method, coverage and limitations →")}
            </Link>
          </p>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-2 px-4 py-3 font-mono text-[11px] text-muted sm:px-6">
          <span>
            {pick(
              lang,
              `তথ্য সংগ্রহ: ${num(lang, stats.generated)} · কোনো অ্যানালিটিক্স বা অ্যাকাউন্ট নেই`,
              `Dataset compiled ${stats.generated} · No analytics, no accounts`,
            )}
          </span>
          <span>20.5°–26.7° N · 88.0°–92.7° E</span>
        </div>
      </div>
    </footer>
  );
}
