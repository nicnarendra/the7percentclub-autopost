#!/usr/bin/env python3
"""Final audio mix: voice (EQ + compressor) on top, music ducked under it, light SFX, loudness -14 LUFS.
usage: python studio/mix.py <video-dir> --lead 0.3 [--music decisions|investigations] [--chapters 4,15,26] [--sfx sfx.json]
Reads <dir>/picture.mp4, voice.wav, segments.json. Writes <dir>/final.mp4.
--chapters: line indexes where a new scene starts (swish + pop). Default: every line (good for Shorts).
--sfx: optional JSON list of [name, seconds, gain] with name in: pop, error, click, drop, swish, swish2, coin, bell, page.
--score: score.json that scores the story scene by scene (required for anything that will be scheduled; owner's rule, 12 Dec 2026):
  {"sections": [{"line": 0, "story": "hook: the shock number", "mood": "suspense", "music": "Cipher"}, ...],
   "turns": [3, 7],            lines where the story turns or reveals (each gets a hit; music changes there when the mood does)
   "transitions": [3, 7]}      lines that start a new scene (swish); default: the turns only, never every line
  Tracks and their moods are in audio/moods.json. Writes <dir>/sound.json; run python tools/sound_check.py <dir>/sound.json.
  Without --score the old single bed is used, and sound_check will fail it."""
import argparse, json, subprocess, os
ap = argparse.ArgumentParser(); ap.add_argument("dir"); ap.add_argument("--lead", type=float, default=0.3)
ap.add_argument("--music", default="decisions"); ap.add_argument("--chapters", default=""); ap.add_argument("--sfx", default=""); ap.add_argument("--score", default="")
a = ap.parse_args(); D = a.dir.rstrip("/")
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets/audio/audio/")
N = {"pop": "rubberduck-water-40/bubble_01.ogg", "error": "kenney-interface/error_002.ogg", "click": "kenney-interface/click_002.ogg",
     "drop": "kenney-interface/drop_002.ogg", "swish": "artisticdude-swishes/swish-1.wav", "swish2": "artisticdude-swishes/swish-10.wav",
     "coin": "kenney-rpg/handleCoins.ogg", "bell": "kenney-impact/impactBell_heavy_001.ogg", "page": "kenney-rpg/bookFlip1.ogg"}
# *.wav is git-ignored, so the swish files are missing in a fresh clone: fall back to a committed page-flip sound.
N = {k: (v if os.path.exists(A + v) else "kenney-rpg/bookFlip1.ogg") for k, v in N.items()}
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{D}/picture.mp4"]).decode().strip())
segs = json.load(open(f"{D}/segments.json")); seg = [s["start"] + a.lead for s in segs]
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); LIB = json.load(open(f"{R}/audio/moods.json"))["tracks"]
SC = json.load(open(a.score)) if a.score else None
if SC:
    turns = [i for i in SC.get("turns", []) if i < len(seg)]; ch = [i for i in SC.get("transitions", turns) if 0 < i < len(seg)]
else:
    turns = []; ch = [int(x) for x in a.chapters.split(",") if x] or list(range(1, len(seg)))
sfx = [("swish", seg[i] - 0.15, .18) for i in ch if i < len(seg)] + [("pop", seg[i] + 0.3, .22) for i in ch if i < len(seg)]
sfx += [("drop", seg[i] - 0.05, .5) for i in turns]
if a.sfx: sfx += [tuple(x) for x in json.load(open(a.sfx))]
import numpy as np, wave
SR = 48000; NS = int(dur * SR)
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
def trackfile(name):
    p = f"{R}/{LIB[name]['file']}"
    if not os.path.exists(p): subprocess.run(["python3", f"{R}/tools/get_music.py", name], check=True)  # mp3s are kept out of git
    return p
