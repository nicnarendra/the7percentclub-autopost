# Music and effects for the Great Train Robbery Short, timed to the voiced beats; moods are checked by tools/sound_check.py
C = lambda track, a, b, mood, story, off=0, lvl=0.036, fi=0.5, fo=1.0: dict(track=track, **{"from": a, "to": b}, offset=off, level=lvl, fade_in=fi, fade_out=fo, mood=mood, story=story)
F = lambda name, at, vol, why, **k: dict(name=name, at=at, vol=vol, why=why, **k)
SC = {
 "short": {"turns": [4.75, 11.03, 15.22, 23.64, 29.82, 34.66, 41.6, 47.05, 49.04, 55.73], "score": [
   C("Gathering Darkness", 0.0, 10.9, "suspense", "3 a.m.: a mail train stops at a red signal that is a trap", off=5, fi=0.2),
   C("Night Vigil", 10.9, 23.5, "tense", "the gang comes out of the dark; the driver is hit; the train is moved", off=6),
   C("Intended Force", 23.5, 34.5, "action", "a human chain unloads 120 mailbags in half an hour; £2.6 million", off=12),
   C("Investigations", 34.5, 46.9, "curious", "hiding at the farm, Monopoly with real cash, the prints they left", off=10),
   C("The Descent", 46.9, 55.3, "tense", "30-year sentences; Biggs goes over the wall and runs", off=10, fo=0.3),
   C("Ghost Story", 55.6, 59.5, "eerie", "most of the money was never found: where did it go?", off=4, lvl=0.04, fi=0.3)],
  "fx": [F("tick", 0.25, 0.35, "hit"), F("thud", 4.77, 0.45, "reveal"), F("tick", 6.8, 0.3, "hit"), F("tick", 8.85, 0.3, "hit"),
         F("whoosh", 11.05, 0.25, "turn"), F("thud", 15.25, 0.45, "hit"), F("wind", 20.1, 0.1, "ambience", dur=3.5, fade=1.0),
         F("boom", 23.66, 0.4, "turn"), F("thud", 29.85, 0.45, "reveal"), F("whoosh", 34.68, 0.22, "turn"),
         F("thud", 41.62, 0.5, "reveal"), F("tick", 42.8, 0.3, "hit"), F("thud", 47.07, 0.5, "turn"), F("riser", 47.6, 0.18, "turn"),
         F("whoosh", 49.06, 0.25, "turn"), F("boom", 55.75, 0.5, "reveal")]},
}
