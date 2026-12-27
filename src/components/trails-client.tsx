"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Route } from "lucide-react";
import type { SiteSummary } from "@/lib/types";
import type { Trail } from "@/lib/trails";
import { num, pick, useLang } from "@/lib/i18n";
import { formatKm, haversineKm } from "@/lib/geo";

const AtlasMap = dynamic(() => import("./atlas-map"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center bg-sand-deep/50 font-mono text-sm text-muted">
      মানচিত্র লোড হচ্ছে… / Loading map…
    </div>
  ),
});

export function trailLegs(stops: SiteSummary[]): number[] {
  const legs: number[] = [];
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1]!;
    const b = stops[i]!;
    legs.push(haversineKm({ lat: a.lat!, lng: a.lng! }, { lat: b.lat!, lng: b.lng! }));
  }
  return legs;
}

export function TrailsIndex({
  trails,
  stopsBySlug,
}: {
  trails: Trail[];
  stopsBySlug: Record<string, SiteSummary[]>;
}) {
  const { lang } = useLang();
  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-10 sm:px-6">
      <p className="font-mono text-[11px] tracking-[0.28em] text-brick uppercase">
        {pick(lang, "সাজানো ভ্রমণপথ", "Curated routes")}
      </p>
      <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
        {pick(lang, "ভ্রমণপথ", "Trails")}
      </h1>
      <p className="mt-3 max-w-3xl text-[17px] leading-relaxed text-muted">
        {pick(
          lang,
          "প্রতিটি পথ শুধু GPS-প্রকাশিত গেজেটভুক্ত স্থাপনা দিয়ে সাজানো। দূরত্ব সরলরেখায় মাপা — সড়কপথের দূরত্ব নয়, আর মানচিত্রের রেখা সড়ক-নির্দেশনা নয়। খোলার সময় বা টিকিটের দাম এখানে দেওয়া হয়নি, কারণ উৎসে তা নেই।",
          "Every trail is built only from gazetted sites with published GPS. Distances are straight-line — not road distance — and the line on the map is not road routing. Opening hours and ticket prices are not stated, because the sources do not publish them here.",
        )}
      </p>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {trails.map((trail) => {
          const stops = stopsBySlug[trail.slug] ?? [];
          const total = trailLegs(stops).reduce((a, b) => a + b, 0);
          return (
            <article key={trail.slug} className="flex flex-col border border-line-strong bg-surface p-6">
              <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
                <Route className="h-4 w-4 text-teal" aria-hidden />
                {num(lang, stops.length)} {pick(lang, "টি থামা", "stops")} ·{" "}
                {formatKm(total)} {pick(lang, "সরলরেখায়", "straight-line")}
              </p>
              <h2 className="mt-3 font-display text-2xl leading-snug font-bold">
                {pick(lang, trail.titleBn, trail.titleEn)}
              </h2>
              <p className="mt-2 flex-1 leading-relaxed text-muted">
                {pick(lang, trail.introBn, trail.introEn)}
              </p>
              <ol className="mt-4 space-y-1 text-[15px] text-muted">
                {stops.map((s, i) => (
                  <li key={s.id}>
                    <span className="mr-2 font-mono text-[12px] text-brick">
                      {num(lang, i + 1)}.
                    </span>
                    {lang === "en" && s.nameEn ? s.nameEn : s.nameBn}
                  </li>
                ))}
              </ol>
              <Link
                href={`/trails/${trail.slug}`}
                className="mt-5 inline-flex items-center gap-1.5 font-semibold text-teal underline-offset-4 hover:underline"
              >
                {pick(lang, "পথটি খুলুন", "Open this trail")}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function TrailDetail({
  trail,
  stops,
}: {
  trail: Trail;
  stops: SiteSummary[];
}) {
  const { lang } = useLang();
  const legs = trailLegs(stops);
  const total = legs.reduce((a, b) => a + b, 0);
  return (
    <article className="mx-auto max-w-[1200px] px-4 pt-10 sm:px-6">
      <Link href="/trails" className="font-medium text-teal underline-offset-4 hover:underline">
        ← {pick(lang, "সব ভ্রমণপথ", "All trails")}
      </Link>
      <h1 className="mt-3 font-display text-4xl leading-tight font-bold sm:text-5xl">
        {pick(lang, trail.titleBn, trail.titleEn)}
      </h1>
      <p className="mt-3 max-w-3xl text-[17px] leading-relaxed text-muted">
        {pick(lang, trail.introBn, trail.introEn)}
      </p>
      <p className="mt-3 font-mono text-[13px] text-muted">
        {num(lang, stops.length)} {pick(lang, "টি থামা", "stops")} · {formatKm(total)}{" "}
        {pick(lang, "মোট সরলরেখার দূরত্ব (সড়কপথ নয়)", "total straight-line distance (not road distance)")}
      </p>

      <AtlasMap
        sites={stops}
        lang={lang}
        selectedId={null}
        onSelect={() => {}}
        fitKey={trail.slug}
        flyTo={null}
        trailLine={stops.map((s) => [s.lng!, s.lat!] as [number, number])}
        ariaLabel={pick(
          lang,
          `${trail.titleBn} ভ্রমণপথের মানচিত্র — সরলরেখার সংযোগ, সড়কপথ নয়`,
          `Map of the ${trail.titleEn} trail — straight-line segments, not road routing`,
        )}
        className="mt-6 h-[52vh] min-h-[380px] border border-line-strong"
      />
      <p className="mt-2 text-[13px] text-muted">
        {pick(
          lang,
          "ছিন্ন রেখাটি থামাগুলোর মধ্যে সরলরেখার সংযোগ মাত্র — এটি সড়ক বা হাঁটার পথের নির্দেশনা নয়।",
          "The dashed line is only a straight-line connection between stops — it is not a road or walking route.",
        )}
      </p>

      <ol className="mt-8">
        {stops.map((s, i) => (
          <li key={s.id} className="relative border-l-2 border-line-strong pb-8 pl-10 last:pb-2">
            <span className="absolute top-0 -left-[17px] grid h-8 w-8 place-items-center rounded-full border-2 border-surface bg-brick font-mono text-[13px] font-bold text-surface">
              {num(lang, i + 1)}
            </span>
            {i > 0 && (
              <p className="mb-1 font-mono text-[12px] text-teal">
                ↑ {formatKm(legs[i - 1]!)}{" "}
                {pick(lang, "আগের থামা থেকে সরলরেখায়", "straight-line from previous stop")}
              </p>
            )}
            <Link href={`/sites/${s.id}`} className="font-display text-2xl leading-snug font-bold hover:text-brick">
              {lang === "en" && s.nameEn ? s.nameEn : s.nameBn}
            </Link>
            <p className="mt-1 text-muted">
              {lang === "bn"
                ? `${s.locationText} · ${s.districtBn}, ${s.divisionBn}`
                : `${s.locationText} · ${s.district}, ${s.division}`}
            </p>
            <p className="mt-1 font-mono text-[12px] text-muted">
              {s.lat!.toFixed(5)}° N, {s.lng!.toFixed(5)}° E
              {s.gazetteYear
                ? ` · ${pick(lang, "গেজেট", "Gazette")} ${num(lang, s.gazetteYear)}`
                : ""}
            </p>
          </li>
        ))}
      </ol>

      <p className="mt-6 max-w-3xl border border-line-strong bg-surface px-4 py-3 leading-relaxed text-muted">
        {pick(lang, trail.noteBn, trail.noteEn)}
      </p>
    </article>
  );
}
