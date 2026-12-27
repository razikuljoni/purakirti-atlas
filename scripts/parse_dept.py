#!/usr/bin/env python3
"""Parse Dept of Archaeology district PDFs into a registry.

PDFs are Word-2019 exports, A4 landscape, 7-column table:
 1 serial | 2 site name | 3 photo | 4 location | 5 GPS coordinate
 6 notification/gazette | 7 brief description
Text is mostly Bijoy ANSI (SutonnyMJ); some newer PDFs mix Unicode
Bangla fonts whose ToUnicode maps are imperfect (flagged in report).
Column boundaries vary by template vintage, so they are derived per PDF
from the header column-number row (1..7) on the first table page.
Rows start at a serial token (ASCII or Bangla digits, "12.") or a
sub-entry token ("(ক)" / Bijoy "(K)") under a group serial.
Bijoy->Unicode via vendored MIT converter (vendor/bijoy_unicode).
GPS: DMS / degrees+decimal-minutes / decimal degrees, ASCII or Bangla
digits; invalid or missing coordinates stay null with raw kept.
Output: data/raw/registry.json + diagnostics.
"""
import json, re, subprocess, sys
from collections import Counter
from pathlib import Path
from lxml import etree
sys.path.insert(0, str(Path(__file__).parent / "vendor"))
sys.path.insert(0, str(Path(__file__).parent))
from bijoy_unicode import to_unicode
from geo import BN_DIGITS

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
BN_RE = re.compile(r"[\u0980-\u09FF]")
SERIAL_RE = re.compile(r"^(\d{1,3})\.?$")
SUB_RE = re.compile(r"^\(([A-Za-z\u0980-\u09FF])\)$")


def words_of(pdf):
    out = subprocess.run(["pdftotext", "-bbox", str(pdf), "-"],
                         capture_output=True, text=True, check=True).stdout
    doc = etree.fromstring(out.encode())
    ns = {"x": "http://www.w3.org/1999/xhtml"}
    pages = []
    for page in doc.xpath("//x:page", namespaces=ns):
        pages.append([{"t": w.text or "", "x": float(w.get("xMin")),
                       "y": float(w.get("yMin")), "yMax": float(w.get("yMax"))}
                      for w in page.xpath(".//x:word", namespaces=ns)])
    return pages


def header_numbers(words):
    """x-centres of column numbers 1..7 on a page, or None."""
    cands = [w for w in words if w["t"] in list("1234567") and w["y"] < 130]
    by_y = {}
    for w in cands:
        by_y.setdefault(round(w["y"] / 6), []).append(w)
    best = max(by_y.values(), key=lambda ws: len({w["t"] for w in ws}),
               default=[])
    nums = {int(w["t"]): w["x"] for w in best}
    if len(nums) < 6:
        return None
    # some templates number columns 2..7 as 1..6 (serial unnumbered):
    # detected when "1" sits over the name column, not the serial column
    if 7 not in nums and nums.get(1, 0) > 100:
        nums = {k + 1: v for k, v in nums.items()}
    nums["_bottom"] = max(w["yMax"] for w in best)
    return nums


def boundaries(nums):
    """Column xMin boundaries: name|photo|location|gps|gazette|desc.
    Photo column holds images (no text) so its bounds are loose;
    location|gps and gps|gazette are midpoints of header numbers;
    gazette|desc is num6+45 (description starts well left of its
    centred header number in every template vintage)."""
    if not nums:
        return [185, 300, 405, 500, 578]
    loc_gps = min((nums[4] + nums[5]) / 2, nums[4] + 30)
    gps_gaz = (nums[5] + nums[6]) / 2 if 6 in nums else nums[5] + 55
    gaz_desc = nums[6] + 45 if 6 in nums else 578
    return [185, 300, loc_gps, gps_gaz, gaz_desc]


def column(x, bounds):
    names = ["name", "photo", "location", "gps", "gazette", "description"]
    for i, b in enumerate(bounds):
        if x < b:
            return names[i]
    return "description"


def clean_lines(words):
    lines = []
    for w in sorted(words, key=lambda w: (round(w["y"] / 4), w["x"])):
        if lines and abs(lines[-1][0] - w["y"]) < 4:
            lines[-1][1].append(w)
        else:
            lines.append([w["y"], [w]])
    return [" ".join(w["t"] for w in sorted(ws, key=lambda w: w["x"]))
            for _, ws in lines]


EN_KEEP = {"protected", "monuments", "monument", "mounds", "mound",
           "bangladesh", "district", "wise", "department", "archaeology",
           "ref", "government", "of", "and", "in", "by", "list",
           "heritage", "the", "a", "an", "eastern", "bengal", "assam", "museums", "museum", "page", "part", "vol", "volume",
           "gazette", "notification", "no", "dated"}


