"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  FileText,
  Landmark,
  MapPin,
  MapPinOff,
  Navigation,
  TriangleAlert,
} from "lucide-react";
import type { Site, SiteSummary } from "@/lib/types";
import { num, pick, useLang } from "@/lib/i18n";
import { formatCoord, formatKm } from "@/lib/geo";

const AtlasMap = dynamic(() => import("./atlas-map"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center bg-sand-deep/50 font-mono text-sm text-muted">
      মানচিত্র লোড হচ্ছে… / Loading map…
    </div>
  ),
});

export interface NearbySite {
  summary: SiteSummary;
  km: number;
}

const QUALITY_BN: Record<string, string> = {
  ok: "অধিদপ্তরের PDF থেকে সরাসরি পঠিত",
  "wikidata-filled": "অধিদপ্তরের PDF-এ ছিল না; Wikidata থেকে নেওয়া",
  missing: "অধিদপ্তরের PDF-এ GPS দেওয়া হয়নি",
  "invalid-dms-overflow": "PDF-এর স্থানাঙ্কে মিনিট/সেকেন্ড ৬০-এর বেশি — প্রকাশিত মান ব্যবহারযোগ্য নয়",
  "incomplete-dms": "PDF-এর স্থানাঙ্ক অসম্পূর্ণ",
  unparseable: "PDF-এর স্থানাঙ্ক পাঠযোগ্য নয়",
};
const QUALITY_EN: Record<string, string> = {
  ok: "Read directly from the Department's PDF",
  "wikidata-filled": "Absent from the Department PDF; taken from Wikidata",
  missing: "No GPS published in the Department PDF",
  "invalid-dms-overflow":
    "Minutes/seconds exceed 60 in the published coordinate — not usable as printed",
  "incomplete-dms": "Published coordinate is incomplete",
  unparseable: "Published coordinate could not be read",
};

