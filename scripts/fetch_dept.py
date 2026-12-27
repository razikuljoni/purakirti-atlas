#!/usr/bin/env python3
"""Fetch Department of Archaeology division pages + per-district PDFs.

Source: https://archaeology.gov.bd/views/sitemap -> 8 division pages
("সংরক্ষিত পুরাকীর্তি"), each a Unicode HTML table of districts with a
site count, publish date and a PDF download (Oracle object storage).
Polite: identified UA, sequential, 1s pause, everything cached in
data/raw/ (existing files are never refetched unless --force).
Writes data/raw/dept-manifest.json.
"""
import json, re, sys, time
from pathlib import Path
import requests
from lxml import html as LH
sys.path.insert(0, str(Path(__file__).parent))
from geo import DIVISIONS, DISTRICTS, bn_int

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
UA = "PurakirtiAtlas-Spike/0.1 (research; contact via razikuljoni.xyz)"
DIVISION_PAGES = {  # slug -> (division bn, page id from sitemap, 27 Dec 2026)
    "dhaka": ("ঢাকা", "6922dde7933eb65569e16ff2"),
    "mymensingh": ("ময়মনসিংহ", "6922dd39933eb65569e14024"),
    "rajshahi": ("রাজশাহী", "6922df29933eb65569e20433"),
    "rangpur": ("রংপুর", "6922dca5933eb65569e1169f"),
    "khulna": ("খুলনা", "6922df45933eb65569e20fab"),
    "barishal": ("বরিশাল", "6922e128933eb65569e2a90f"),
    "chattogram": ("চট্টগ্রাম", "6922deb6933eb65569e1cce1"),
    "sylhet": ("সিলেট", "6922e035933eb65569e26000"),
}


def get(session, url, dest, force=False):
    if dest.exists() and dest.stat().st_size > 1000 and not force:
        return "cached"
    for attempt in range(4):
        r = session.get(url, timeout=60)
        if r.status_code == 200 and len(r.content) > 1000:
            dest.write_bytes(r.content)
            time.sleep(1)
            return f"fetched {len(r.content)}B"
        print(f"  retry {attempt} {url} -> {r.status_code} {len(r.content)}B")
        time.sleep(3)
    raise RuntimeError(f"failed {url}")


def slugify_en(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def main():
    force = "--force" in sys.argv
    (RAW / "pdf").mkdir(parents=True, exist_ok=True)
    s = requests.Session(); s.headers["User-Agent"] = UA
    manifest = {"source": "https://archaeology.gov.bd/views/sitemap",
                "accessed": "2026-12-27", "divisions": []}
    for slug, (div_bn, page_id) in DIVISION_PAGES.items():
        div_en = DIVISIONS[div_bn]
        url = f"https://archaeology.gov.bd/pages/static-pages/{page_id}"
        page = RAW / f"dept-{slug}.html"
        print(slug, get(s, url, page, force))
        doc = LH.parse(str(page))
        districts, total = [], None
        for row in doc.xpath("//table//tr")[1:]:
            cells = [c.text_content().strip() for c in row.xpath("./td|./th")]
            links = [a.get("href") for a in row.xpath('.//a[contains(@href,".pdf")]')]
            if cells and cells[0].startswith("সর্বমোট"):
                total = bn_int(cells[1]) if len(cells) > 1 else None
                continue
            if len(cells) < 3:
                continue
            dist_bn = cells[1]
            dist_en = DISTRICTS[div_en].get(dist_bn)
            if not dist_en:
                print("  !! unmapped district", div_en, dist_bn)
            count = bn_int(cells[2])
            entry = {"districtBn": dist_bn, "district": dist_en,
                     "claimedCount": count or 0,
                     "publishDate": cells[3] if len(cells) > 3 else None,
                     "pdfUrl": links[0] if links else None, "pdfFile": None}
            if links:
                fname = f"{slug}-{slugify_en(dist_en or dist_bn)}.pdf"
                print(" ", dist_en, count, get(s, links[0], RAW / "pdf" / fname, force))
                entry["pdfFile"] = f"pdf/{fname}"
            districts.append(entry)
        manifest["divisions"].append({
            "divisionBn": div_bn, "division": div_en, "pageUrl": url,
            "claimedTotal": total, "districts": districts})
        print(f"  {div_en}: claimed total {total}, districts {len(districts)}")
    (RAW / "dept-manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
    print("claimed grand total:",
          sum(d["claimedTotal"] or 0 for d in manifest["divisions"]))


if __name__ == "__main__":
    main()
