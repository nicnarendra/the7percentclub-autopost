# Fetches two real OpenStreetMap maps for the Leeson/Barings Short (Singapore, Kobe/Japan) into research/out/maps.
import os, subprocess, sys
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "pillow"], check=True)
os.makedirs("research/out/maps", exist_ok=True)
for a in [["sg", "1.2840", "103.8510", "11"], ["kobe", "34.69", "135.195", "6"]]:
    subprocess.run([sys.executable, "remakes/fetch_map2.py", "research/out/maps", *a], check=True)
