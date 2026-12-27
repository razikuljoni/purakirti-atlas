#!/usr/bin/env python3
"""Build data/sites.json + data/stats.json from registry + Wikidata
matches + Commons image metadata. Validates bbox, unique ids,
division/district normalisation. Coordinates are never invented:
dept GPS first, Wikidata P625 only for matched sites without dept GPS.
"""
import json, re, sys
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import unquote
sys.path.insert(0, str(Path(__file__).parent))
from match import parse_wikidata, match_registry
from geo import BN_DIGITS

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
RAW = DATA / "raw"
SUB_SLUG = {"ক": "ka", "খ": "kha", "গ": "ga", "ঘ": "gha", "ঙ": "nga",
            "চ": "cha", "ছ": "chha", "জ": "ja", "ঝ": "jha", "ট": "ta",
            "ঠ": "tha", "ড": "da", "ঢ": "dha", "ণ": "na", "ত": "ta2",
            "থ": "tha2", "দ": "da2", "ধ": "dha2", "ন": "na2", "প": "pa",
            "ফ": "pha", "ব": "ba", "ভ": "bha", "ম": "ma", "য": "ya",
            "র": "ra", "ল": "la", "শ": "sha", "ষ": "ssa", "স": "sa",
            "হ": "ha"}


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def gazette_year(text):
    years = [int(y) for y in re.findall(r"\d{4}", (text or "").translate(BN_DIGITS))
             if 1800 <= int(y) <= 2026]
    return min(years) if years else None


