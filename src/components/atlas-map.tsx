"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl, { type Map as MlMap, type StyleSpecification } from "maplibre-gl";
import type { Lang, SiteSummary } from "@/lib/types";
import { num, pick } from "@/lib/i18n";

const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
const BD_CENTER: [number, number] = [90.35, 23.85];

/** Recolour the Positron basemap toward sandstone/river-teal so the atlas
 *  feels printed rather than default-web. Falls back to the stock style. */
async function loadTintedStyle(): Promise<StyleSpecification | string> {
  try {
    const res = await fetch(STYLE_URL);
    if (!res.ok) return STYLE_URL;
    const style = (await res.json()) as StyleSpecification;
    for (const layer of style.layers ?? []) {
      const id = layer.id.toLowerCase();
      const paint = (layer as { paint?: Record<string, unknown> }).paint;
      if (!paint) continue;
      if (layer.type === "background") paint["background-color"] = "#f3ead6";
      else if (id.includes("water") && layer.type === "fill")
        paint["fill-color"] = "#aecfc6";
      else if (id.includes("waterway") && layer.type === "line")
        paint["line-color"] = "#7fa8a0";
      else if ((id.includes("park") || id.includes("wood") || id.includes("grass")) && layer.type === "fill")
        paint["fill-color"] = "#dde0c2";
      else if (id.includes("landuse") && layer.type === "fill")
        paint["fill-color"] = "#eee2c8";
      else if (id.includes("building") && layer.type === "fill")
        paint["fill-color"] = "#e2cfb2";
      else if (id.includes("boundary") && layer.type === "line")
        paint["line-color"] = "#9a3b26";
    }
    return style;
  } catch {
    return STYLE_URL;
  }
}

function diamondImage(): ImageData {
  const size = 44;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(size / 2, size / 2);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = "#0f4c4c";
  ctx.strokeStyle = "#fffaf0";
  ctx.lineWidth = 4;
  const r = 13;
  ctx.beginPath();
  ctx.rect(-r, -r, r * 2, r * 2);
  ctx.fill();
  ctx.stroke();
  ctx.rotate(-Math.PI / 4);
  ctx.fillStyle = "#fffaf0";
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  return ctx.getImageData(0, 0, size, size);
}

export interface AtlasMapProps {
  sites: SiteSummary[];
  lang: Lang;
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Change to refit the viewport to the current site set. */
  fitKey: string;
  /** Set (with a nonce) to fly to a site chosen from the list. */
  flyTo: { id: string; nonce: number } | null;
  /** Ordered [lng, lat] stops for a trail: draws straight segments + numbers. */
  trailLine?: [number, number][];
  className?: string;
  fitMaxZoom?: number;
  ariaLabel: string;
}