if SC:  # score: one cue per story section, 1 s crossfades at the turns, each cue normalised to the same level
    secs = sorted(SC["sections"], key=lambda x: x["line"]); bed = np.zeros((NS, 2), np.float32); X = int(1.0 * SR); spans = []
    for j, x in enumerate(secs):
        st = 0.0 if j == 0 else max(seg[x["line"]] - 0.35, 0); en = dur if j + 1 == len(secs) else max(seg[secs[j + 1]["line"]] - 0.35, 0)
        spans.append({"start": round(st, 2), "end": round(en, 2), "story": x["story"], "mood": x["mood"], "music": x["music"]})
        if x["music"] == "none": continue
        m = load(trackfile(x["music"])); off = int(x.get("offset", 0) * SR); m = m[off:] if off < len(m) else m
        a0 = int(st * SR); L = min(int(en * SR) + X, NS) - a0; m = np.tile(m, (L // len(m) + 1, 1))[:L]
        m /= (np.sqrt(np.mean(m ** 2)) + 1e-6); r = np.ones(L, np.float32); fi = min(X, L); r[:fi] = np.linspace(0, 1, fi)
        if j + 1 < len(secs): r[-fi:] = np.minimum(r[-fi:], np.linspace(1, 0, fi))
        bed[a0:a0 + L] += m * r[:, None] * x.get("gain", 1.0)
    bed *= 0.12 / (np.sqrt(np.mean(bed[bed[:, 0] != 0] ** 2)) + 1e-6) if bed.any() else 1
    with wave.open(f"{D}/music_bed.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(bed, -1, 1) * 32767).astype("<i2").tobytes())
    music_in = ["-i", f"{D}/music_bed.wav"]; mvol = 0.15  # bed rms 0.12 -> about -35 dB before ducking, 12 dB+ under the voice
else:
    music_in = ["-stream_loop", "-1", "-i", A + f"music/bgm-{a.music}.mp3"]; mvol = 0.06 if dur < 70 else 0.05
inp = ["-i", f"{D}/picture.mp4", "-i", f"{D}/voice.wav", *music_in]
f = [f"[1:a]aresample=48000,highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=3,acompressor=threshold=-20dB:ratio=3:attack=5:release=150:makeup=4dB,adelay={int(a.lead*1000)}:all=1,apad=whole_dur={dur},asplit=3[vo][vk][vs]",
     f"[2:a]aresample=48000,atrim=0:{dur},volume={mvol},afade=t=in:d=0.8,afade=t=out:st={max(dur-2,0)}:d=2[m0]",
     "[m0][vk]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400,asplit=2[mu][ms]"]
mx = ["[vo]", "[mu]"]; i = 3
for name, t, g in sfx:
    inp += ["-i", A + N[name]]; f.append(f"[{i}:a]aresample=48000,volume={g*0.45:.3f},adelay={int(max(t,0)*1000)}:all=1[s{i}]"); mx.append(f"[s{i}]"); i += 1
f.append(f"{''.join(mx)}amix=inputs={len(mx)}:normalize=0,atrim=0:{dur},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[aout]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-filter_complex", ";".join(f), "-map", "0:v", "-map", "[aout]", "-map_metadata", "-1", "-map_chapters", "-1",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", f"{D}/final.mp4",
                "-map", "[vs]", "-ac", "1", f"{D}/stem_voice.wav", "-map", "[ms]", "-ac", "1", f"{D}/stem_music.wav"], check=True)
# measure for tools/sound_check.py: levels while the voice speaks, and final loudness
def mono(p): return load(p)[:, 0]
v, mu = mono(f"{D}/stem_voice.wav"), mono(f"{D}/stem_music.wav")
mask = np.zeros(min(len(v), len(mu)), bool)
for x in segs: mask[int((x["start"] + a.lead) * SR):int((x["end"] + a.lead) * SR)] = True
db = lambda y: float(20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9))
ln = subprocess.run(["ffmpeg", "-nostats", "-i", f"{D}/final.mp4", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
import re as _re
I = float(_re.findall(r"I:\s+(-?[\d.]+) LUFS", ln)[-1]); TP = float(_re.findall(r"Peak:\s+(-?[\d.]+) dBFS", ln)[-1])
cues = [{"t": round(t, 2), "sfx": n, "why": {"swish": "transition", "pop": "transition", "drop": "turn"}.get(n, "hit")} for n, t, g in sfx]
json.dump({"kind": "short" if dur < 70 else "episode", "duration": round(dur, 2),
           "sections": spans if SC else [{"start": 0, "end": round(dur, 2), "story": "whole video", "mood": "calm", "music": "bgm-" + a.music}],
           "cues": cues, "turns": [round(seg[i], 2) for i in turns],
           "speech": {"voice_db": round(db(v[:len(mask)][mask]), 1), "music_db": round(db(mu[:len(mask)][mask]), 1)},
           "loudness": {"I": I, "TP": TP}}, open(f"{D}/sound.json", "w"), indent=1)
for p in ("stem_voice.wav", "stem_music.wav"): os.remove(f"{D}/{p}")
print("wrote", f"{D}/final.mp4", round(dur, 2), "s")
