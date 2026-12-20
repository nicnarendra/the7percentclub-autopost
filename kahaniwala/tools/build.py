# Kahani Wala editor: narration + per-line animated clips + score + sfx -> final mp4. usage: build.py spec.json
import sys, json, os, re, subprocess, math
import numpy as np, soundfile as sf
SP = json.load(open(sys.argv[1])); TMP = SP.get("tmp", "/tmp/kwb_" + os.path.basename(SP["out"]).split(".")[0]); os.makedirs(TMP, exist_ok=True)
FPS = 24; V = SP["aspect"] == "v"; OW, OH = (1080, 1920) if V else (1920, 1080)
def run(c):
    r = subprocess.run(c, shell=True, capture_output=True, text=True)
    if r.returncode: print(c, r.stderr[-1500:]); sys.exit(1)
    return r.stdout
def dur(f): return float(run(f"ffprobe -v error -show_entries format=duration -of csv=p=0 '{f}'"))
def norm(s): return re.sub(r"[^\u0900-\u097Fa-zA-Z]", "", s)
def starts(words, lines):
    """time where each line starts, from whisper words (proportional char alignment)."""
    tot = sum(len(norm(l)) for l in lines); wl = [len(norm(w["w"])) for w in words]; wt = sum(wl) or 1
    cum = np.cumsum([0] + wl) / wt; res = [max(0.0, words[0]["s"] - 0.15)]; acc = 0
    for l in lines[:-1]:
        acc += len(norm(l)) / tot; k = int(np.argmin(np.abs(cum[1:] - acc)))  # line ends after word k
        e = words[k]["e"]; nx = words[k + 1]["s"] if k + 1 < len(words) else e
        res.append(e + 0.5 * (nx - e))
    return res
# ---- narration timeline
SR = 48000; GAP = SP.get("part_gap", 0.9); LEAD = SP.get("lead", 0.35); TAIL = SP.get("tail", 2.2)
W = json.load(open(SP["whisper"])); narr = [np.zeros(int(LEAD * SR))]; T = LEAD; LS = []
for p in SP["narr"]:
    a, sr = sf.read(p["wav"]); a = a.mean(1) if a.ndim > 1 else a
    if sr != SR:
        from scipy.signal import resample_poly; a = resample_poly(a, SR, sr)
    ws = W[os.path.basename(p["wav"])]["words"]
    if p.get("cut"): a = a[int(p["cut"][0] * SR): int(p["cut"][1] * SR)]; ws = [dict(w, s=w["s"] - p["cut"][0], e=w["e"] - p["cut"][0]) for w in ws if p["cut"][0] <= w["s"] < p["cut"][1]]
    st = starts(ws, p["lines"]); LS += [T + s for s in st]
    narr.append(a); T += len(a) / SR; narr.append(np.zeros(int(GAP * SR))); T += GAP
narr = np.concatenate(narr[:-1]); T -= GAP; END = T + TAIL; LS[0] = 0.0
nz = np.zeros(int(END * SR) + SR); nz[:len(narr)] = narr; nz /= np.abs(nz).max() / 0.9
sf.write(f"{TMP}/narr.wav", nz[:int(END * SR)].astype(np.float32), SR)
bounds = LS + [END]; print("lines", len(LS), "total", round(END, 2), "s"); json.dump(bounds, open(f"{TMP}/bounds.json", "w"))
# ---- video, one segment per line
segs = []
for i, clips in enumerate(SP["clips"]):
    S = bounds[i + 1] - bounds[i]; ds = [dur(c) for c in clips]; D = sum(ds); n = int(round(S * FPS)); seg = f"{TMP}/seg{i:03d}.mp4"
    f = 1.0; parts = []
    if D >= S: cut = [d * S / D for d in ds]  # trim each clip in proportion
    else:
        f = min(SP.get("max_slow", 1.35), S / D); cut = [d * f for d in ds]
    ins = "".join(f" -i '{c}'" for c in clips); fl = []
    for k, (c, d) in enumerate(zip(clips, ds)):
        take = cut[k] / f
        fl.append(f"[{k}:v]trim=0:{take:.3f},setpts=(PTS-STARTPTS)*{f:.4f},fps={FPS},scale={OW}:{OH}:force_original_aspect_ratio=increase:flags=lanczos,crop={OW}:{OH},setsar=1[v{k}]")
    cc = "".join(f"[v{k}]" for k in range(len(clips)))
    have = sum(cut)
    if have < S - 0.02:  # still short: ping-pong the last clip
        k = len(clips) - 1; fl.append(f"[{k}:v]reverse,fps={FPS},scale={OW}:{OH}:force_original_aspect_ratio=increase:flags=lanczos,crop={OW}:{OH},setsar=1,trim=0:{S-have+0.1:.3f},setpts=PTS-STARTPTS[rv]")
        ins += ""; cc += "[rv]"; fl[-1] = fl[-1].replace(f"[{k}:v]reverse", f"[{len(clips)}:v]reverse"); ins += f" -i '{clips[-1]}'"
    nn = cc.count("[")
    fl.append(f"{cc}concat=n={nn}:v=1:a=0,trim=end_frame={n},setpts=PTS-STARTPTS,format=yuv420p[o]")
    run(f"ffmpeg -y -v error{ins} -filter_complex \"{';'.join(fl)}\" -map [o] -r {FPS} -frames:v {n} -c:v libx264 -preset veryfast -crf 18 -an '{seg}'")
    segs.append(seg)
open(f"{TMP}/segs.txt", "w").write("".join(f"file '{s}'\n" for s in segs))
run(f"ffmpeg -y -v error -f concat -safe 0 -i {TMP}/segs.txt -c copy {TMP}/video.mp4")
# ---- music + sfx
sec = []; mus = SP["music"]
for j, (li, mood) in enumerate(mus):
    t0 = bounds[li] if li < len(bounds) else END; t1 = bounds[mus[j + 1][0]] if j + 1 < len(mus) else END + 1
    if mood == "reveal": t0 = max(0, t1 - 60 / 112 * 4)  # one bar riser right before the next section
    sec.append([round(t0, 3), round(t1, 3), mood])
sec = [s for s in sec if s[1] > s[0]]; json.dump(sec, open(f"{TMP}/sec.json", "w"))
here = os.path.dirname(os.path.abspath(__file__))
run(f"python3 {here}/score.py {TMP}/sec.json {END:.3f} {TMP}/music.wav")
ev = [[n, bounds[li] + off, g] for n, li, off, g in SP.get("sfx", [])]; json.dump(ev, open(f"{TMP}/ev.json", "w"))
run(f"python3 {here}/sfx.py {TMP}/ev.json {END:.3f} {TMP}/sfx.wav")
MG = SP.get("music_db", -17); XG = SP.get("sfx_db", -9)
run(f"ffmpeg -y -v error -i {TMP}/narr.wav -i {TMP}/music.wav -i {TMP}/sfx.wav -filter_complex "
    f"\"[0:a]aformat=channel_layouts=stereo,asplit[v1][v2];[1:a]volume={MG}dB[m];[m][v1]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=400[md];"
    f"[2:a]volume={XG}dB[x];[v2][md][x]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=9[a]\" -map [a] -ar 48000 {TMP}/mix.wav")
run(f"ffmpeg -y -v error -i {TMP}/video.mp4 -i {TMP}/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart '{SP['out']}'")
print("OUT", SP["out"], round(dur(SP["out"]), 2))
