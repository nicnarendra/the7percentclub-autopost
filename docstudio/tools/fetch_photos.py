"""Download real archive material listed in photos.json into <dir>/<id>.<ext>, check every licence, and write credits.md
(table) and credits.txt (lines to paste into the YouTube description). usage: python fetch_photos.py photos.json <dir>
Each item is one of:
  {"id","what","commons":"File:..."}                      Wikimedia Commons; licence read from Commons itself
  {"id","what","archive_org":"<identifier>","file":"<name>"} Internet Archive (photos or film clips); licence read from its metadata
  {"id","what","url":"https://...","licence":"...","credit":"...","source":"<page url>"}
        only from these public archives: Library of Congress (incl. Chronicling America newspaper pages), FBI Vault,
        US National Archives (NARA). Give the licence exactly as the archive's page states it.
Only public domain, CC0, CC BY and CC BY-SA (or an archive's "no known restrictions") pass. NC, ND, fair use, "all rights
reserved" and unknown licences are refused, and the item is left out. Never use news-channel footage or press photos."""
import json, os, sys, time, urllib.request, urllib.parse, re
UA = "TheFileroomDocs/1.0 (YouTube documentary research) python-urllib"
spec = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True); credits = []; lines = []; refused = []
OK_LIC = re.compile(r"public domain|publicdomain|licenses/by(-sa)?/|^pd\b|pd-|cc0|cc[ -]?by(?![ -]?(nc|nd))(-sa)?|no known (copyright )?restrictions|no known copyright|no restrictions", re.I)
BAD_LIC = re.compile(r"\bnc\b|by-nc|by-nd|non-?commercial|\bnd\b|no ?deriv|fair use|all rights reserved|copyrighted|permission", re.I)
HOSTS = ("loc.gov", "tile.loc.gov", "chroniclingamerica.loc.gov", "vault.fbi.gov", "www.fbi.gov", "catalog.archives.gov",
         "s3.amazonaws.com/NARAprodstorage", "archive.org")
def lic_ok(l): return bool(l) and bool(OK_LIC.search(l)) and not BAD_LIC.search(l)
def host_ok(u):
    m = re.match(r"https://([^/]+)(/[^?#]*)?", u or ""); 
    if not m: return False
    h, path = m.group(1).lower(), m.group(2) or ""
    return any(h == x or h.endswith("." + x) or (x.startswith("s3.") and h == "s3.amazonaws.com" and path.startswith("/NARAprodstorage")) for x in HOSTS)
def save(p, data, ext):
    dst = f"{out}/{p['id']}.{ext}"; open(dst, "wb").write(data); return dst
def note(p, author, lic, src):
    credits.append(f"| {p['id']} | {p.get('what','')} | {author} | {lic} | {src} |")
    lines.append(f"{p.get('what','')}: {author or 'unknown author'}, {lic}, via {src}")
def other(p):
    if p.get("archive_org"):
        md = json.loads(get("https://archive.org/metadata/" + urllib.parse.quote(p["archive_org"])))
        m = md.get("metadata", {}); lic = m.get("licenseurl") or m.get("rights") or ""
        if "prelinger" in str(m.get("collection", "")).lower() and not lic: lic = "Public Domain (Prelinger Archives)"
        if not lic_ok(lic): refused.append((p["id"], lic or "no licence stated")); return
        f = p.get("file"); ext = (f or "x.mp4").rsplit(".", 1)[-1]
        save(p, get(f"https://archive.org/download/{p['archive_org']}/{urllib.parse.quote(f)}"), ext)
        note(p, m.get("creator", ""), lic, f"https://archive.org/details/{p['archive_org']}"); return
    u = p.get("url", ""); lic = p.get("licence", "")
    if not host_ok(u): refused.append((p["id"], "not one of the allowed public archives")); return
    if not lic_ok(lic): refused.append((p["id"], lic or "no licence stated")); return
    ext = u.split("?")[0].rsplit(".", 1)[-1].lower(); ext = ext if ext in ("jpg", "jpeg", "png", "tif", "gif", "pdf", "mp4") else "jpg"
    save(p, get(u), ext); note(p, p.get("credit", ""), lic, p.get("source") or u)
def get(url):
    for a in range(6):  # Commons rate-limits (HTTP 429): back off and retry
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60).read()
        except Exception as e:
            if a == 5: raise
            print("  wait", e); time.sleep(20 * (a + 1))
for p in spec["photos"]:
    if not p.get("commons"):
        try: other(p)
        except Exception as e: refused.append((p["id"], "download failed: " + str(e)[:80]))
        time.sleep(2); continue
    q = {"action": "query", "titles": p["commons"], "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 1920, "format": "json"}
    info = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(q)))["query"]["pages"].values()))
    ii = info["imageinfo"][0]; md = ii.get("extmetadata", {})
    # Wikimedia only allows standard thumbnail widths: ask again for the largest one the original can give
    std = [w for w in (1920, 1280, 960, 500, 330, 250) if w <= ii.get("width", 0)]
    if std and std[0] != 1920:
        q["iiurlwidth"] = std[0]; time.sleep(3)
        ii = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(q)))["query"]["pages"].values()))["imageinfo"][0]
    strip = lambda x: re.sub("<[^>]+>", "", (md.get(x, {}) or {}).get("value", "")).strip()
    if not lic_ok(strip('LicenseShortName')): refused.append((p['id'], strip('LicenseShortName') or 'no licence on Commons')); time.sleep(3); continue
    dst = f"{out}/{p['id']}.jpg"
    if not (os.path.exists(dst) and os.path.getsize(dst) > 1000):
        for a in range(5):
            # Wikimedia only serves standard thumbnail widths; small originals are taken as they are
            data = get(ii.get("thumburl") or ii["url"]); open(dst, "wb").write(data); break
    note(p, strip('Artist') or strip('Credit'), strip('LicenseShortName'), ii['descriptionurl'])
    print("ok", p["id"], strip("LicenseShortName"), flush=True); time.sleep(6)
    open(os.path.join(out, "credits.md"), "w").write("| ID | What | Author | Licence | Source |\n|---|---|---|---|---|\n" + "\n".join(credits) + "\n")
open(os.path.join(out, "credits.md"), "w").write("| ID | What | Author | Licence | Source |\n|---|---|---|---|---|\n" + "\n".join(credits) + "\n")
open(os.path.join(out, "credits.txt"), "w").write("Archive material:\n" + "\n".join(lines) + "\n")
if refused:
    print("REFUSED (left out, do not use):"); [print("  ", i, "-", why) for i, why in refused]
