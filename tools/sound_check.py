"""Sound check for every video on every channel. Run it on the cue sheet (sound.json) that the mixer writes, before a video
is queued or scheduled. A failure means fix the mix, don't schedule. Owner's rule (12 Dec 2026): background sound must
match the script and the storyline, scene by scene; never one generic bed under a whole video.
usage: python tools/sound_check.py <sound.json>
sound.json (written by studio/mix.py --score and docstudio/tools/mix_episode.py):
 {"kind": "short"|"episode", "duration": s,
  "sections": [{"start": s, "end": s, "story": "what happens here", "mood": "<mood>", "music": "<track or 'none'>"}],
  "cues": [{"t": s, "sfx": "name", "why": "reveal|turn|hit|transition|ambience"}],
  "turns": [s, ...]                     story turns/reveals from the script (each needs a sound cue within 0.6 s),
  "speech": {"voice_db": x, "music_db": x}  average levels while the voice speaks (music must sit 12 dB+ under the voice),
  "loudness": {"I": lufs, "TP": dbtp}}
Track moods and measured features live in audio/moods.json."""
import json, sys, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOODS = {"tense", "suspense", "eerie", "dark", "sad", "reflective", "hopeful", "uplifting", "triumphant", "playful", "curious",
         "calm", "action", "urgent", "warm", "silence"}
LIB = json.load(open(f"{R}/audio/moods.json"))["tracks"]
# what the measured music must look like for each story mood (from audio/moods.json features)
FIT = {"uplifting": lambda f: f["mode"] == "major", "hopeful": lambda f: f["mode"] == "major", "triumphant": lambda f: f["mode"] == "major" and f["energy"] > -24,
       "playful": lambda f: f["mode"] == "major" and f["tempo"] >= 90, "warm": lambda f: f["mode"] == "major",
       "sad": lambda f: f["energy"] < -18, "reflective": lambda f: f["energy"] < -18, "calm": lambda f: f["energy"] < -18,
       "action": lambda f: f["tempo"] >= 95 and f["energy"] > -28, "urgent": lambda f: f["tempo"] >= 95,
       "eerie": lambda f: f["bright"] < 2600, "dark": lambda f: f["bright"] < 2600}
s = json.load(open(sys.argv[1])); fails, warn = [], []
D = s["duration"]; secs = sorted(s["sections"], key=lambda x: x["start"])
# 1. coverage and declared moods
if any(x.get("story") == "whole video" for x in secs):
    fails.append("one generic music bed under the whole video; score it to the story (studio/mix.py --score score.json)")
t = 0.0
for x in secs:
    if x["start"] > t + 0.75: fails.append(f"no story section covers {t:.1f}-{x['start']:.1f} s")
    t = max(t, x["end"])
    if x.get("mood") not in MOODS: fails.append(f"section at {x['start']:.1f} s has mood '{x.get('mood')}', not one of {sorted(MOODS)}")
    if not x.get("story"): fails.append(f"section at {x['start']:.1f} s doesn't say what happens in the story")
if t < D - 1.5: fails.append(f"nothing covers the end of the video ({t:.1f}-{D:.1f} s)")
# 2. music fits each section's mood (tags and measured features)
for x in secs:
    m, mood = x.get("music", "none"), x.get("mood")
    if m == "none":
        if mood != "silence" and x["end"] - x["start"] > 6: warn.append(f"{x['start']:.0f} s: {x['end']-x['start']:.0f} s with no music for a '{mood}' section")
        continue
    if m not in LIB: fails.append(f"track '{m}' is not in audio/moods.json; add it with its moods and measured features"); continue
    tr = LIB[m]
    if mood not in tr["moods"]: fails.append(f"{x['start']:.0f} s '{x['story'][:50]}' is {mood}, but '{m}' is {'/'.join(tr['moods'])}")
    elif mood in FIT and "features" in tr and not FIT[mood](tr["features"]): fails.append(f"'{m}' doesn't measure as {mood} ({tr['features']})")
# 3. no generic bed
music_secs = [x for x in secs if x.get("music", "none") != "none"]
moods_in_story = {x["mood"] for x in secs if x["mood"] != "silence"}; tracks = [x["music"] for x in music_secs]
if len(moods_in_story) > 1 and len(set(tracks)) < 2: fails.append(f"the story moves through {', '.join(sorted(moods_in_story))} but one track plays throughout")
for a, b in zip(music_secs, music_secs[1:]):
    if a["mood"] != b["mood"] and a["music"] == b["music"]: fails.append(f"{b['start']:.0f} s: mood turns {a['mood']} -> {b['mood']} but the music doesn't change")
if s["kind"] == "episode":
    use = {}
    for x in music_secs: use[x["music"]] = use.get(x["music"], 0) + x["end"] - x["start"]
    for k, v in use.items():
        if v / D > 0.30: fails.append(f"'{k}' plays for {100*v/D:.0f}% of the episode; keep every track under 30%")
    if len(set(tracks)) < 5: fails.append(f"only {len(set(tracks))} different tracks in a long episode; score each chapter")
elif len(moods_in_story) == 1 and D > 30: warn.append("a Short with one mood all through: check the script really has no turn")
# 4. sound effects on story turns, and not on every line
cues = s.get("cues", [])
for tt in s.get("turns", []):
    if not any(abs(c["t"] - tt) <= 0.6 for c in cues): fails.append(f"story turn at {tt:.1f} s has no sound cue (hit, riser, drop or sting)")
if s["kind"] == "short":
    trans = [c for c in cues if c.get("why") == "transition"]
    if len(trans) > D / 3: fails.append(f"{len(trans)} transition sounds in {D:.0f} s: that's a whoosh on every line; keep them for real scene turns")
# 5. clarity and loudness
sp = s.get("speech")
if not sp: fails.append("no speech levels in sound.json; the mixer must measure voice and music under the voice")
elif sp["voice_db"] - sp["music_db"] < 12: fails.append(f"music is only {sp['voice_db']-sp['music_db']:.1f} dB under the voice; keep it 12 dB or more under")
L = s.get("loudness", {})
if not L or abs(L["I"] + 14) > 1.0: fails.append(f"loudness {L.get('I')} LUFS; must be -14 +/- 1")
if L and L.get("TP", -9) > -1.0: fails.append(f"true peak {L['TP']} dBTP; keep it at -1 or lower")
print(f"sound check: {s['kind']}, {D:.0f} s, {len(secs)} sections, moods {', '.join(sorted(moods_in_story))}, tracks {', '.join(dict.fromkeys(tracks)) or 'none'}")
for w in warn: print("note:", w)
for f in fails: print("FAIL:", f)
if fails: sys.exit(1)
print("OK")