def main():
    registry = json.loads((RAW / "registry.json").read_text(encoding="utf-8"))
    manifest = json.loads((RAW / "dept-manifest.json").read_text(encoding="utf-8"))
    items = parse_wikidata(json.loads((RAW / "wikidata.json").read_text(encoding="utf-8")))
    commons = json.loads((RAW / "commons-images.json").read_text(encoding="utf-8"))
    matches = match_registry(registry, items)

    sites = []
    for i, s in enumerate(registry):
        sub = ""
        if s["subSerial"]:
            letter = s["subSerial"].strip("()")
            sub = "-" + SUB_SLUG.get(letter, "sub")
        site = {
            "id": f"{slugify(s['division'])}-{slugify(s['district'])}-"
                  f"{s['serial']:02d}{sub}",
            "nameBn": s["nameBn"],
            "nameEn": None,
            "division": s["division"], "divisionBn": s["divisionBn"],
            "district": s["district"], "districtBn": s["districtBn"],
            "locationText": s["locationBn"],
            "headingBn": s["headingBn"],
            "serialInDistrict": s["serial"],
            "subSerial": s["subSerial"],
            "lat": s["lat"], "lng": s["lng"],
            "coordSource": "dept-of-archaeology" if s["lat"] else None,
            "coordQuality": s["coordQuality"],
            "coordRaw": s["gpsRaw"],
            "gazetteRef": s["gazetteBn"],
            "gazetteYear": gazette_year(s["gazetteBn"]),
            "descriptionBn": s["descriptionBn"],
            "type": None, "inceptionYear": None,
            "image": None,
            "wikidataQid": None, "wikipediaEn": None, "wikipediaBn": None,
            "matchConfidence": None, "matchMethod": None,
            "matchNameSimilarity": None, "matchDistanceM": None,
            "sourcePdfUrl": s["pdfUrl"],
            "sourcePublishDate": s["publishDate"],
        }
        m = matches.get(i)
        if m:
            it = m["item"]
            site.update({
                "nameEn": it["labelEn"],
                "wikidataQid": it["qid"],
                "matchConfidence": m["confidence"],
                "matchMethod": m["method"],
                "matchNameSimilarity": m["nameSimilarity"],
                "matchDistanceM": m["distanceM"],
                "type": it["types"][0] if it["types"] else None,
            })
            if it["inceptions"]:
                y = re.search(r"(-?\d{3,4})", it["inceptions"][0])
                if y:
                    site["inceptionYear"] = int(y.group(1))
            for a in it["articles"]:
                if "en.wikipedia.org" in a:
                    site["wikipediaEn"] = a
                if "bn.wikipedia.org" in a:
                    site["wikipediaBn"] = a
            if site["lat"] is None:
                site["lat"], site["lng"] = it["lat"], it["lng"]
                site["coordSource"] = f"wikidata:{it['qid']}"
                site["coordQuality"] = "wikidata-filled"
            if it["images"]:
                fname = unquote(it["images"][0].rsplit("/", 1)[-1])
                meta = commons.get(fname, {})
                site["image"] = {
                    "url": meta.get("url") or it["images"][0],
                    "thumbUrl": meta.get("thumbUrl"),
                    "credit": meta.get("artist") or meta.get("credit"),
                    "licence": meta.get("licence"),
                    "licenceUrl": meta.get("licenceUrl"),
                    "descriptionUrl": meta.get("descriptionUrl"),
                }
        sites.append(site)

    # validation
    ids = [s["id"] for s in sites]
    assert len(ids) == len(set(ids)), "duplicate ids"
    for s in sites:
        if s["lat"] is not None:
            assert 20.5 <= s["lat"] <= 26.7 and 88.0 <= s["lng"] <= 92.7, s
    divisions = sorted({s["division"] for s in sites})
    districts = sorted({(s["division"], s["district"]) for s in sites})
    assert len(divisions) == 8, divisions

    def agg(group):
        n = len(group)
        return {
            "total": n,
            "mapped": sum(1 for s in group if s["lat"] is not None),
            "mappedPct": round(100 * sum(1 for s in group if s["lat"]) / n, 1),
            "withImage": sum(1 for s in group if s["image"]),
            "wikidataMatched": sum(1 for s in group if s["wikidataQid"]),
        }

    by_div, by_dist = {}, {}
    for div in divisions:
        by_div[div] = agg([s for s in sites if s["division"] == div])
    for div, dist in districts:
        by_dist[dist] = {"division": div, **agg(
            [s for s in sites if s["district"] == dist])}
    # zero-site districts from manifest
    for div in manifest["divisions"]:
        for d in div["districts"]:
            if d["district"] not in by_dist:
                by_dist[d["district"]] = {"division": div["division"],
                                          "total": 0, "mapped": 0,
                                          "mappedPct": None, "withImage": 0,
                                          "wikidataMatched": 0}
    total = agg(sites)
    stats = {
        "generated": "2026-12-27",
        "registryTotal": len(sites),
        "claimedByDeptDivisionPages": sum(
            d["claimedTotal"] for d in manifest["divisions"]),
        "claimedByMinisterSep2026": 554,
        **total,
        "mappedPct": round(100 * total["mapped"] / len(sites), 1),
        "withImagePct": round(100 * total["withImage"] / len(sites), 1),
        "coordQuality": dict(Counter(s["coordQuality"] for s in sites)),
        "coordSource": dict(Counter(str(s["coordSource"]).split(":")[0]
                                     for s in sites)),
        "matchConfidence": dict(Counter(str(s["matchConfidence"])
                                         for s in sites)),
        "districtsWithSites": len(districts),
        "districtsTotal": len(by_dist),
        "byDivision": by_div,
        "byDistrict": dict(sorted(by_dist.items())),
        "sources": [
            {"name": "Department of Archaeology, Bangladesh — division pages + per-district PDFs",
             "url": "https://archaeology.gov.bd/views/sitemap",
             "accessed": "2026-12-27",
             "licence": "Government publication; no explicit licence stated on site. Attribute Dept of Archaeology; descriptions reproduced as published — seek permission before commercial reuse."},
            {"name": "Wikidata (SPARQL)",
             "url": "https://query.wikidata.org/sparql",
             "accessed": "2026-12-27", "licence": "CC0"},
            {"name": "Wikimedia Commons image metadata",
             "url": "https://commons.wikimedia.org/w/api.php",
             "accessed": "2026-12-27",
             "licence": "Per-file; see image.licence per site (mostly CC BY-SA)"},
            {"name": "Wikipedia: List of archaeological sites in Bangladesh (cross-check only)",
             "url": "https://en.wikipedia.org/wiki/List_of_archaeological_sites_in_Bangladesh",
             "accessed": "2026-12-27", "licence": "CC BY-SA 4.0"},
        ],
    }
    (DATA / "sites.json").write_text(
        json.dumps(sites, ensure_ascii=False, indent=1), encoding="utf-8")
    (DATA / "stats.json").write_text(
        json.dumps(stats, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps({k: stats[k] for k in
                      ["registryTotal", "mapped", "mappedPct", "withImage",
                       "withImagePct", "wikidataMatched", "coordQuality",
                       "matchConfidence", "districtsWithSites",
                       "districtsTotal"]}, ensure_ascii=False, indent=1))
    print("byDivision:", json.dumps(by_div, indent=1))


if __name__ == "__main__":
    main()
