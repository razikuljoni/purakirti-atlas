#!/usr/bin/env python3
"""Fetch Wikidata candidate heritage items in Bangladesh (CC0).

SPARQL: country=Bangladesh (P17=Q902), has coordinates (P625), and
instance-of (P31) is a subclass of archaeological site / cultural
heritage / architectural structure / mosque / temple / church / castle
/ palace / fortification / museum / hospital-building types.
Also fetches the English + Bangla Wikipedia list articles (CC BY-SA)
as a cross-check. Cached in data/raw/; --force refetches.
"""
import json, sys, time
from pathlib import Path
import requests

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
UA = "PurakirtiAtlas-Spike/0.1 (research; contact via razikuljoni.xyz)"
SPARQL = """
SELECT ?item ?coord ?labelEn ?labelBn
  (GROUP_CONCAT(DISTINCT ?image; separator="|") AS ?images)
  (GROUP_CONCAT(DISTINCT ?inception; separator="|") AS ?inceptions)
  (GROUP_CONCAT(DISTINCT ?typeLabel; separator="|") AS ?types)
  (GROUP_CONCAT(DISTINCT ?adminLabel; separator="|") AS ?admins)
  (GROUP_CONCAT(DISTINCT ?article; separator="|") AS ?articles)
WHERE {
  ?item wdt:P17 wd:Q902; wdt:P625 ?coord.
  ?item wdt:P31/wdt:P279* ?type.
  VALUES ?type { wd:Q839954 wd:Q210272 wd:Q811979 wd:Q32815 wd:Q44539
                 wd:Q16970 wd:Q23413 wd:Q16560 wd:Q57821 wd:Q33506 }
  OPTIONAL { ?item rdfs:label ?labelEn FILTER(LANG(?labelEn)="en") }
  OPTIONAL { ?item rdfs:label ?labelBn FILTER(LANG(?labelBn)="bn") }
  OPTIONAL { ?item wdt:P18 ?image }
  OPTIONAL { ?item wdt:P571 ?inception }
  OPTIONAL { ?item wdt:P31 ?t. ?t rdfs:label ?typeLabel
             FILTER(LANG(?typeLabel)="en") }
  OPTIONAL { ?item wdt:P131 ?admin. ?admin rdfs:label ?adminLabel
             FILTER(LANG(?adminLabel)="en") }
  OPTIONAL { ?article schema:about ?item;
             schema:isPartOf <https://en.wikipedia.org/> }
  OPTIONAL { ?article schema:about ?item;
             schema:isPartOf <https://bn.wikipedia.org/> }
}
GROUP BY ?item ?coord ?labelEn ?labelBn
"""


def fetch(url, dest, force, **kw):
    if dest.exists() and dest.stat().st_size > 1000 and not force:
        print(dest.name, "cached"); return
    r = requests.get(url, headers={"User-Agent": UA}, timeout=180, **kw)
    r.raise_for_status()
    dest.write_bytes(r.content)
    print(dest.name, len(r.content), "bytes")
    time.sleep(1)


def main():
    force = "--force" in sys.argv
    fetch("https://query.wikidata.org/sparql", RAW / "wikidata.json", force,
          params={"query": SPARQL, "format": "json"})
    data = json.loads((RAW / "wikidata.json").read_text(encoding="utf-8"))
    print("wikidata items:", len(data["results"]["bindings"]))
    # Wikipedia list articles (cross-check), via REST summary + parse API
    for lang, title in [("en", "List_of_archaeological_sites_in_Bangladesh")]:
        fetch(f"https://{lang}.wikipedia.org/w/api.php",
              RAW / f"wikipedia-list-{lang}.json", force,
              params={"action": "parse", "page": title, "prop": "wikitext",
                      "format": "json", "formatversion": "2"})


if __name__ == "__main__":
    main()
