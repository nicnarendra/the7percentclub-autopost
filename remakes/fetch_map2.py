# Real map tiles for a story Short: OpenStreetMap tiles around a point, saved as <name>.png with the pin position.
# Map data (c) OpenStreetMap contributors (ODbL); the scene prints the credit on screen.
# usage: python remakes/fetch_map2.py <example dir> <name> <lat> <lon> <zoom>
import io, json, math, sys, time, urllib.request
from PIL import Image
D, NAME, lat, lon, Z = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5])
fx = (lon + 180) / 360 * 2 ** Z
fy = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * 2 ** Z
x0, y0 = int(fx) - 2, int(fy) - 2
out = Image.new("RGB", (4 * 256, 4 * 256), "white")
for i in range(4):
    for j in range(4):
        u = f"https://tile.openstreetmap.org/{Z}/{x0 + i}/{y0 + j}.png"
        r = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "the7percentclub-studio/1.0 (one-off educational video map)"}), timeout=30)
        out.paste(Image.open(io.BytesIO(r.read())).convert("RGB"), (i * 256, j * 256)); time.sleep(0.3)
out.save(f"{D}/{NAME}.png")
json.dump({"pin": [round((fx - x0) * 256), round((fy - y0) * 256)], "size": 1024, "credit": "Map: (c) OpenStreetMap contributors"}, open(f"{D}/{NAME}.json", "w"))
print("map saved", NAME, fx - x0, fy - y0)
