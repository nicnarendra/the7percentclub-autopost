# Music and effects for Hoffa Shorts 4 (strawberries) and 5 (bobby), timed to the voiced beats (2 Jan 2027 voicing).
# Moods are checked by tools/sound_check.py. Usage: python score2.py  (writes score/fx/turns into each s_timings.json)
import json
C = lambda track, a, b, mood, story, off=0, lvl=0.036, fi=0.5, fo=1.0: dict(track=track, **{"from": a, "to": b}, offset=off, level=lvl, fade_in=fi, fade_out=fo, mood=mood, story=story)
F = lambda name, at, vol, why, **k: dict(name=name, at=at, vol=vol, why=why, **k)
SC = {
 "strawberries": {"turns": [3.04, 15.14, 20.78, 26.57, 38.18, 44.66], "score": [
   C("Gathering Darkness", 0.0, 3.0, "suspense", "hook: the most powerful union boss began with a truck of strawberries", off=5, fi=0.1, fo=0.3),
   C("Crypto", 3.0, 15.0, "curious", "Detroit 1931: an 18-year-old on a Kroger loading dock; the strawberries roll in", off=20),
   C("Night Vigil", 15.0, 26.4, "tense", "the workers refuse to touch the fruit; the company gives in", off=6, fo=0.6),
   C("Intended Force", 26.4, 38.0, "tense", "he joins the Teamsters and rises to run the whole union", off=12, lvl=0.032),
   C("Dark Fog", 38.0, 44.5, "dark", "1975: a restaurant parking lot, and he vanishes", off=8, fi=0.2, fo=0.5),
   C("Ghost Story", 44.5, 52.2, "eerie", "what happened to him?", off=4, lvl=0.04)],
  "fx": [F("thud", 0.25, 0.4, "hit"), F("whoosh", 3.05, 0.25, "turn"), F("tick", 5.2, 0.3, "hit"), F("thud", 15.16, 0.35, "turn"),
         F("boom", 20.8, 0.5, "reveal"), F("whoosh", 26.58, 0.25, "turn"), F("tick", 30.4, 0.3, "hit"), F("tick", 33.4, 0.3, "hit"),
         F("boom", 38.2, 0.5, "turn"), F("wind", 38.4, 0.10, "ambience", dur=5.0, fade=1.2), F("thud", 42.9, 0.45, "hit"), F("boom", 44.68, 0.5, "turn")]},
 "bobby": {"turns": [3.81, 12.85, 23.19, 30.9, 33.98, 44.76, 49.02], "score": [
   C("Gathering Darkness", 0.0, 3.7, "suspense", "hook: Bobby Kennedy spent seven years trying to jail one man", off=5, fi=0.1, fo=0.3),
   C("Dark Walk", 3.7, 17.2, "tense", "the Senate Rackets Committee; Kennedy and Hoffa loathe each other", off=8),
   C("Night Vigil", 17.2, 30.8, "tense", "the Get Hoffa Squad; two juries convict him", off=30),
   C("The Descent", 30.8, 33.9, "dark", "prison, 1967", off=10, fi=0.2, fo=0.4),
   C("Long Note Four", 33.9, 44.6, "reflective", "Nixon cuts the sentence short, with a catch; he fights anyway", off=10, lvl=0.042),
   C("Dark Fog", 44.6, 48.9, "dark", "1975: he vanishes from a parking lot", off=8, fi=0.2, fo=0.5),
   C("Ghost Story", 48.9, 56.5, "eerie", "who wanted him gone?", off=4, lvl=0.04)],
  "fx": [F("thud", 0.25, 0.4, "hit"), F("whoosh", 3.82, 0.25, "turn"), F("tick", 8.6, 0.3, "hit"), F("thud", 12.87, 0.4, "turn"),
         F("whoosh", 23.2, 0.25, "turn"), F("thud", 25.6, 0.4, "hit"), F("thud", 28.9, 0.4, "hit"), F("boom", 30.92, 0.55, "reveal"),
         F("whoosh", 34.0, 0.2, "turn"), F("thud", 39.0, 0.4, "hit"), F("boom", 44.78, 0.5, "turn"), F("wind", 45.0, 0.10, "ambience", dur=4.0, fade=1.0),
         F("boom", 49.04, 0.5, "turn")]},
}
if __name__ == "__main__":
    for n, sc in SC.items():
        p = f"/tmp/fr/hoffa-{n}/s_timings.json"; tm = json.load(open(p)); tm.update(sc); tm["kind"] = "short"
        json.dump(tm, open(p, "w"), indent=1); print("scored", n)
