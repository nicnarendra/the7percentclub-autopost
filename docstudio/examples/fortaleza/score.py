# Music and effects for the Fortaleza Short, timed to the voiced beats; moods are checked by tools/sound_check.py
C = lambda track, a, b, mood, story, off=0, lvl=0.036, fi=0.5, fo=1.0: dict(track=track, **{"from": a, "to": b}, offset=off, level=lvl, fade_in=fi, fade_out=fo, mood=mood, story=story)
F = lambda name, at, vol, why, **k: dict(name=name, at=at, vol=vol, why=why, **k)
SC = {
 "short": {"turns": [9.38, 15.02, 17.74, 22.59, 26.48, 32.34, 37.34, 39.82, 43.32, 45.59, 49.04, 51.96], "score": [
   C("Gathering Darkness", 0.0, 9.2, "suspense", "Monday morning: a hole in the floor of the Central Bank's vault", off=5, fi=0.2),
   C("Investigations", 9.2, 26.3, "curious", "the artificial-grass shop, the 78-metre tunnel with lights and air conditioning", off=10),
   C("Intended Force", 26.3, 39.64, "action", "one weekend: the vault, the bags, R$165 million in R$50 notes", off=12),
   C("The Descent", 39.64, 48.84, "tense", "the biggest bank robbery in Brazil; police and 119 convictions", off=10, fo=0.4),
   C("Ether Vox", 48.94, 56.04, "eerie", "only a third came back; where is the rest?", off=6, lvl=0.04, fi=0.3)],
  "fx": [F("tick", 0.3, 0.3, "hit"), F("boom", 7.6, 0.4, "reveal"), F("whoosh", 9.4, 0.22, "turn"), F("thud", 15.04, 0.35, "hit"),
         F("tick", 17.76, 0.3, "turn"), F("tick", 22.61, 0.3, "turn"), F("riser", 25.0, 0.18, "turn"), F("thud", 26.5, 0.45, "turn"),
         F("boom", 32.36, 0.5, "reveal"), F("thud", 37.36, 0.4, "hit"), F("thud", 39.84, 0.45, "turn"), F("whoosh", 43.34, 0.22, "turn"),
         F("thud", 45.61, 0.4, "hit"), F("drone", 49.09, 0.12, "ambience", dur=3.0, fade=1.0), F("thud", 49.06, 0.4, "turn"), F("boom", 51.98, 0.5, "reveal")]},
}
