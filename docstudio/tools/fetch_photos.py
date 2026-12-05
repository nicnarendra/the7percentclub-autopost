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
    q = {"action": "query", "titles": p["commons"], "prop": "imageinfo", "iiprop": "url|extmetadata", "iiurlwidth": 1920, "format": "json"}
    info = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(q)))["query"]["pages"].values()))
    ii = info["imageinfo"][0]; md = ii.get("extmetadata", {})
    strip = lambda x: re.sub("<[^>]+>", "", (md.get(x, {}) or {}).get("value", "")).strip()
    dst = f"{out}/{p['id']}.jpg"
    if not os.path.exists(dst):
        for a in range(5):
            open(dst, "wb").write(get(ii.get("thumburl") or ii["url"])); break
    credits.append(f"| {p['id']} | {p.get('what','')} | {strip('Artist') or strip('Credit')} | {strip('LicenseShortName')} | {ii['descriptionurl']} |")
    print("ok", p["id"], strip("LicenseShortName")); time.sleep(2)
open(os.path.join(out, "credits.md"), "w").write("| ID | What | Author | Licence | Source |\n|---|---|---|---|---|\n" + "\n".join(credits) + "\n")
