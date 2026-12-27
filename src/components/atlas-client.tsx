"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Camera, List, Map as MapIcon, MapPinOff, RotateCcw, Search } from "lucide-react";
import type { SiteSummary } from "@/lib/types";
import { ERAS, emptyFilters, filterSites, type AtlasFilters } from "@/lib/search";
import { num, pick, useLang } from "@/lib/i18n";
import { formatCoord } from "@/lib/geo";

const AtlasMap = dynamic(() => import("./atlas-map"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center bg-sand-deep/50 font-mono text-sm text-muted">
      মানচিত্র লোড হচ্ছে… / Loading map…
    </div>
  ),
});

export interface AtlasClientProps {
  summaries: SiteSummary[];
  divisions: { en: string; bn: string; total: number; mapped: number }[];
  districts: { en: string; bn: string; division: string; total: number }[];
  types: { type: string; count: number }[];
  typeKnownCount: number;
}

export default function AtlasClient({
  summaries,
  divisions,
  districts,
  types,
  typeKnownCount,
}: AtlasClientProps) {
  const { lang } = useLang();
  const params = useSearchParams();
  const [filters, setFilters] = useState<AtlasFilters>(() => ({
    query: params.get("q") ?? "",
    division: params.get("division") ?? "",
    district: params.get("district") ?? "",
    type: params.get("type") ?? "",
    era: params.get("era") ?? "",
    mappedOnly: params.get("mapped") === "1",
  }));
  const [selectedId, setSelectedId] = useState<string | null>(params.get("site"));
  const [flyTo, setFlyTo] = useState<{ id: string; nonce: number } | null>(null);
  const [mobileView, setMobileView] = useState<"map" | "list">("map");
  // Cap initial list DOM (555 rows hurts first paint); filters/search
  // narrow the set, and "show all" is one click away.
  const [showAll, setShowAll] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => filterSites(summaries, filters), [summaries, filters]);
  const mappedFiltered = filtered.filter((s) => s.lat !== null).length;
  const districtOptions = districts.filter(
    (d) => !filters.division || d.division === filters.division,
  );

  // URL state (shareable) without a server round-trip.
  useEffect(() => {
    const p = new URLSearchParams();
    if (filters.query) p.set("q", filters.query);
    if (filters.division) p.set("division", filters.division);
    if (filters.district) p.set("district", filters.district);
    if (filters.type) p.set("type", filters.type);
    if (filters.era) p.set("era", filters.era);
    if (filters.mappedOnly) p.set("mapped", "1");
    if (selectedId) p.set("site", selectedId);
    const qs = p.toString();
    window.history.replaceState(null, "", qs ? `/?${qs}` : "/");
  }, [filters, selectedId]);

  const selectFromMap = useCallback((id: string) => {
    setSelectedId(id);
    requestAnimationFrame(() => {
      listRef.current
        ?.querySelector(`[data-site-id="${CSS.escape(id)}"]`)
        ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  }, []);

  const selectFromList = useCallback((id: string) => {
    setSelectedId(id);
    setFlyTo({ id, nonce: Date.now() });
    if (window.innerWidth < 1024) setMobileView("map");
  }, []);

  const set = (patch: Partial<AtlasFilters>) => {
    setShowAll(false);
    setFilters((f) => ({ ...f, ...patch }));
  };
  const hasFilters =
    filters.query || filters.division || filters.district || filters.type ||
    filters.era || filters.mappedOnly;

  const selectClass =
    "w-full border border-line-strong bg-surface px-2.5 py-2 text-[15px] text-ink";
  const labelClass = "mb-1 block font-mono text-[11px] tracking-[0.14em] text-muted uppercase";

  return (
    <section aria-label={pick(lang, "মানচিত্র ও তালিকা", "Map and list")}>
      {/* Filters */}
      <div className="border-y border-line-strong bg-surface/70">
        <div className="mx-auto grid max-w-[1500px] gap-3 px-4 py-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.5fr_repeat(4,minmax(128px,1fr))_auto]">
          <div>
            <label htmlFor="atlas-search" className={labelClass}>
              {pick(lang, "খুঁজুন — নাম বা জেলা", "Search — name or district")}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                id="atlas-search"
                type="search"
                value={filters.query}
                onChange={(e) => set({ query: e.target.value })}
                placeholder={pick(lang, "যেমন: পানাম, Panam, বগুড়া…", "e.g. Panam, পানাম, Bogura…")}
                className={`${selectClass} pl-9`}
              />
            </div>
          </div>
          <div>
            <label htmlFor="filter-division" className={labelClass}>
              {pick(lang, "বিভাগ", "Division")}
            </label>
            <select
              id="filter-division"
              value={filters.division}
              onChange={(e) => set({ division: e.target.value, district: "" })}
              className={selectClass}
            >
              <option value="">{pick(lang, "সব বিভাগ", "All divisions")}</option>
              {divisions.map((d) => (
                <option key={d.en} value={d.en}>
                  {lang === "bn" ? d.bn : d.en} ({num(lang, d.total)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filter-district" className={labelClass}>
              {pick(lang, "জেলা", "District")}
            </label>
            <select
              id="filter-district"
              value={filters.district}
              onChange={(e) => set({ district: e.target.value })}
              className={selectClass}
            >
              <option value="">{pick(lang, "সব জেলা", "All districts")}</option>
              {districtOptions.map((d) => (
                <option key={d.en} value={d.en}>
                  {lang === "bn" ? d.bn : d.en} ({num(lang, d.total)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filter-type" className={labelClass}>
              {pick(lang, "ধরন (Wikidata)", "Type (Wikidata)")}
            </label>
            <select
              id="filter-type"
              value={filters.type}
              onChange={(e) => set({ type: e.target.value })}
              className={selectClass}
            >
              <option value="">{pick(lang, "সব ধরন", "All types")}</option>
              {types.map((t) => (
                <option key={t.type} value={t.type}>
                  {t.type} ({num(lang, t.count)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filter-era" className={labelClass}>
              {pick(lang, "গেজেটের যুগ", "Gazette era")}
            </label>
            <select
              id="filter-era"
              value={filters.era}
              onChange={(e) => set({ era: e.target.value })}
              className={selectClass}
            >
              <option value="">{pick(lang, "সব যুগ", "All eras")}</option>
              {ERAS.map((era) => (
                <option key={era.value} value={era.value}>
                  {pick(lang, era.bn, era.en)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end gap-3 pb-1">
            <label className="flex cursor-pointer items-center gap-2 text-[15px] whitespace-nowrap">
              <input
                type="checkbox"
                checked={filters.mappedOnly}
                onChange={(e) => set({ mappedOnly: e.target.checked })}
                className="h-4 w-4 accent-[#7c2d1e]"
              />
              {pick(lang, "শুধু মানচিত্রে আছে", "Mapped only")}
            </label>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setFilters(emptyFilters);
                  setSelectedId(null);
                }}
                className="flex items-center gap-1 text-[15px] font-medium text-teal underline-offset-4 hover:underline"
              >
                <RotateCcw className="h-4 w-4" aria-hidden />
                {pick(lang, "মুছুন", "Clear")}
              </button>
            )}
          </div>
        </div>
        <p className="mx-auto max-w-[1500px] px-4 pb-3 text-[13px] text-muted sm:px-6">
          {pick(
            lang,
            `ধরন জানা আছে শুধু Wikidata-মিলিত ${num(lang, typeKnownCount)}টি স্থাপনার ক্ষেত্রে — ধরন বাছলে বাকিগুলো বাদ যাবে। গেজেটের বছর গেজেট-উল্লেখ থেকে নেওয়া আনুমানিক হিসাব।`,
            `Type is known only for the ${typeKnownCount} Wikidata-matched sites — choosing a type excludes the rest. Gazette year is extracted from the gazette reference and is approximate.`,
          )}
        </p>
      </div>

      {/* Mobile map/list toggle */}
      <div className="mx-auto flex max-w-[1500px] items-center justify-between px-4 pt-4 sm:px-6 lg:hidden">
        <p className="font-mono text-[12px] text-muted" role="status">
          {num(lang, filtered.length)} {pick(lang, "টি স্থাপনা", "sites")} ·{" "}
          {num(lang, mappedFiltered)} {pick(lang, "মানচিত্রে", "mapped")}
        </p>
        <div className="flex border border-line-strong bg-surface" role="group" aria-label={pick(lang, "দৃশ্য", "View")}>
          <button
            type="button"
            aria-pressed={mobileView === "map"}
            onClick={() => setMobileView("map")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold ${mobileView === "map" ? "bg-brick text-surface" : "text-muted"}`}
          >
            <MapIcon className="h-4 w-4" aria-hidden /> {pick(lang, "মানচিত্র", "Map")}
          </button>
          <button
            type="button"
            aria-pressed={mobileView === "list"}
            onClick={() => setMobileView("list")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold ${mobileView === "list" ? "bg-brick text-surface" : "text-muted"}`}
          >
            <List className="h-4 w-4" aria-hidden /> {pick(lang, "তালিকা", "List")}
          </button>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1500px] gap-0 px-4 py-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_430px] lg:gap-5">
        <div className={`${mobileView === "list" ? "hidden" : "block"} lg:block`}>
          <AtlasMap
            sites={filtered}
            lang={lang}
            selectedId={selectedId}
            onSelect={selectFromMap}
            fitKey={`${filters.division}|${filters.district}|${filters.type}|${filters.era}`}
            flyTo={flyTo}
            ariaLabel={pick(
              lang,
              `বাংলাদেশের মানচিত্র — ${mappedFiltered}টি গেজেটভুক্ত স্থাপনার অবস্থান`,
              `Map of Bangladesh — ${mappedFiltered} gazetted site locations`,
            )}
            className="h-[62vh] min-h-[420px] border border-line-strong lg:sticky lg:top-[76px] lg:h-[calc(100vh-120px)]"
          />
          <p className="mt-2 text-[13px] text-muted">
            {pick(
              lang,
              "গুচ্ছে ক্লিক করলে জুম হবে; বিন্দুতে ক্লিক করলে স্থাপনা নির্বাচিত হবে। টিল-মানচিত্রে GPS-বিহীন স্থাপনা নেই — সেগুলো তালিকায়।",
              "Click a cluster to zoom; click a point to select a site. Sites without published GPS are not on the map — they are in the list.",
            )}
          </p>
        </div>

        <div className={`${mobileView === "map" ? "hidden" : "block"} lg:block`}>
          <p className="mb-2 hidden font-mono text-[12px] text-muted lg:block" role="status">
            {num(lang, filtered.length)} {pick(lang, "টি স্থাপনা", "sites")} ·{" "}
            {num(lang, mappedFiltered)} {pick(lang, "মানচিত্রে", "mapped")} ·{" "}
            {num(lang, filtered.length - mappedFiltered)}{" "}
            {pick(lang, "GPS প্রকাশিত হয়নি", "without published GPS")}
          </p>
          <div
            ref={listRef}
            className="max-h-[70vh] overflow-y-auto border border-line-strong bg-surface lg:max-h-[calc(100vh-150px)]"
            data-testid="site-list"
          >
            {filtered.length === 0 && (
              <p className="p-6 text-muted">
                {pick(
                  lang,
                  "এই শর্তে কোনো স্থাপনা মেলেনি। ফিল্টার কমিয়ে আবার দেখুন।",
                  "No sites match these filters. Try widening them.",
                )}
              </p>
            )}
            <ul className="divide-y divide-line">
              {(showAll ? filtered : filtered.slice(0, 150)).map((s) => {
                const selected = s.id === selectedId;
                const name = lang === "en" && s.nameEn ? s.nameEn : s.nameBn;
                return (
                  <li key={s.id} data-site-id={s.id}>
                    <div
                      className={`px-4 py-3 ${selected ? "bg-sand-deep/70 shadow-[inset_3px_0_0_#0f4c4c]" : ""}`}
                    >
                      <button
                        type="button"
                        onClick={() => selectFromList(s.id)}
                        aria-pressed={selected}
                        className="block w-full text-left"
                      >
                        <span className="flex items-start justify-between gap-3">
                          <span className="font-display text-[17px] leading-snug font-semibold text-ink">
                            {name}
                          </span>
                          {s.hasImage && (
                            <Camera className="mt-1 h-4 w-4 shrink-0 text-ochre" aria-label={pick(lang, "ছবি আছে", "Has photo")} />
                          )}
                        </span>
                        <span className="mt-0.5 block text-sm text-muted">
                          {lang === "bn"
                            ? `${s.districtBn} · ${s.divisionBn} বিভাগ`
                            : `${s.district} · ${s.division} Division`}
                          {s.locationText ? ` · ${s.locationText}` : ""}
                        </span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-2">
                          {s.lat === null ? (
                            <span className="inline-flex items-center gap-1 border border-ochre px-1.5 py-0.5 font-mono text-[11px] font-medium text-ochre">
                              <MapPinOff className="h-3 w-3" aria-hidden />
                              {pick(lang, "GPS প্রকাশিত হয়নি", "GPS not published")}
                            </span>
                          ) : (
                            <span className="font-mono text-[11px] text-muted">
                              {formatCoord(s.lat, s.lng!)}
                            </span>
                          )}
                          {s.gazetteYear && (
                            <span className="font-mono text-[11px] text-muted">
                              {pick(lang, "গেজেট", "Gazette")} {num(lang, s.gazetteYear)}
                            </span>
                          )}
                          {s.matchConfidence === "low" && (
                            <span className="border border-line-strong px-1.5 py-0.5 font-mono text-[11px] text-muted">
                              {pick(lang, "আনুমানিক মিল", "approximate match")}
                            </span>
                          )}
                        </span>
                      </button>
                      {selected && (
                        <Link
                          href={`/sites/${s.id}`}
                          className="mt-2 inline-flex items-center gap-1 font-medium text-teal underline-offset-4 hover:underline"
                        >
                          {pick(lang, "বিস্তারিত, ছবি ও উৎস", "Details, photo and sources")}
                          <ArrowRight className="h-4 w-4" aria-hidden />
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
            {!showAll && filtered.length > 150 && (
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="w-full border-t border-line-strong bg-sand-deep/50 px-4 py-3 font-semibold text-teal hover:bg-sand-deep"
              >
                {pick(
                  lang,
                  `বাকি ${num(lang, filtered.length - 150)}টি দেখান`,
                  `Show the remaining ${filtered.length - 150} sites`,
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
