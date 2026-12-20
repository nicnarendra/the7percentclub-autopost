#!/usr/bin/env python3
"""Short mix (owner's note, 21 Dec 2026: "music not syncing with the visuals, random music without context").
One steady music bed per Short, picked for that video's story and different for every video, instead of a new track
every few lines. The bed is lined up so its beats fall on the picture's hits, levelled, ducked under the voice, and cut
for a moment before the big reveal. Sound effects play only where the picture has a hit (stamps, a new pattern landing),
read from cues.json that the scene writes while it renders. Loudness -14 LUFS.
usage: python remakes/mix_short.py <example dir> --score score.json [--lead 0.3] [--root main]
score.json: {"bed": "<track in audio/moods.json>", "mood": "<mood>", "why": "why this track fits",
             "sections": [{"line": 0, "story": "what happens"}, ...]}   (sections are story labels; the bed doesn't change)
Writes <dir>/final.mp4 and <dir>/sound.json for tools/sound_check.py."""
import argparse, json, os, re, subprocess, wave
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument("dir"); ap.add_argument("--score", required=True)
ap.add_argument("--lead", type=float, default=0.3); ap.add_argument("--root", default="main")
a = ap.parse_args(); D = a.dir.rstrip("/"); R = os.path.abspath(a.root)
A = f"{R}/studio/assets/audio/audio/"
N = {"pop": "rubberduck-water-40/bubble_01.ogg", "error": "kenney-interface/error_002.ogg", "click": "kenney-interface/click_002.ogg",
     "drop": "kenney-interface/drop_002.ogg", "coin": "kenney-rpg/handleCoins.ogg", "bell": "kenney-impact/impactBell_heavy_001.ogg",
     "page": "kenney-rpg/bookFlip1.ogg"}
LIB = json.load(open(f"{R}/audio/moods.json"))["tracks"]; SC = json.load(open(a.score)); bed_name = SC["bed"]
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{D}/picture.mp4"]).decode())
segs = json.load(open(f"{D}/segments.json")); seg = [s["start"] + a.lead for s in segs]
cues = json.load(open(f"{D}/cues.json")) if os.path.exists(f"{D}/cues.json") else []
SR = 48000; NS = int(dur * SR)
def load(p, sr=SR, ch=2):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", str(ch), "-ar", str(sr), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).copy()
p = f"{R}/{LIB[bed_name]['file']}"
if not os.path.exists(p): subprocess.run(["python3", f"{R}/tools/get_music.py", bed_name], check=True)
m = load(p)
# 1. find where to start the track: its beats on the picture's hits, and a steady stretch (no quiet intro, no big swell)
import librosa
y = load(p, 22050, 1)[:, 0]; tempo, bt = librosa.beat.beat_track(y=y, sr=22050, units="time"); bt = np.asarray(bt)
period = float(np.median(np.diff(bt))) if len(bt) > 2 else 0.6
rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=512)[0]; rt = np.arange(len(rms)) * 512 / 22050
rdb = 20 * np.log10(rms + 1e-6)
W = {"turn": 2.0, "hit": 1.0}; H = [(c["t"], W.get(c["why"], 1.0) * (0.3 if c["sfx"] == "click" else 1.0)) for c in cues] or [(s, 1.0) for s in seg]
L = len(y) / 22050; span = dur + 1.0; best = None
for o in np.arange(0, max(0.05, L - span), 0.02):
    if L < span: o = 0.0
    sel = (rt >= o) & (rt <= o + span); seg_db = rdb[sel]
    if len(seg_db) < 10: continue
    # 1-second loudness steadiness and a floor (no near-silent stretch)
    k = int(22050 / 512); sec = np.array([seg_db[i:i + k].mean() for i in range(0, len(seg_db) - k, k)]) if len(seg_db) > k else seg_db
    steady = float(np.std(sec)); floor = float(max(0, np.median(sec) - sec.min() - 6))
    beat = sum(w * min(1.0, np.min(np.abs(bt - (h + o))) / (period / 2)) for h, w in H) / sum(w for _, w in H)
    cost = beat + 0.12 * steady + 0.15 * floor
    if best is None or cost < best[0]: best = (cost, float(o), beat, steady)
    if L < span: break
