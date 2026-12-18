# Lab: fetch incompetech's catalogue (pieces.json) and measure the tracks named in want.txt (one per line).
import json, os, subprocess, urllib.request, urllib.parse
import numpy as np, librosa
D = "voice-lab/music"; UA = {"User-Agent": "TheFileroomDocs/1.0 python-urllib"}
def get(u): return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()
log = []
try:
    cat = json.loads(get("https://incompetech.com/music/royalty-free/pieces.json"))
    keep = [p for p in cat if any(g in json.dumps(p).lower() for g in ("electronic", "hip hop", "hip-hop", "urban", "techno", "dubstep", "synth"))]
    json.dump(keep, open(f"{D}/catalogue.json", "w"), indent=0); log.append(f"catalogue {len(cat)} pieces, {len(keep)} electronic/urban")
except Exception as e: log.append(f"catalogue failed: {e}")
KS_MAJ = np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]); KS_MIN = np.array([6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17])
out = {}
want = [l.strip() for l in open(f"{D}/want.txt") if l.strip()] if os.path.exists(f"{D}/want.txt") else []
for n in want:
    try:
        d = get("https://incompetech.com/music/royalty-free/mp3-royaltyfree/" + urllib.parse.quote(n) + ".mp3")
        open("/tmp/t.mp3", "wb").write(d)
        y, sr = librosa.load("/tmp/t.mp3", sr=22050, mono=True)
        sec = len(y) / sr; a = y[: sr * 60]
        tempo = float(np.atleast_1d(librosa.beat.beat_track(y=a, sr=sr)[0])[0])
        rms = librosa.feature.rms(y=a)[0]; db = 20 * np.log10(rms + 1e-9)
        energy = float(np.mean(db)); dyn = float(np.std(db[: len(db) // 2 * 2].reshape(-1, 2).mean(1)) ** 2)
        bright = float(np.mean(librosa.feature.spectral_centroid(y=a, sr=sr)))
        ch = librosa.feature.chroma_cqt(y=a, sr=sr).mean(1)
        sc = [(np.corrcoef(np.roll(KS_MAJ, k), ch)[0, 1], "major") for k in range(12)] + [(np.corrcoef(np.roll(KS_MIN, k), ch)[0, 1], "minor") for k in range(12)]
        # steadiness over the first 60 s: spread of 5 s loudness blocks
        blk = [float(np.mean(db[i:i + 215])) for i in range(0, len(db) - 215, 215)]
        # where the beat is in full swing: first second whose 4 s loudness is within 2 dB of the loud level, snapped to a beat
        db2 = 20 * np.log10(librosa.feature.rms(y=y[: sr * 120], hop_length=512)[0] + 1e-9); fps = sr / 512; w4 = int(4 * fps)
        roll = np.convolve(db2, np.ones(w4) / w4, mode="valid"); hi = np.percentile(roll, 90)
        i0 = int(np.argmax(roll >= hi - 2)); _, bt = librosa.beat.beat_track(y=y[: sr * 120], sr=sr); bts = librosa.frames_to_time(bt, sr=sr)
        t0 = i0 / fps; beat_in = float(bts[np.argmin(np.abs(bts - t0))]) if len(bts) else t0
        out[n] = {"beat_in": round(beat_in, 2), "features": {"tempo": round(tempo), "energy": round(energy, 1), "dyn": round(dyn, 1), "bright": round(bright), "mode": max(sc)[1]},
                  "sec": round(sec), "steady_db": round(float(np.std(blk)), 1) if blk else None}
        log.append(f"ok {n}")
    except Exception as e: log.append(f"FAILED {n}: {e}")
json.dump(out, open(f"{D}/measured.json", "w"), indent=1); open(f"{D}/log.txt", "w").write("\n".join(log) + "\n"); print("\n".join(log))
