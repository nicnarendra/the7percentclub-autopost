"""Download Wikimedia Commons images listed in photos.json ({"photos":[{"id","commons":"File:...","what"}]}) into <dir>/<id>.jpg
and write credits.md with author + licence for each (needed in the description). usage: python fetch_photos.py photos.json <dir>"""
import json, os, sys, time, urllib.request, urllib.parse, re
UA = "TheFileroomDocs/1.0 (YouTube documentary research) python-urllib"
spec = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True); credits = []
def get(url):
    for a in range(6):  # Commons rate-limits (HTTP 429): back off and retry
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60).read()
        except Exception as e:
            if a == 5: raise
            print("  wait", e); time.sleep(20 * (a + 1))
for p in spec["photos"]:
    q = {"action": "query", "titles": p["commons"], "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 1920, "format": "json"}
    info = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(q)))["query"]["pages"].values()))
    ii = info["imageinfo"][0]; md = ii.get("extmetadata", {})
    # Wikimedia only allows standard thumbnail widths: ask again for the largest one the original can give
    std = [w for w in (1920, 1280, 960, 500, 330, 250) if w <= ii.get("width", 0)]
    if std and std[0] != 1920:
        q["iiurlwidth"] = std[0]; time.sleep(3)
        ii = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(q)))["query"]["pages"].values()))["imageinfo"][0]
    strip = lambda x: re.sub("<[^>]+>", "", (md.get(x, {}) or {}).get("value", "")).strip()
    dst = f"{out}/{p['id']}.jpg"
    if not (os.path.exists(dst) and os.path.getsize(dst) > 1000):
        for a in range(5):
            # Wikimedia only serves standard thumbnail widths; small originals are taken as they are
            data = get(ii.get("thumburl") or ii["url"]); open(dst, "wb").write(data); break
    credits.append(f"| {p['id']} | {p.get('what','')} | {strip('Artist') or strip('Credit')} | {strip('LicenseShortName')} | {ii['descriptionurl']} |")
    print("ok", p["id"], strip("LicenseShortName"), flush=True); time.sleep(6)
    open(os.path.join(out, "credits.md"), "w").write("| ID | What | Author | Licence | Source |\n|---|---|---|---|---|\n" + "\n".join(credits) + "\n")
open(os.path.join(out, "credits.md"), "w").write("| ID | What | Author | Licence | Source |\n|---|---|---|---|---|\n" + "\n".join(credits) + "\n")