_, off, beatcost, steady = best
print(f"bed '{bed_name}': tempo {float(np.atleast_1d(tempo)[0]):.0f} bpm, start at {off:.2f} s, beat fit {1 - beatcost:.2f}, loudness spread {steady:.1f} dB")
# 2. the bed: one track, looped only if needed, levelled, a short cut before each marked reveal
b = m[int(off * SR):]
if len(b) < NS: b = np.concatenate([b] + [m] * (NS // len(m) + 1))
b = b[:NS] / (np.sqrt(np.mean(b[:NS] ** 2)) + 1e-6)
env = np.ones(NS, np.float32); f = int(0.08 * SR)
for c in cues:
    if not c.get("cut"): continue
    s0, s1 = int((c["t"] - c["cut"]) * SR), int((c["t"] - 0.02) * SR)
    if s0 <= f or s1 >= NS: continue
    env[s0:s1] = 0; env[s0 - f:s0] = np.minimum(env[s0 - f:s0], np.linspace(1, 0, f)); env[s1:s1 + 2 * f] = np.linspace(0, 1, 2 * f)
env[:int(0.6 * SR)] *= np.linspace(0.3, 1, int(0.6 * SR)); env[-int(2 * SR):] *= np.linspace(1, 0, int(2 * SR))
b = b * env[:, None] * 0.12 * SC.get("gain", 1.0)
with wave.open(f"{D}/music_bed.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(b, -1, 1) * 32767).astype("<i2").tobytes())
# 3. mix: voice EQ + compressor on top, bed levelled (slow compressor) and ducked under the voice, hits on the picture
inp = ["-i", f"{D}/picture.mp4", "-i", f"{D}/voice.wav", "-i", f"{D}/music_bed.wav"]
fl = [f"[1:a]aresample=48000,highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=3,acompressor=threshold=-20dB:ratio=3:attack=5:release=150:makeup=4dB,adelay={int(a.lead*1000)}:all=1,apad=whole_dur={dur},asplit=3[vo][vk][vs]",
      f"[2:a]aresample=48000,acompressor=threshold=-30dB:ratio=2.5:attack=200:release=1200,volume=0.15[m0]",
      "[m0][vk]sidechaincompress=threshold=0.02:ratio=6:attack=30:release=500,asplit=2[mu][ms]"]
mx = ["[vo]", "[mu]"]; i = 3
for c in cues:
    if c["sfx"] not in N or c["t"] >= dur: continue
    inp += ["-i", A + N[c["sfx"]]]; fl.append(f"[{i}:a]aresample=48000,volume={c['gain']*0.45:.3f},adelay={int(max(c['t'],0)*1000)}:all=1[s{i}]"); mx.append(f"[s{i}]"); i += 1
fl.append(f"{''.join(mx)}amix=inputs={len(mx)}:normalize=0,atrim=0:{dur},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[aout]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-filter_complex", ";".join(fl), "-map", "0:v", "-map", "[aout]", "-map_metadata", "-1", "-map_chapters", "-1",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", f"{D}/final.mp4",
                "-map", "[vs]", "-ac", "1", f"{D}/stem_voice.wav", "-map", "[ms]", "-ac", "1", f"{D}/stem_music.wav"], check=True)
v, mu = load(f"{D}/stem_voice.wav")[:, 0], load(f"{D}/stem_music.wav")[:, 0]
mask = np.zeros(min(len(v), len(mu)), bool)
for x in segs: mask[int((x["start"] + a.lead) * SR):int((x["end"] + a.lead) * SR)] = True
db = lambda q: float(20 * np.log10(np.sqrt(np.mean(q ** 2)) + 1e-9))
# music steadiness check (skill rule: a Short's end must not sound different from its start): 5-s loudness of the bed, outside the cuts
bm = load(f"{D}/music_bed.wav")[:, 0]; ok = env > 0.9
win = [db(bm[s:s + 5 * SR][ok[s:s + 5 * SR]]) for s in range(int(SR), NS - 7 * SR, 5 * SR) if ok[s:s + 5 * SR].mean() > 0.8]
ln = subprocess.run(["ffmpeg", "-nostats", "-i", f"{D}/final.mp4", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", ln)[-1]); TP = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", ln)[-1])
secs = sorted(SC["sections"], key=lambda x: x["line"]); spans = []
for j, x in enumerate(secs):
    st = 0.0 if j == 0 else max(seg[x["line"]] - 0.35, 0); en = dur if j + 1 == len(secs) else max(seg[secs[j + 1]["line"]] - 0.35, 0)
    spans.append({"start": round(st, 2), "end": round(en, 2), "story": x["story"], "mood": SC["mood"], "music": bed_name})
json.dump({"kind": "short", "duration": round(dur, 2), "sections": spans,
           "cues": [{"t": c["t"], "sfx": c["sfx"], "why": "turn" if c["why"] == "turn" else "hit"} for c in cues],
           "turns": [c["t"] for c in cues if c["why"] == "turn"],
           "bed": {"track": bed_name, "start": round(off, 2), "beat_fit": round(1 - beatcost, 2), "why": SC.get("why", ""),
                   "loudness_5s_spread_db": round(max(win) - min(win), 1) if win else None,
                   "credit": f"\"{bed_name}\" Kevin MacLeod (incompetech.com), Licensed under Creative Commons: By Attribution 4.0 License, http://creativecommons.org/licenses/by/4.0/"},
           "speech": {"voice_db": round(db(v[:len(mask)][mask]), 1), "music_db": round(db(mu[:len(mask)][mask]), 1)},
           "loudness": {"I": I, "TP": TP}}, open(f"{D}/sound.json", "w"), indent=1)
for q in ("stem_voice.wav", "stem_music.wav"): os.remove(f"{D}/{q}")
print("wrote", f"{D}/final.mp4", round(dur, 2), "s; bed 5-s spread", round(max(win) - min(win), 1) if win else "-", "dB")
