"""Costco episode fetcher, copied from the look-lab fetcher (runs on GitHub, where the archive sites are reachable). Reads lab/costco/want.json and writes lab/out/:
 - commons/<query-slug>.json + contact sheets of Commons search results with licence and author (licence-checked)
 - maps/<id>.png real map images stitched from OpenStreetMap tiles (ODbL, credit "OpenStreetMap contributors") + <id>.json
 - music/<track>.mp3 Kevin MacLeod tracks (incompetech.com, CC BY 4.0) + music/features.json (tempo, energy, brightness, mode)"""
import json, os, re, sys, time, math, io, urllib.request, urllib.parse
sys.path.insert(0, "docstudio/tools")
UA = "TheBoringRichClubDocs/1.0 (YouTube documentary research) python-urllib"
W = json.load(open("lab/costco/want.json")); OUT = "lab/costco/out"; PART = sys.argv[1] if len(sys.argv) > 1 else "all"
for k in ("commons", "maps", "music"):
    if PART not in ("all", k): W.pop(k, None)
def get(u, tries=3):
    for a in range(tries):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA}), timeout=25).read()
        except Exception as e:
            print("  retry", u[:90], e, flush=True)
            if a == tries - 1: raise
            time.sleep(4 * (a + 1))
OK = re.compile(r"public domain|^pd|cc0|cc[ -]?by(-sa)?[ -]?\d|cc by|no known", re.I); BAD = re.compile(r"nc|nd|fair use|copyright", re.I)
from PIL import Image, ImageDraw, ImageFont
def sheet(items, path):
    cols = 5; tw, th = 300, 260; rows = math.ceil(len(items) / cols) or 1
    im = Image.new("RGB", (cols * tw, rows * th), "white"); d = ImageDraw.Draw(im)
    for i, it in enumerate(items):
        x, y = (i % cols) * tw, (i // cols) * th
        try:
            t = Image.open(io.BytesIO(get(it["thumb"]))).convert("RGB"); t.thumbnail((tw - 10, 200)); im.paste(t, (x + 5, y + 5))
        except Exception: d.text((x + 10, y + 90), "no thumb", fill="red")
        d.text((x + 5, y + 208), f"#{i} {it['title'][5:42]}", fill="black"); d.text((x + 5, y + 222), f"{it['licence'][:30]} {it['w']}x{it['h']}", fill="blue")
        d.text((x + 5, y + 236), (it.get("date") or "")[:40], fill="gray")
    im.save(path, quality=80)
# ---- Commons searches
if W.get("commons"):
    os.makedirs(f"{OUT}/commons", exist_ok=True)
    for q in W["commons"]:
        slug = re.sub(r"\W+", "-", q.lower()).strip("-")[:50]
        p = {"action": "query", "generator": "search", "gsrnamespace": 6, "gsrsearch": q, "gsrlimit": 15, "prop": "imageinfo",
             "iiprop": "url|size|extmetadata", "iiurlwidth": 400, "format": "json"}
        try: pages = json.loads(get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p))).get("query", {}).get("pages", {})
        except Exception as e: print("search failed", q, e); continue
        res = []; rej = []
        for pg in sorted(pages.values(), key=lambda x: x.get("index", 0)):
            ii = (pg.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata", {})
            lic = md.get("LicenseShortName", {}).get("value", ""); art = re.sub("<[^>]+>", "", md.get("Artist", {}).get("value", ""))[:80]
            if not ii.get("thumburl") or not OK.search(lic) or BAD.search(lic.replace("CC BY", "")): rej.append(lic or "none"); continue
            res.append({"title": pg["title"], "licence": lic, "artist": art, "w": ii.get("width"), "h": ii.get("height"), "thumb": ii["thumburl"],
                        "date": re.sub("<[^>]+>", "", md.get("DateTimeOriginal", {}).get("value", ""))[:30],
                        "desc": re.sub("<[^>]+>", "", md.get("ImageDescription", {}).get("value", ""))[:200]})
        json.dump(res, open(f"{OUT}/commons/{slug}.json", "w"), indent=1); sheet(res, f"{OUT}/commons/{slug}.jpg"); print(q, len(pages), "found", len(res), "kept; refused licences:", sorted(set(rej))); time.sleep(6)
# ---- OSM maps
def deg2px(lat, lon, z):
    n = 256 * 2 ** z; x = (lon + 180) / 360 * n; y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n; return x, y
if W.get("maps"):
    os.makedirs(f"{OUT}/maps", exist_ok=True)
    for m in W["maps"]:
        z = m["zoom"]; cx, cy = deg2px(m["lat"], m["lon"], z); Wd, Hd = m.get("w", 1920), m.get("h", 1080)
        x0, y0 = cx - Wd / 2, cy - Hd / 2; im = Image.new("RGB", (Wd, Hd))
        for tx in range(int(x0 // 256), int((x0 + Wd) // 256) + 1):
            for ty in range(int(y0 // 256), int((y0 + Hd) // 256) + 1):
                t = Image.open(io.BytesIO(get(f"https://tile.openstreetmap.org/{z}/{tx}/{ty}.png"))).convert("RGB"); im.paste(t, (int(tx * 256 - x0), int(ty * 256 - y0))); time.sleep(0.3)
        im.save(f"{OUT}/maps/{m['id']}.png")
        pins = {k: [round(a - x0, 1), round(b - y0, 1)] for k, (lat, lon) in m.get("pins", {}).items() for a, b in [deg2px(lat, lon, z)]}
        json.dump({"id": m["id"], "zoom": z, "center": [m["lat"], m["lon"]], "pins_px": pins, "credit": "Map: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright"},
                  open(f"{OUT}/maps/{m['id']}.json", "w"), indent=1); print("map", m["id"])
# ---- music
if W.get("music"):
    os.makedirs(f"{OUT}/music", exist_ok=True); feats = {}
    import numpy as np, librosa
    for name in W["music"]:
        f = f"{OUT}/music/{name}.mp3"
        if not os.path.exists(f):
            try: data = get("https://incompetech.com/music/royalty-free/mp3-royaltyfree/" + urllib.parse.quote(name) + ".mp3", tries=1)
            except Exception as e: print("music failed", name, e); continue
            open(f, "wb").write(data); print("got", name, len(data), flush=True)
    for f in sorted(os.listdir(f"{OUT}/music")) + [f"../../../docstudio/music/{x}" for x in sorted(os.listdir("docstudio/music"))]:
        if not f.endswith(".mp3"): continue
        p = os.path.normpath(f"{OUT}/music/{f}")
        if not os.path.isfile(p) or os.path.getsize(p) < 20000: continue
        try: y, sr = librosa.load(p, sr=22050, mono=True, duration=90)
        except Exception as e: print("can't read", p, e); continue
        tempo = float(np.atleast_1d(librosa.beat.beat_track(y=y, sr=sr)[0])[0]); rms = librosa.feature.rms(y=y)[0]
        chroma = librosa.feature.chroma_cqt(y=y, sr=sr).mean(1)
        maj = np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]); mn = np.array([6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17])
        sc = lambda prof: max(np.corrcoef(np.roll(prof, k), chroma)[0, 1] for k in range(12))
        feats[os.path.basename(p)[:-4]] = {"tempo": round(tempo), "energy": round(float(20*np.log10(rms.mean()+1e-9)), 1),
            "dyn": round(float(np.percentile(rms, 90) / (np.percentile(rms, 10) + 1e-6)), 1),
            "bright": round(float(librosa.feature.spectral_centroid(y=y, sr=sr).mean())), "mode": "major" if sc(maj) > sc(mn) else "minor",
            "sec": round(librosa.get_duration(path=p))}
    json.dump(feats, open(f"{OUT}/music/features.json", "w"), indent=1); print(json.dumps(feats, indent=1))
