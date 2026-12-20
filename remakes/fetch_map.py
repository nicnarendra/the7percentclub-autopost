# Real map for the flash-crash remake: OpenStreetMap tiles around London, pin on Hounslow (west London).
# Map data (c) OpenStreetMap contributors (ODbL); the scene prints the credit on screen.
# usage: python remakes/fetch_map.py <example dir>
import io, json, math, sys, time, urllib.request
from PIL import Image
D = sys.argv[1]; Z = 10; lat, lon = 51.4686, -0.3613
fx = (lon + 180) / 360 * 2 ** Z
fy = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * 2 ** Z
x0, y0 = int(fx) - 2, int(fy) - 2
out = Image.new("RGB", (4 * 256, 4 * 256), "white")
for i in range(4):
    for j in range(4):
        u = f"https://tile.openstreetmap.org/{Z}/{x0 + i}/{y0 + j}.png"
        r = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "the7percentclub-studio/1.0 (one-off educational video map)"}), timeout=30)
        out.paste(Image.open(io.BytesIO(r.read())).convert("RGB"), (i * 256, j * 256)); time.sleep(0.3)
out.save(f"{D}/map.png")
json.dump({"pin": [round((fx - x0) * 256), round((fy - y0) * 256)], "size": 1024, "credit": "Map: (c) OpenStreetMap contributors"}, open(f"{D}/map.json", "w"))
print("map saved", fx - x0, fy - y0)