def convert(text):
    if not text:
        return ""
    parts = []
    for tok in text.split(" "):
        core = re.sub(r"[^A-Za-z]", "", tok).lower()
        if (BN_RE.search(tok) or "@" in tok or "www." in tok
                or ".gov" in tok or core in EN_KEEP):
            parts.append(tok)
        else:
            parts.append(to_unicode(tok))
    return re.sub(r"\s+", " ", " ".join(parts)).strip()


# ---- GPS parsing -------------------------------------------------------
DMS_RE = re.compile(r"(\d{2})[0°০.](\d{1,2})['Õ](\d+(?:\.\d+)?)(?:\"|''|')?")
DM_RE = re.compile(r"(\d{2})[0°০](\d{2}\.\d+)(?:\"|')")       # deg + dec-min
DEC_RE = re.compile(r"(\d{2}\.\d{3,})")                        # decimal deg
DEC6_RE = re.compile(r"(\d{2})0(\d{6})©")                      # 25 0 831636©


def _classify(vals):
    lat = next((v for v in vals if 20.5 <= v <= 26.7), None)
    lng = next((v for v in vals if 88.0 <= v <= 92.7), None)
    return lat, lng


def parse_gps(raw):
    """Return (lat, lng, quality, format). Never invents: overflow or
    garbled DMS -> nulls with quality explaining why."""
    if not raw or raw.strip() in ("-", "–"):
        return None, None, "missing", None
    s = raw.translate(BN_DIGITS).replace(" ", "")
    # DMS triples
    triples = [(int(d), int(m), float(sec)) for d, m, sec in DMS_RE.findall(s)]
    if triples:
        vals, bad = [], False
        for d, m, sec in triples:
            if m >= 60 or sec >= 60:
                bad = True
            vals.append(d + m / 60 + sec / 3600)
        lat, lng = _classify(vals)
        if bad:
            return None, None, "invalid-dms-overflow", "dms"
        if lat is not None and lng is not None:
            q = "ok" if len(triples) == 2 else "ok-multiple-pairs-first-used"
            return round(lat, 6), round(lng, 6), q, "dms"
        return None, None, "incomplete-dms", "dms"
    dm = [(int(d), float(m)) for d, m in DM_RE.findall(s)]
    if dm:
        vals = [d + m / 60 for d, m in dm]
        if any(m >= 60 for _, m in dm):
            return None, None, "invalid-dms-overflow", "deg-decimal-min"
        lat, lng = _classify(vals)
        if lat is not None and lng is not None:
            return round(lat, 6), round(lng, 6), "ok", "deg-decimal-min"
    dec6 = [int(d) + int(f) / 1e6 for d, f in DEC6_RE.findall(s)]
    dec = [float(v) for v in DEC_RE.findall(s)]
    for vals, fmt in [(dec6, "decimal-degrees"), (dec, "decimal-degrees")]:
        lat, lng = _classify(vals)
        if lat is not None and lng is not None:
            return round(lat, 6), round(lng, 6), "ok", fmt
    if s.startswith("-"):
        return None, None, "missing", None
    if re.search(r"\d", s):
        return None, None, "unparseable", None
    return None, None, "missing", None


