"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Camera, MapPin, MapPinOff, Search } from "lucide-react";
import type { SiteSummary } from "@/lib/types";
import { siteMatchesQuery } from "@/lib/search";
import { num, pick, useLang } from "@/lib/i18n";

type MappedFilter = "all" | "mapped" | "unmapped";

export default function RegistryClient({
  summaries,
  divisions,
}: {
  summaries: SiteSummary[];
  divisions: { en: string; bn: string; total: number; mapped: number }[];
}) {
  const { lang } = useLang();
  const [query, setQuery] = useState("");
  const [mappedFilter, setMappedFilter] = useState<MappedFilter>("all");

  const filtered = useMemo(
    () =>
      summaries.filter((s) => {
        if (mappedFilter === "mapped" && s.lat === null) return false;
        if (mappedFilter === "unmapped" && s.lat !== null) return false;
        return siteMatchesQuery(s, query);
      }),
    [summaries, query, mappedFilter],
  );

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-10 sm:px-6">
      <p className="font-mono text-[11px] tracking-[0.28em] text-brick uppercase">
        {pick(lang, "সম্পূর্ণ সরকারি তালিকা", "The complete official registry")}
      </p>
      <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
        {pick(lang, "গেজেটভুক্ত পুরাকীর্তির তালিকা", "Registry of gazetted sites")}
      </h1>
      <p className="mt-3 max-w-3xl text-[17px] leading-relaxed text-muted">
        {pick(
          lang,
          `প্রত্নতত্ত্ব অধিদপ্তরের বিভাগভিত্তিক তালিকা থেকে সব ${num(lang, summaries.length)}টি স্থাপনা, বিভাগ অনুযায়ী সাজানো। যেগুলোর GPS প্রকাশিত হয়নি সেগুলোও এখানে আছে — চিহ্ন দিয়ে আলাদা করা।`,
          `All ${summaries.length} sites from the Department of Archaeology's division lists, grouped by division. Sites without published GPS are included and marked.`,
        )}
      </p>

      <div className="mt-6 flex flex-wrap items-end gap-3 border-y border-line-strong bg-surface/70 px-4 py-4">
        <div className="min-w-[240px] flex-1">
          <label htmlFor="registry-search" className="mb-1 block font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
            {pick(lang, "খুঁজুন — নাম বা জেলা", "Search — name or district")}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="registry-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={pick(lang, "যেমন: মসজিদ, mosque, কুমিল্লা…", "e.g. mosque, মসজিদ, Cumilla…")}
              className="w-full border border-line-strong bg-surface py-2 pr-2.5 pl-9 text-[15px]"
            />
          </div>
        </div>
        <div className="flex border border-line-strong bg-surface" role="group" aria-label={pick(lang, "মানচিত্রে আছে কিনা", "Mapped status")}>
          {(
            [
              ["all", "সব", "All"],
              ["mapped", "মানচিত্রে আছে", "Mapped"],
              ["unmapped", "GPS নেই", "No GPS"],
            ] as [MappedFilter, string, string][]
          ).map(([value, bn, en]) => (
            <button
              key={value}
              type="button"
              aria-pressed={mappedFilter === value}
              onClick={() => setMappedFilter(value)}
              className={`px-3 py-2 text-sm font-semibold ${mappedFilter === value ? "bg-brick text-surface" : "text-muted hover:text-ink"}`}
            >
              {pick(lang, bn, en)}
            </button>
          ))}
        </div>
        <p className="font-mono text-[12px] text-muted" role="status">
          {num(lang, filtered.length)} / {num(lang, summaries.length)}
        </p>
      </div>

      {filtered.length === 0 && (
        <p className="py-10 text-muted">
          {pick(lang, "কোনো স্থাপনা মেলেনি।", "No sites match.")}
        </p>
      )}

      {divisions.map((division) => {
        const inDivision = filtered.filter((s) => s.division === division.en);
        if (inDivision.length === 0) return null;
        return (
          <section key={division.en} aria-labelledby={`reg-${division.en}`} className="mt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-brick pb-2">
              <h2 id={`reg-${division.en}`} className="font-display text-2xl font-bold">
                {lang === "bn" ? `${division.bn} বিভাগ` : `${division.en} Division`}
              </h2>
              <p className="font-mono text-[12px] text-muted">
                {num(lang, inDivision.length)} {pick(lang, "টি দেখানো হচ্ছে", "shown")} ·{" "}
                {num(lang, division.mapped)}/{num(lang, division.total)}{" "}
                {pick(lang, "মানচিত্রে", "mapped")}
              </p>
            </div>
            <ul className="divide-y divide-line">
              {inDivision.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/sites/${s.id}`}
                    className="grid items-baseline gap-x-4 gap-y-0.5 py-2.5 hover:bg-surface sm:grid-cols-[minmax(0,1fr)_220px_150px]"
                  >
                    <span className="font-display text-[17px] leading-snug font-semibold">
                      {lang === "en" && s.nameEn ? s.nameEn : s.nameBn}
                      {s.hasImage && (
                        <Camera className="ml-2 inline h-4 w-4 text-ochre" aria-label={pick(lang, "ছবি আছে", "Has photo")} />
                      )}
                    </span>
                    <span className="text-sm text-muted">
                      {lang === "bn" ? s.districtBn : s.district}
                      {s.locationText ? ` · ${s.locationText}` : ""}
                    </span>
                    <span className="flex items-center gap-2 font-mono text-[12px]">
                      {s.lat !== null ? (
                        <span className="inline-flex items-center gap-1 text-teal">
                          <MapPin className="h-3.5 w-3.5" aria-hidden />
                          {pick(lang, "মানচিত্রে", "Mapped")}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-ochre">
                          <MapPinOff className="h-3.5 w-3.5" aria-hidden />
                          {pick(lang, "GPS প্রকাশিত হয়নি", "GPS not published")}
                        </span>
                      )}
                      {s.gazetteYear && (
                        <span className="text-muted">{num(lang, s.gazetteYear)}</span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
