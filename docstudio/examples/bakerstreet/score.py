# Music and effects for the Baker Street Short, timed to the voiced beats; moods are checked by tools/sound_check.py
C = lambda track, a, b, mood, story, off=0, lvl=0.036, fi=0.5, fo=1.0: dict(track=track, **{"from": a, "to": b}, offset=off, level=lvl, fade_in=fi, fade_out=fo, mood=mood, story=story)
F = lambda name, at, vol, why, **k: dict(name=name, at=at, vol=vol, why=why, **k)
SC = {
 "short": {"turns": [8.28, 13.37, 19.37, 23.64, 27.13, 31.68, 34.14, 39.0, 42.13, 45.04, 48.63, 55.66, 57.46], "score": [
   C("Ether Vox", 0.0, 8.1, "eerie", "a man at his radio hears a bank robbery happening live", off=3, fi=0.2),
   C("Dark Walk", 8.1, 23.5, "suspense", "the leather shop, the tunnel under the restaurant, the break-in", off=8),
   C("Night Vigil", 23.5, 41.9, "tense", "the rooftop lookout; the radio ham calls police; they check the bank and leave", off=6, fo=0.4),
   C("Oppressive Gloom", 42.0, 55.4, "dark", "Monday: 268 boxes emptied, at least £1.5 million gone", off=8, lvl=0.04, fi=0.3),
   C("Darkling", 55.5, 61.5, "eerie", "four men jailed; what was really in those boxes?", off=6, lvl=0.032, fi=0.3)],
  "fx": [F("tick", 0.3, 0.3, "hit"), F("whoosh", 8.3, 0.22, "turn"), F("thud", 13.4, 0.35, "hit"), F("boom", 19.4, 0.45, "reveal"),
         F("wind", 23.7, 0.1, "ambience", dur=3.2, fade=1.0), F("tick", 27.15, 0.35, "turn"), F("thud", 31.7, 0.4, "hit"),
         F("tick", 34.2, 0.3, "hit"), F("thud", 39.02, 0.45, "turn"), F("drone", 42.15, 0.12, "ambience", dur=3.0, fade=1.0), F("boom", 45.06, 0.5, "reveal"),
         F("thud", 48.65, 0.45, "hit"), F("thud", 55.68, 0.45, "turn"), F("boom", 57.48, 0.5, "reveal")]},
}