# ---- PDF parsing -------------------------------------------------------
def parse_pdf(pdf):
    pages = words_of(pdf)
    nums = None
    for words in pages[1:]:
        nums = header_numbers(words)
        if nums:
            break
    bounds = boundaries(nums)
    rows, current, heading = [], None, None
    diag = {"pages": len(pages), "bounds": [round(b) for b in bounds],
            "photoColWords": 0, "headings": []}
    for pi, words in enumerate(pages):
        if pi == 0:
            continue
        pnums = header_numbers(words)
        if pnums:
            header_bottom = pnums["_bottom"]
        elif any(w["t"] == "Av‡jvKwPÎ" and w["y"] < 100 for w in words):
            header_bottom = 70  # header labels but numbers unreadable
        else:
            header_bottom = 0   # continuation page, row starts at top
        body = [w for w in words
                if w["y"] >= header_bottom - 1 and w["y"] < 540]
        lines = []
        for w in sorted(body, key=lambda w: (round(w["y"] / 4), w["x"])):
            if lines and abs(lines[-1][0] - w["y"]) < 4:
                lines[-1][1].append(w)
            else:
                lines.append([w["y"], [w]])
        for li, (y, ws) in enumerate(lines):
            if any("director_general" in w["t"] or w["t"] == "Gd-4/G,"
                   for w in ws):
                continue  # page footer (position varies by template)
            ws_sorted = sorted(ws, key=lambda w: w["x"])
            first = ws_sorted[0]
            serial_m = SERIAL_RE.match(first["t"].translate(BN_DIGITS)) \
                if first["x"] < 95 and first["t"].rstrip(".").translate(BN_DIGITS).isdigit() \
                and first["t"].endswith(".") else None
            sub_m = SUB_RE.match(first["t"]) if first["x"] < 95 else None
            by_col = {}
            for w in ws:
                if w is first and (serial_m or sub_m):
                    continue
                by_col.setdefault(column(w["x"], bounds), []).append(w)
            diag["photoColWords"] += len(by_col.get("photo", []))
            # group heading line: name-only, ends ':', next line is a row
            if (not serial_m and not sub_m and set(by_col) <= {"name"}
                    and current is not None
                    and " ".join(w["t"] for w in by_col.get("name", [])).rstrip().endswith(":")
                    and li + 1 < len(lines)):
                nxt = sorted(lines[li + 1][1], key=lambda w: w["x"])[0]
                if (SERIAL_RE.match(nxt["t"].translate(BN_DIGITS))
                        or SUB_RE.match(nxt["t"])):
                    heading = " ".join(w["t"] for w in
                                       sorted(by_col["name"],
                                              key=lambda w: w["x"]))
                    diag["headings"].append(convert(heading))
                    continue
            if serial_m or sub_m:
                current = {
                    "serial": int(serial_m.group(1)) if serial_m
                              else (rows[-1]["serial"] if rows else None),
                    "subSerial": convert(f"({sub_m.group(1)})") if sub_m else None,
                    "headingBijoy": heading,
                    **{c: [] for c in
                       ["name", "location", "gps", "gazette", "description"]}}
                rows.append(current)
            if current is None:
                continue
            for c in current:
                if c in by_col:
                    current[c].extend(by_col[c])
    # A serial row that is only a group title (no gps/location/gazette,
    # followed by sub-entries) is a heading, not a site.
    sites = []
    for i, r in enumerate(rows):
        raw = {c: " ".join(clean_lines(r[c])) for c in
               ["name", "location", "gps", "gazette", "description"]}
        nxt = rows[i + 1] if i + 1 < len(rows) else None
        if (not r["subSerial"] and nxt and nxt["subSerial"]
                and not raw["description"]):
            heading = raw["name"]
            diag["headings"].append(convert(heading))
            for rr in rows[i + 1:]:
                if rr["subSerial"]:
                    rr["headingBijoy"] = heading
                else:
                    break
            continue
        lat, lng, quality, fmt = parse_gps(raw["gps"])
        sites.append({
            "serial": r["serial"], "subSerial": r["subSerial"],
            "nameBijoy": raw["name"], "nameBn": convert(raw["name"]),
            "headingBn": convert(r["headingBijoy"]) if r["headingBijoy"] else None,
            "locationBijoy": raw["location"],
            "locationBn": convert(raw["location"]),
            "gpsRaw": raw["gps"] or None, "lat": lat, "lng": lng,
            "coordQuality": quality, "coordFormat": fmt,
            "gazetteBijoy": raw["gazette"], "gazetteBn": convert(raw["gazette"]),
            "descriptionBn": convert(raw["description"]),
        })
    return sites, diag


def main():
    manifest = json.loads((RAW / "dept-manifest.json").read_text(encoding="utf-8"))
    registry, problems = [], []
    for div in manifest["divisions"]:
        for dist in div["districts"]:
            if not dist["pdfFile"]:
                continue
            sites, diag = parse_pdf(RAW / dist["pdfFile"])
            ok = sum(1 for s in sites if s["coordQuality"].startswith("ok"))
            flag = "" if len(sites) == dist["claimedCount"] else "  <-- MISMATCH"
            print(f"{div['division']:10s} {dist['district']:16s} "
                  f"claimed {dist['claimedCount']:3d} parsed {len(sites):3d} "
                  f"gps-ok {ok:3d} bounds {diag['bounds']} "
                  f"photoWords {diag['photoColWords']}{flag}")
            if flag:
                problems.append((div["division"], dist["district"],
                                 dist["claimedCount"], len(sites),
                                 [s["serial"] for s in sites]))
            for s in sites:
                registry.append({"division": div["division"],
                                 "divisionBn": div["divisionBn"],
                                 "district": dist["district"],
                                 "districtBn": dist["districtBn"],
                                 "pdfFile": dist["pdfFile"],
                                 "pdfUrl": dist["pdfUrl"],
                                 "publishDate": dist["publishDate"], **s})
    (RAW / "registry.json").write_text(
        json.dumps(registry, ensure_ascii=False, indent=1), encoding="utf-8")
    print("\ntotal parsed:", len(registry))
    print("coord quality:", dict(Counter(s["coordQuality"] for s in registry)))
    print("coord format:", dict(Counter(str(s["coordFormat"]) for s in registry)))
    print("mismatches:", problems)
    print("empty names:", sum(1 for s in registry if not s["nameBn"]))
    print("sub-entries:", sum(1 for s in registry if s["subSerial"]))


if __name__ == "__main__":
    main()
