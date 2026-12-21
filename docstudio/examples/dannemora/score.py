# Music and effects for the Dannemora Short, timed to the voiced beats; moods are checked by tools/sound_check.py
C = lambda track, a, b, mood, story, off=0, lvl=0.036, fi=0.5, fo=1.0: dict(track=track, **{"from": a, "to": b}, offset=off, level=lvl, fade_in=fi, fade_out=fo, mood=mood, story=story)
F = lambda name, at, vol, why, **k: dict(name=name, at=at, vol=vol, why=why, **k)
SC = {
 "short": {"turns": [5.62, 7.28, 15.27, 22.34, 28.07, 34.16, 36.21, 38.35, 42.35, 45.22, 50.11, 52.36], "score": [
   C("Unseen Horrors", 0.0, 7.1, "eerie", "the morning count: two beds hold clothes, not men", off=4, lvl=0.04, fi=0.2),
   C("Dark Fog", 7.1, 22.2, "dark", "two convicted killers; the worker who smuggled them blades in meat", off=8),
   C("The Descent", 22.2, 34.0, "tense", "cutting through the cells, down into the pipes, out a manhole", off=10),
   C("Ether Vox", 34.0, 38.2, "eerie", "the note on the pipe: have a nice day", off=6, fo=0.4),
   C("Night Vigil", 38.2, 49.9, "tense", "800 officers search the woods; one shot dead, one caught near Canada", off=6, fo=0.4),
   C("Ghost Story", 50.0, 56.5, "suspense", "the worker goes to prison too; how did nobody notice?", off=4, lvl=0.04, fi=0.3)],
  "fx": [F("tick", 0.3, 0.3, "hit"), F("thud", 5.64, 0.45, "reveal"), F("whoosh", 7.3, 0.22, "turn"), F("thud", 15.3, 0.35, "turn"),
         F("tick", 22.36, 0.3, "turn"), F("drone", 28.1, 0.12, "ambience", dur=5.0, fade=1.2), F("whoosh", 28.09, 0.2, "turn"), F("tick", 34.18, 0.3, "turn"),
         F("boom", 36.23, 0.45, "reveal"), F("wind", 38.4, 0.1, "ambience", dur=3.5, fade=1.0), F("thud", 38.37, 0.35, "turn"),
         F("thud", 42.37, 0.5, "hit"), F("thud", 45.24, 0.5, "hit"), F("whoosh", 50.13, 0.22, "turn"), F("boom", 52.38, 0.5, "reveal")]},
}
