# Real OpenStreetMap maps for the Great Train Robbery episode (same method as lab/fetch_lab.py). Writes fast/assets/maps/gt_*.png/.json
# Coordinates from OSM Nominatim (2 Jan 2027): Bridego Bridge 51.87905,-0.66944; Sears Crossing track 51.88992,-0.67335;
# Leatherslade Farm 51.80627,-1.05248; Cheddington station 51.8576,-0.6622; Leighton Buzzard station 51.9163,-0.6770; Aylesbury 51.8161,-0.8130.
import json, math, io, time, urllib.request, os
from PIL import Image
UA = "TheFileroomDocs/1.0 (YouTube documentary research; contact via github.com/nicnarendra) python-urllib"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "fast", "assets", "maps")
def get(u): return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA}), timeout=25).read()
def px(lat, lon, z): n = 256 * 2 ** z; return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
MAPS = [
 {"id": "gt_uk", "lat": 53.3, "lon": -2.4, "zoom": 7, "pins": {"glasgow": [55.8597, -4.2577], "euston": [51.5282, -0.1337], "ledburn": [51.879, -0.669],
   "crewe": [53.0897, -2.4331], "rugby": [52.3789, -1.2502], "birmingham": [52.4969, -1.938], "torquay": [50.4619, -3.5253], "wandsworth": [51.4499, -0.1777]}},
 {"id": "gt_bucks", "lat": 51.85, "lon": -0.86, "zoom": 11, "pins": {"bridge": [51.87905, -0.66944], "sears": [51.88992, -0.67335], "farm": [51.80627, -1.05248],
   "aylesbury": [51.8161, -0.813], "cheddington": [51.8576, -0.6622], "leighton": [51.9163, -0.677], "oakley": [51.7977, -1.0729], "brill": [51.8268, -1.0458]}},
 {"id": "gt_line", "lat": 51.8855, "lon": -0.672, "zoom": 15, "pins": {"bridge": [51.87905, -0.66944], "sears": [51.88992, -0.67335]}},
 {"id": "gt_farm", "lat": 51.8062667, "lon": -1.0524821, "zoom": 15, "pins": {"farm": [51.80627, -1.05248]}},
 {"id": "gt_world", "lat": 10.0, "lon": 45.0, "zoom": 3, "pins": {"london": [51.5074, -0.1278], "paris": [48.8566, 2.3522], "melbourne": [-37.8136, 144.9631], "rio": [-22.9068, -43.1729]}},
]
for m in MAPS:
    z = m["zoom"]; cx, cy = px(m["lat"], m["lon"], z); Wd, Hd = 1920, 1080; x0, y0 = cx - Wd / 2, cy - Hd / 2; im = Image.new("RGB", (Wd, Hd)); N = 2 ** z
    for tx in range(int(x0 // 256), int((x0 + Wd) // 256) + 1):
        for ty in range(int(y0 // 256), int((y0 + Hd) // 256) + 1):
            if ty < 0 or ty >= N: continue
            t = Image.open(io.BytesIO(get(f"https://tile.openstreetmap.org/{z}/{tx % N}/{ty}.png"))).convert("RGB"); im.paste(t, (int(tx * 256 - x0), int(ty * 256 - y0))); time.sleep(0.25)
    im.save(f"{OUT}/{m['id']}.png")
    pins = {k: [round(a - x0, 1), round(b - y0, 1)] for k, (lat, lon) in m["pins"].items() for a, b in [px(lat, lon, z)]}
    json.dump({"id": m["id"], "zoom": z, "center": [m["lat"], m["lon"]], "pins_px": pins, "credit": "Map: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright"},
              open(f"{OUT}/{m['id']}.json", "w"), indent=1); print("map", m["id"], pins)
