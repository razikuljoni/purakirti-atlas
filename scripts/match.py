"""Registry <-> Wikidata matching: Bangla-name similarity + proximity.
Conservative by design: a wrong match (wrong image/English name/coords)
is worse than no match. Every match records method + confidence."""
import math, re, unicodedata
from difflib import SequenceMatcher


FOLD = str.maketrans({"ঈ": "ই", "ী": "ি", "ঊ": "উ", "ূ": "ু",
                      "শ": "স", "ষ": "স", "ণ": "ন", "ং": "ঙ"})


def norm_bn(s):
    s = unicodedata.normalize("NFC", s or "")
    s = s.replace("\u200c", "").replace("\u200d", "")
    s = re.sub(r"[\s\-–—,.:;()\[\]/'\"।]+", "", s)
    return s.translate(FOLD)


def name_variants(name_bn):
    """Full name + name without parenthetical + parenthetical alone."""
    out = [name_bn]
    no_paren = re.sub(r"\([^)]*\)", "", name_bn).strip()
    if no_paren and no_paren != name_bn:
        out.append(no_paren)
    for m in re.findall(r"\(([^)]*)\)", name_bn):
        if len(norm_bn(m)) >= 8:
            out.append(m)
    return out


def bn_similarity(a, b):
    na, nb = norm_bn(a), norm_bn(b)
    if not na or not nb:
        return 0.0
    if na == nb:
        return 1.0
    sim = SequenceMatcher(None, na, nb).ratio()
    if min(len(na), len(nb)) >= 8 and (na in nb or nb in na):
        sim = max(sim, 0.88 + 0.12 * min(len(na), len(nb)) / max(len(na), len(nb)))
    return sim


def haversine_m(lat1, lng1, lat2, lng2):
    r = 6371000
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def parse_wikidata(data):
    items = {}
    for b in data["results"]["bindings"]:
        def v(k):
            return b.get(k, {}).get("value")
        qid = v("item").rsplit("/", 1)[-1]
        m = re.match(r"Point\(([\d.]+) ([\d.]+)\)", v("coord") or "")
        if not m:
            continue
        lng, lat = float(m.group(1)), float(m.group(2))
        if not (20.5 <= lat <= 26.7 and 88.0 <= lng <= 92.7):
            continue
        it = items.setdefault(qid, {
            "qid": qid, "labelEn": v("labelEn"), "labelBn": v("labelBn"),
            "lat": lat, "lng": lng,
            "images": [x for x in (v("images") or "").split("|") if x],
            "inceptions": [x for x in (v("inceptions") or "").split("|") if x],
            "types": [x for x in (v("types") or "").split("|") if x],
            "admins": [x for x in (v("admins") or "").split("|") if x],
            "articles": [x for x in (v("articles") or "").split("|") if x],
        })
        # duplicate rows = multiple coords; keep first, note spread
        if abs(it["lat"] - lat) > 0.01 or abs(it["lng"] - lng) > 0.01:
            it.setdefault("coordVariants", []).append([lat, lng])
    return list(items.values())


def match_registry(registry, items):
    """Return {registry_index: match_dict}. Greedy one-to-one by score.
    Candidate prefilter: spatial box around dept coord, plus exact
    normalised Bangla-label index (for sites without dept GPS)."""
    exact_index = {}
    for it in items:
        if it["labelBn"]:
            exact_index.setdefault(norm_bn(it["labelBn"].split(",")[0]),
                                   []).append(it)
            exact_index.setdefault(norm_bn(it["labelBn"]), []).append(it)
    candidates = []
    for i, s in enumerate(registry):
        variants = name_variants(s["nameBn"])
        if s.get("headingBn"):
            variants.append(s["headingBn"].rstrip(":"))
        pool = {}
        if s["lat"] is not None:
            for it in items:
                if abs(it["lat"] - s["lat"]) < 0.06 and \
                        abs(it["lng"] - s["lng"]) < 0.06:
                    pool[it["qid"]] = it
        for v in variants:
            for it in exact_index.get(norm_bn(v), []):
                pool[it["qid"]] = it
        if s["lat"] is None:
            # fuzzy-no-coord pool: items sharing a distinctive token
            toks = {t for v in variants for t in v.split()
                    if len(norm_bn(t)) >= 5}
            for it in items:
                if it["labelBn"] and any(
                        norm_bn(t) in norm_bn(it["labelBn"]) for t in toks):
                    pool[it["qid"]] = it
        for it in pool.values():
            sim = 0.0
            if it["labelBn"]:
                labels = [it["labelBn"], it["labelBn"].split(",")[0]]
                sim = max(bn_similarity(v, lab) for v in variants
                          for lab in labels)
            dist = None
            if s["lat"] is not None:
                dist = haversine_m(s["lat"], s["lng"], it["lat"], it["lng"])
                if dist > 5000 and sim < 1.0:
                    continue
            elif sim < 0.92:
                continue
            score, method = None, None
            if sim >= 0.999 and (dist is None or dist <= 5000):
                score, method = 100 - (dist or 0) / 2000, "bn-name-exact"
            elif dist is not None and sim >= 0.90 and dist <= 3000:
                score, method = 92 + sim * 5 - dist / 2000, "bn-name-fuzzy+proximity"
            elif dist is not None and sim >= 0.80 and dist <= 1000:
                score, method = 86 + sim * 5 - dist / 2000, "bn-name-fuzzy+close"
            elif dist is not None and sim >= 0.65 and dist <= 300:
                score, method = 80 + sim * 5 - dist / 2000, "bn-name-weak+very-close"
            elif dist is not None and sim >= 0.55 and dist <= 100:
                score, method = 76 + sim * 5 - dist / 2000, "bn-name-weak+adjacent"
            elif sim >= 0.92 and dist is None:
                admin_ok = any(s["district"].lower() in a.lower()
                               for a in it["admins"])
                if sim >= 0.999 or admin_ok:
                    score, method = 78 + sim * 5, \
                        "bn-name-fuzzy-no-dept-coord"
            if score is not None:
                candidates.append((score, i, it, method, round(sim, 3),
                                   round(dist) if dist is not None else None))
    candidates.sort(key=lambda c: -c[0])
    used_items, used_reg, matches = set(), set(), {}
    for score, i, it, method, sim, dist in candidates:
        if i in used_reg or it["qid"] in used_items:
            continue
        used_reg.add(i); used_items.add(it["qid"])
        conf = "high" if score >= 90 else ("medium" if score >= 80 else "low")
        matches[i] = {"item": it, "method": method, "confidence": conf,
                      "nameSimilarity": sim, "distanceM": dist,
                      "score": round(score, 2)}
    return matches
