#!/usr/bin/env python3
"""Fetch Wikimedia Commons licence/credit metadata for matched images.
Input: image URLs from Wikidata P18 (Special:FilePath). Output:
data/raw/commons-images.json keyed by file name. Cached; --force refetch.
Licences are per-file (mostly CC BY / CC BY-SA) and must be shown in UI.
"""
import json, re, sys, time
from pathlib import Path
from urllib.parse import unquote
import requests

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
UA = "PurakirtiAtlas-Spike/0.1 (research; contact via razikuljoni.xyz)"


def file_name(url):
    return unquote(url.rsplit("/", 1)[-1])


def main():
    sys.path.insert(0, str(Path(__file__).parent))
    from match import parse_wikidata, match_registry
    registry = json.loads((RAW / "registry.json").read_text(encoding="utf-8"))
    items = parse_wikidata(json.loads((RAW / "wikidata.json").read_text(encoding="utf-8")))
    matches = match_registry(registry, items)
    names = sorted({file_name(u) for m in matches.values()
                    for u in m["item"]["images"][:1]})
    dest = RAW / "commons-images.json"
    if dest.exists() and "--force" not in sys.argv:
        have = json.loads(dest.read_text(encoding="utf-8"))
        if all(n in have for n in names):
            print("commons metadata cached for", len(names), "files")
            return
    out = {}
    for i in range(0, len(names), 50):
        batch = names[i:i + 50]
        r = requests.get("https://commons.wikimedia.org/w/api.php",
                         headers={"User-Agent": UA}, timeout=60,
                         params={"action": "query", "format": "json",
                                 "prop": "imageinfo",
                                 "iiprop": "url|extmetadata|size",
                                 "iiurlwidth": "800",
                                 "titles": "|".join("File:" + n for n in batch)})
        r.raise_for_status()
        for page in r.json()["query"]["pages"].values():
            title = page["title"].removeprefix("File:")
            info = (page.get("imageinfo") or [{}])[0]
            meta = info.get("extmetadata", {})
            def mv(k):
                v = meta.get(k, {}).get("value", "")
                return re.sub(r"<[^>]+>", "", v).strip() or None
            out[title] = {
                "url": info.get("url"), "thumbUrl": info.get("thumburl"),
                "width": info.get("width"), "height": info.get("height"),
                "licence": mv("LicenseShortName"),
                "licenceUrl": mv("LicenseUrl"),
                "artist": mv("Artist"), "credit": mv("Credit"),
                "descriptionUrl": info.get("descriptionurl"),
            }
        print("batch", i, "ok")
        time.sleep(1)
    dest.write_text(json.dumps(out, ensure_ascii=False, indent=1),
                    encoding="utf-8")
    from collections import Counter
    print(len(out), "files; licences:",
          dict(Counter(v["licence"] for v in out.values())))


if __name__ == "__main__":
    main()