export default function SiteDetail({
  site,
  summary,
  nearby,
}: {
  site: Site;
  summary: SiteSummary;
  nearby: NearbySite[];
}) {
  const { lang } = useLang();
  const [expanded, setExpanded] = useState(false);
  const mapped = site.lat !== null && site.lng !== null;
  const longDesc = site.descriptionBn.length > 420;
  const directionsUrl = mapped
    ? `https://www.google.com/maps/dir/?api=1&destination=${site.lat},${site.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${site.nameBn} ${site.districtBn}`,
      )}`;

  const rows: { label: string; value: React.ReactNode }[] = [
    {
      label: pick(lang, "অবস্থান", "Location"),
      value: `${site.locationText} · ${lang === "bn" ? `${site.districtBn} জেলা, ${site.divisionBn} বিভাগ` : `${site.district} District, ${site.division} Division`}`,
    },
    {
      label: pick(lang, "গেজেট / প্রজ্ঞাপন", "Gazette / notification"),
      value: site.gazetteRef,
    },
  ];
  if (site.gazetteYear)
    rows.push({
      label: pick(lang, "গেজেটের বছর (উল্লেখ থেকে)", "Gazette year (from reference)"),
      value: num(lang, site.gazetteYear),
    });
  if (site.type)
    rows.push({
      label: pick(lang, "ধরন (Wikidata)", "Type (Wikidata)"),
      value: site.type,
    });
  if (site.inceptionYear)
    rows.push({
      label: pick(lang, "প্রতিষ্ঠা/নির্মাণ সাল (Wikidata)", "Inception year (Wikidata)"),
      value: num(lang, site.inceptionYear),
    });
  rows.push({
    label: pick(lang, "স্থানাঙ্ক", "Coordinates"),
    value: mapped ? (
      <span className="font-mono text-[14px]">{formatCoord(site.lat!, site.lng!)}</span>
    ) : (
      pick(lang, "প্রকাশিত হয়নি", "Not published")
    ),
  });
  rows.push({
    label: pick(lang, "স্থানাঙ্কের উৎস ও মান", "Coordinate source & quality"),
    value: `${site.coordSource ?? "—"} · ${
      lang === "bn"
        ? (QUALITY_BN[site.coordQuality] ?? site.coordQuality)
        : (QUALITY_EN[site.coordQuality] ?? site.coordQuality)
    }${site.coordRaw ? ` · ${pick(lang, "মূল লেখা", "as printed")}: ${site.coordRaw}` : ""}`,
  });
  if (site.matchConfidence)
    rows.push({
      label: pick(lang, "Wikidata মিলের আস্থা", "Wikidata match confidence"),
      value: `${site.matchConfidence}${
        site.matchDistanceM !== null
          ? ` · ${pick(lang, "অধিদপ্তর ও Wikidata স্থানাঙ্কের ব্যবধান", "dept ↔ Wikidata distance")} ${num(lang, Math.round(site.matchDistanceM))} m`
          : ""
      }`,
    });

  return (
    <article className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6">
      <Link
        href={`/?division=${encodeURIComponent(site.division)}&district=${encodeURIComponent(site.district)}`}
        className="inline-flex items-center gap-1.5 font-medium text-teal underline-offset-4 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {pick(lang, "অ্যাটলাসে ফিরুন", "Back to the atlas")}
      </Link>

      <header className="mt-5 border-b-2 border-brick pb-6">
        <p className="font-mono text-[11px] tracking-[0.24em] text-brick uppercase">
          {lang === "bn"
            ? `${site.districtBn} · ${site.divisionBn} বিভাগ`
            : `${site.district} · ${site.division} Division`}
          {mapped && (
            <span className="ml-3 text-muted normal-case">
              {formatCoord(site.lat!, site.lng!)}
            </span>
          )}
        </p>
        <h1 className="mt-2 font-display text-4xl leading-[1.2] font-bold text-ink sm:text-5xl">
          {lang === "en" && site.nameEn ? site.nameEn : site.nameBn}
        </h1>
        {site.nameEn && lang === "bn" && (
          <p className="mt-1 font-latin-display text-xl text-muted italic">{site.nameEn}</p>
        )}
        {lang === "en" && site.nameEn && (
          <p className="mt-1 font-display text-xl text-muted">{site.nameBn}</p>
        )}
        {!site.nameEn && lang === "en" && (
          <p className="mt-2 text-sm text-muted">
            No English name is published for this site in Wikidata, so the Bangla name is
            shown as-is rather than transliterated.
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {mapped ? (
            <span className="inline-flex items-center gap-1.5 border border-teal px-2 py-1 font-mono text-[12px] font-medium text-teal">
              <MapPin className="h-3.5 w-3.5" aria-hidden />
              {pick(lang, "মানচিত্রে আছে", "Mapped")}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 border border-ochre px-2 py-1 font-mono text-[12px] font-medium text-ochre">
              <MapPinOff className="h-3.5 w-3.5" aria-hidden />
              {pick(lang, "GPS প্রকাশিত হয়নি — মানচিত্রে নেই", "GPS not published — not on the map")}
            </span>
          )}
          {site.gazetteYear && (
            <span className="inline-flex items-center gap-1.5 border border-line-strong px-2 py-1 font-mono text-[12px] text-muted">
              <Landmark className="h-3.5 w-3.5" aria-hidden />
              {pick(lang, "গেজেট", "Gazette")} {num(lang, site.gazetteYear)}
            </span>
          )}
        </div>
        {site.matchConfidence === "low" && (
          <p className="mt-4 flex max-w-3xl items-start gap-2 border border-ochre bg-surface px-3 py-2.5 text-[15px] text-ink">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-ochre" aria-hidden />
            {pick(
              lang,
              "Wikidata-র সঙ্গে এই মিলটি কম-আস্থার: ইংরেজি নাম বা ছবিটি হয়তো পুরো কমপ্লেক্সের, এই নির্দিষ্ট স্থাপনার নয়। যাচাই করে ব্যবহার করুন।",
              "The Wikidata match for this site is low-confidence: the English name or photo may describe the wider complex rather than this exact structure. Verify before relying on it.",
            )}
          </p>
        )}
      </header>

      <div className="grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          {site.image && (
            <figure className="mb-8 border border-line-strong bg-surface p-2">
              <div className="relative aspect-[16/10] overflow-hidden bg-sand-deep">
                <Image
                  src={site.image.thumbUrl.split("?")[0] ?? site.image.thumbUrl}
                  alt={lang === "en" && site.nameEn ? site.nameEn : site.nameBn}
                  fill
                  sizes="(max-width: 1024px) 100vw, 760px"
                  className="object-cover"
                  priority
                />
              </div>
              <figcaption className="px-2 pt-2 pb-1 text-[13px] text-muted">
                {pick(lang, "ছবি", "Photo")}: {site.image.credit} ·{" "}
                {site.image.licenceUrl ? (
                  <a href={site.image.licenceUrl} className="text-teal underline-offset-4 hover:underline" target="_blank" rel="noreferrer">
                    {site.image.licence}
                  </a>
                ) : (
                  site.image.licence
                )}{" "}
                ·{" "}
                <a href={site.image.descriptionUrl} className="text-teal underline-offset-4 hover:underline" target="_blank" rel="noreferrer">
                  Wikimedia Commons
                </a>
              </figcaption>
            </figure>
          )}

          <section aria-labelledby="desc-heading">
            <h2 id="desc-heading" className="font-display text-2xl font-bold">
              {pick(lang, "অধিদপ্তরের বিবরণ", "Department's description")}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {pick(
                lang,
                "নিচের লেখাটি প্রত্নতত্ত্ব অধিদপ্তরের প্রকাশিত তালিকা থেকে হুবহু উদ্ধৃত; অ্যাটলাসের নিজের লেখা নয়।",
                "The text below is quoted as published in the Department of Archaeology registry; it is not written by this atlas. It is in Bangla, as published.",
              )}
            </p>
            <div className="mt-4 border-l-[3px] border-terracotta bg-surface px-5 py-4">
              <p className="text-[17px] leading-[1.9] whitespace-pre-line">
                {longDesc && !expanded
                  ? `${site.descriptionBn.slice(0, 420)}…`
                  : site.descriptionBn}
              </p>
              {longDesc && (
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  aria-expanded={expanded}
                  className="mt-3 font-medium text-teal underline-offset-4 hover:underline"
                >
                  {expanded
                    ? pick(lang, "সংক্ষেপ করুন", "Show less")
                    : pick(lang, "পুরো বিবরণ পড়ুন", "Read the full description")}
                </button>
              )}
            </div>
          </section>

          <section aria-labelledby="record-heading" className="mt-10">
            <h2 id="record-heading" className="font-display text-2xl font-bold">
              {pick(lang, "রেকর্ড ও উৎস", "Record & provenance")}
            </h2>
            <dl className="mt-4 divide-y divide-line border border-line-strong bg-surface">
              {rows.map((row) => (
                <div key={row.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[220px_1fr] sm:gap-4">
                  <dt className="font-mono text-[12px] tracking-wide text-muted uppercase">
                    {row.label}
                  </dt>
                  <dd className="text-[15px] leading-relaxed">{row.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-brick px-4 py-2.5 font-semibold text-surface hover:bg-terracotta"
              >
                <Navigation className="h-4 w-4" aria-hidden />
                {mapped
                  ? pick(lang, "Google Maps-এ দিকনির্দেশ", "Directions in Google Maps")
                  : pick(lang, "Google Maps-এ নাম দিয়ে খুঁজুন", "Search by name in Google Maps")}
              </a>
              <a
                href={site.sourcePdfUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-line-strong bg-surface px-4 py-2.5 font-semibold text-teal hover:border-teal"
              >
                <FileText className="h-4 w-4" aria-hidden />
                {pick(lang, "উৎস PDF (অধিদপ্তর)", "Source PDF (Department)")}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
              {site.wikidataQid && (
                <a
                  href={`https://www.wikidata.org/wiki/${site.wikidataQid}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border border-line-strong bg-surface px-4 py-2.5 font-semibold text-teal hover:border-teal"
                >
                  <BookOpen className="h-4 w-4" aria-hidden />
                  Wikidata {site.wikidataQid}
                </a>
              )}
              {site.wikipediaEn && (
                <a href={site.wikipediaEn} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-line-strong bg-surface px-4 py-2.5 font-semibold text-teal hover:border-teal">
                  Wikipedia (EN) <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
              )}
              {site.wikipediaBn && (
                <a href={site.wikipediaBn} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-line-strong bg-surface px-4 py-2.5 font-semibold text-teal hover:border-teal">
                  উইকিপিডিয়া (বাংলা) <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
              )}
            </div>
            <p className="mt-3 text-sm text-muted">
              {pick(
                lang,
                `জেলার তালিকা প্রকাশের তারিখ (উৎসে যেভাবে আছে): ${site.sourcePublishDate}`,
                `District list publish date (as printed in the source): ${site.sourcePublishDate}`,
              )}
            </p>
          </section>
        </div>

        <aside>
          {mapped ? (
            <AtlasMap
              sites={[summary]}
              lang={lang}
              selectedId={site.id}
              onSelect={() => {}}
              fitKey={site.id}
              flyTo={null}
              fitMaxZoom={13}
              ariaLabel={pick(lang, `${site.nameBn}-এর অবস্থান মানচিত্রে`, `Location of ${site.nameEn ?? site.nameBn} on the map`)}
              className="h-[340px] border border-line-strong"
            />
          ) : (
            <div className="grid h-[240px] place-items-center border border-dashed border-line-strong bg-sand-deep/40 p-6 text-center">
              <div>
                <MapPinOff className="mx-auto h-8 w-8 text-ochre" aria-hidden />
                <p className="mt-3 max-w-xs text-muted">
                  {pick(
                    lang,
                    "এই স্থাপনার GPS অধিদপ্তর প্রকাশ করেনি, তাই মানচিত্রে বিন্দু বসানো হয়নি। জেলা ও এলাকার পরিচয় উপরে দেওয়া আছে।",
                    "The Department has not published GPS for this site, so no pin is placed. District and locality are given above.",
                  )}
                </p>
              </div>
            </div>
          )}

          {nearby.length > 0 && (
            <section aria-labelledby="nearby-heading" className="mt-8">
              <h2 id="nearby-heading" className="font-display text-xl font-bold">
                {pick(lang, "কাছাকাছি গেজেটভুক্ত স্থাপনা", "Nearby gazetted sites")}
              </h2>
              <p className="mt-1 text-[13px] text-muted">
                {pick(
                  lang,
                  "দূরত্ব সরলরেখায় মাপা, সড়কপথে নয়।",
                  "Distances are straight-line, not by road.",
                )}
              </p>
              <ul className="mt-3 divide-y divide-line border border-line-strong bg-surface">
                {nearby.map(({ summary: n, km }) => (
                  <li key={n.id}>
                    <Link href={`/sites/${n.id}`} className="flex items-baseline justify-between gap-3 px-4 py-3 hover:bg-sand-deep/50">
                      <span>
                        <span className="block font-display text-[16px] leading-snug font-semibold">
                          {lang === "en" && n.nameEn ? n.nameEn : n.nameBn}
                        </span>
                        <span className="text-sm text-muted">
                          {lang === "bn" ? n.districtBn : n.district}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-[13px] text-brick">
                        {formatKm(km)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </article>
  );
}