export default function AtlasMap({
  sites,
  lang,
  selectedId,
  onSelect,
  fitKey,
  flyTo,
  trailLine,
  className,
  fitMaxZoom,
  ariaLabel,
}: AtlasMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const readoutRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const stateRef = useRef({ sites, lang, selectedId, onSelect });
  useEffect(() => {
    stateRef.current = { sites, lang, selectedId, onSelect };
  });
  const isTrail = Boolean(trailLine);

  // --- init once ---
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    let cancelled = false;
    let map: MlMap | null = null;
    (async () => {
      const style = await loadTintedStyle();
      if (cancelled || !containerRef.current) return;
      try {
        map = new maplibregl.Map({
          container: containerRef.current,
          style,
          center: BD_CENTER,
          zoom: 6.4,
          minZoom: 5.5,
          maxZoom: 17,
          attributionControl: { compact: false },
        });
      } catch {
        setFailed(true);
        return;
      }
      mapRef.current = map;
      map.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right");
      map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");
      map.on("error", () => {
        /* Tile errors must not blank the atlas; the list remains usable. */
      });
      map.on("mousemove", (e) => {
        if (readoutRef.current) {
          readoutRef.current.textContent = `${e.lngLat.lat.toFixed(4)}° N · ${e.lngLat.lng.toFixed(4)}° E`;
        }
      });
      map.on("load", () => {
        if (!map) return;
        if (!map.hasImage("selected-diamond")) map.addImage("selected-diamond", diamondImage());
        map.addSource("sites", {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
          cluster: !isTrail,
          clusterRadius: 46,
          clusterMaxZoom: 13,
        });
        if (trailLine) {
          map.addSource("trail", {
            type: "geojson",
            data: {
              type: "Feature",
              properties: {},
              geometry: { type: "LineString", coordinates: trailLine },
            },
          });
          map.addLayer({
            id: "trail-line",
            type: "line",
            source: "trail",
            paint: {
              "line-color": "#0f4c4c",
              "line-width": 2.5,
              "line-dasharray": [2, 1.4],
            },
          });
        }
        map.addLayer({
          id: "clusters",
          type: "circle",
          source: "sites",
          filter: ["has", "point_count"],
          paint: {
            "circle-color": "#9a3b26",
            "circle-opacity": 0.92,
            "circle-stroke-color": "#fffaf0",
            "circle-stroke-width": 2,
            "circle-radius": ["step", ["get", "point_count"], 15, 10, 19, 30, 24, 80, 30],
          },
        });
        map.addLayer({
          id: "cluster-count",
          type: "symbol",
          source: "sites",
          filter: ["has", "point_count"],
          layout: {
            "text-field": ["get", "point_count_abbreviated"],
            "text-font": ["Noto Sans Bold"],
            "text-size": 13,
          },
          paint: { "text-color": "#fffaf0" },
        });
        map.addLayer({
          id: "points",
          type: "circle",
          source: "sites",
          filter: ["!", ["has", "point_count"]],
          paint: {
            "circle-color": "#7c2d1e",
            "circle-radius": isTrail ? 11 : 6,
            "circle-stroke-color": "#fffaf0",
            "circle-stroke-width": 1.6,
          },
        });
        if (isTrail) {
          map.addLayer({
            id: "stop-numbers",
            type: "symbol",
            source: "sites",
            layout: {
              "text-field": ["get", "stop"],
              "text-font": ["Noto Sans Bold"],
              "text-size": 12,
              "text-allow-overlap": true,
            },
            paint: { "text-color": "#fffaf0" },
          });
        }
        map.addSource("selected", {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
        });
        map.addLayer({
          id: "selected-marker",
          type: "symbol",
          source: "selected",
          layout: { "icon-image": "selected-diamond", "icon-allow-overlap": true },
        });

        map.on("click", "clusters", (e) => {
          const feature = e.features?.[0];
          const clusterId = feature?.properties?.cluster_id as number | undefined;
          const source = map?.getSource("sites") as maplibregl.GeoJSONSource | undefined;
          if (!feature || clusterId === undefined || !source || !map) return;
          source.getClusterExpansionZoom(clusterId).then((zoom) => {
            const coords = (feature.geometry as { coordinates: unknown }).coordinates as [number, number];
            map?.easeTo({ center: coords, zoom: Math.min(zoom + 0.4, 15) });
          });
        });
        map.on("click", "points", (e) => {
          const feature = e.features?.[0];
          if (!feature || !map) return;
          const id = feature.properties?.id as string;
          const site = stateRef.current.sites.find((s) => s.id === id);
          stateRef.current.onSelect(id);
          if (site && site.lat !== null && site.lng !== null) {
            const l = stateRef.current.lang;
            const name = l === "en" && site.nameEn ? site.nameEn : site.nameBn;
            const place = l === "en" ? `${site.district}, ${site.division}` : `${site.districtBn}, ${site.divisionBn}`;
            new maplibregl.Popup({ offset: 14, closeButton: true })
              .setLngLat([site.lng, site.lat])
              .setHTML(
                `<div style="min-width:180px"><strong style="font-size:16px;line-height:1.35">${escapeHtml(name)}</strong>` +
                  `<div style="color:#5c4636;font-size:13px;margin:2px 0 6px">${escapeHtml(place)}</div>` +
                  `<div style="font-family:monospace;font-size:11px;color:#5c4636">${site.lat.toFixed(5)}° N, ${site.lng.toFixed(5)}° E</div>` +
                  `<a href="/sites/${site.id}" style="display:inline-block;margin-top:8px;color:#0f4c4c;font-weight:600;text-decoration:underline">${l === "bn" ? "বিস্তারিত দেখুন →" : "View details →"}</a></div>`,
              )
              .addTo(map);
          }
        });
        for (const layer of ["clusters", "points"]) {
          map.on("mouseenter", layer, () => {
            if (map) map.getCanvas().style.cursor = "pointer";
          });
          map.on("mouseleave", layer, () => {
            if (map) map.getCanvas().style.cursor = "";
          });
        }
        setReady(true);
      });
    })();
    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- sync features ---
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const source = map.getSource("sites") as maplibregl.GeoJSONSource | undefined;
    source?.setData({
      type: "FeatureCollection",
      features: sites
        .filter((s) => s.lat !== null && s.lng !== null)
        .map((s, i) => ({
          type: "Feature" as const,
          properties: { id: s.id, stop: String(i + 1) },
          geometry: { type: "Point" as const, coordinates: [s.lng!, s.lat!] },
        })),
    });
  }, [sites, ready]);

  // --- selected marker ---
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const site = sites.find((s) => s.id === selectedId);
    const source = map.getSource("selected") as maplibregl.GeoJSONSource | undefined;
    source?.setData({
      type: "FeatureCollection",
      features:
        site && site.lat !== null && site.lng !== null
          ? [
              {
                type: "Feature" as const,
                properties: {},
                geometry: { type: "Point" as const, coordinates: [site.lng, site.lat] },
              },
            ]
          : [],
    });
  }, [selectedId, sites, ready]);

  // --- fit on filter change ---
  const firstFit = useRef(true);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const mapped = sites.filter((s) => s.lat !== null && s.lng !== null);
    if (mapped.length === 0) return;
    const bounds = new maplibregl.LngLatBounds();
    for (const s of mapped) bounds.extend([s.lng!, s.lat!]);
    map.fitBounds(bounds, {
      padding: 56,
      maxZoom: fitMaxZoom ?? (isTrail ? 13 : 11.5),
      duration: firstFit.current ? 0 : 700,
    });
    firstFit.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey, ready]);

  // --- fly to list selection ---
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !flyTo) return;
    const site = stateRef.current.sites.find((s) => s.id === flyTo.id);
    if (!site || site.lat === null || site.lng === null) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    map.flyTo({
      center: [site.lng, site.lat],
      zoom: Math.max(map.getZoom(), 12),
      duration: reduced ? 0 : 900,
    });
  }, [flyTo, ready]);

  if (failed) {
    return (
      <div
        className={`grid place-items-center border border-line-strong bg-sand-deep/50 p-8 text-center ${className ?? ""}`}
        role="img"
        aria-label={ariaLabel}
      >
        <p className="max-w-sm text-muted">
          {pick(
            lang,
            "এই ব্রাউজারে মানচিত্র চালু করা যায়নি (WebGL দরকার)। পাশের তালিকা থেকে সব স্থাপনা দেখা যাবে।",
            "The map could not start in this browser (WebGL required). Every site is still available in the list.",
          )}
        </p>
      </div>
    );
  }

  const mappedCount = sites.filter((s) => s.lat !== null).length;
  return (
    <div className={`relative ${className ?? ""}`}>
      <div
        ref={containerRef}
        className="absolute inset-0"
        role="application"
        aria-label={ariaLabel}
        data-testid="atlas-map"
      />
      <div className="pointer-events-none absolute top-3 left-3 z-10 border border-line-strong bg-surface/92 px-2.5 py-1 font-mono text-[11px] tracking-wide text-muted">
        {num(lang, mappedCount)} {pick(lang, "টি স্থানাঙ্ক মানচিত্রে", "coordinates plotted")}
      </div>
      <div
        ref={readoutRef}
        className="pointer-events-none absolute right-3 bottom-8 z-10 hidden border border-line bg-surface/85 px-2 py-0.5 font-mono text-[11px] text-muted sm:block"
        aria-hidden
      >
        — ° N · — ° E
      </div>
    </div>
  );
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
