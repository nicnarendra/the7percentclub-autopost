# Music and effects for the Hoffa Shorts, timed to the voiced beats; moods are checked by tools/sound_check.py
C = lambda track, a, b, mood, story, off=0, lvl=0.036, fi=0.5, fo=1.0: dict(track=track, **{"from": a, "to": b}, offset=off, level=lvl, fade_in=fi, fade_out=fo, mood=mood, story=story)
F = lambda name, at, vol, why, **k: dict(name=name, at=at, vol=vol, why=why, **k)
SC = {
 "part1": {"turns": [4.29, 29.74, 37.84, 41.03, 43.6, 48.12], "score": [
   C("Gathering Darkness", 0.0, 6.4, "suspense", "a call from a pay phone; then he is never seen again", off=5, fi=0.2, fo=0.4),
   C("Night Vigil", 6.4, 15.75, "tense", "the union boss out of prison, fighting for power", off=6),
   C("Crypto", 15.75, 29.6, "curious", "the drive from Lake Orion; the restaurant; the men he went to meet", off=20),
   C("Ether Vox", 29.6, 37.6, "eerie", "they never came; the last call home", off=3, fo=0.4),
   C("Dark Fog", 37.6, 43.4, "dark", "the next morning: his car, unlocked and empty", off=8, fi=0.2, fo=0.6),
   C("Lightless Dawn", 43.4, 48.0, "sad", "Josephine tells their children he never came home", off=20, lvl=0.042, fi=0.6, fo=0.5),
   C("Ghost Story", 48.0, 54.8, "suspense", "where do you even start looking?", off=4, lvl=0.04)],
  "fx": [F("thud", 0.25, 0.4, "hit"), F("boom", 4.3, 0.55, "reveal"), F("whoosh", 6.6, 0.25, "transition"), F("thud", 12.2, 0.35, "hit"), F("whoosh", 15.95, 0.2, "transition"),
         F("thud", 23.1, 0.3, "hit"), F("boom", 29.75, 0.45, "turn"), F("wind", 29.9, 0.10, "ambience", dur=4.0, fade=1.0), F("tick", 31.6, 0.35, "hit"), F("tick", 32.2, 0.35, "hit"),
         F("thud", 37.85, 0.45, "turn"), F("wind", 38.0, 0.12, "ambience", dur=5.0, fade=1.2), F("thud", 41.05, 0.5, "reveal"), F("thud", 42.3, 0.45, "hit"), F("whoosh", 43.6, 0.25, "turn"), F("boom", 48.15, 0.5, "turn")]},
 "part2": {"turns": [5.88, 12.4, 17.45, 26.55, 31.07, 35.41, 43.02, 45.45, 49.57], "score": [
   C("Dark Walk", 0.0, 8.6, "suspense", "a farm, a driveway, a field, a bridge: every place they looked", off=8, fi=0.2),
   C("The Descent", 8.6, 22.1, "tense", "two hundred agents; police dogs; a hair in a borrowed car", off=10),
   C("Night Vigil", 22.1, 44.0, "suspense", "the digs, one after another: farm, driveway, field, bridge", off=30),
   C("Oppressive Gloom", 44.0, 49.4, "dark", "every search ends in an empty hole", off=8, lvl=0.04, fi=0.2),
   C("Ghost Story", 49.4, 55.7, "eerie", "who knows the truth?", off=4, lvl=0.04)],
  "fx": [F("thud", 0.25, 0.35, "hit"), F("thud", 1.7, 0.3, "hit"), F("thud", 2.98, 0.3, "hit"), F("thud", 4.2, 0.3, "hit"), F("boom", 5.9, 0.45, "turn"),
         F("tick", 9.4, 0.3, "hit"), F("whoosh", 12.4, 0.25, "turn"), F("riser", 15.6, 0.22, "turn"), F("boom", 17.47, 0.45, "reveal"),
         F("thud", 26.58, 0.5, "hit"), F("thud", 31.1, 0.5, "hit"), F("thud", 35.44, 0.5, "hit"), F("wind", 36.7, 0.08, "ambience", dur=6.0, fade=1.0), F("thud", 43.05, 0.55, "hit"),
         F("boom", 45.47, 0.5, "reveal"), F("wind", 45.6, 0.12, "ambience", dur=4.0, fade=1.0), F("boom", 49.6, 0.45, "turn")]},
 "part3": {"turns": [6.59, 18.36, 21.0, 28.68, 30.48, 34.94, 37.31, 44.56, 49.95], "score": [
   C("Gathering Darkness", 0.0, 6.45, "suspense", "51 years, no body, no charges, and plenty of claims", off=5, fi=0.2),
   C("Dark Fog", 6.45, 22.1, "dark", "a swamp in Florida; a body under a stadium: claims, never proven", off=8),
   C("The Descent", 22.1, 32.4, "tense", "a friend's confession; the floorboards; the blood test", off=10, fo=0.5),
   C("Long Note Four", 32.4, 44.4, "reflective", "a film, the doubters, and the foster son who died never charged", off=10, lvl=0.042),
   C("Lightless Dawn", 44.4, 49.8, "sad", "the case still open; a son who wants it solved, not shelved", off=20, lvl=0.042, fi=0.6),
   C("Ghost Story", 49.8, 54.6, "eerie", "where is Jimmy Hoffa?", off=4, lvl=0.04)],
  "fx": [F("thud", 0.25, 0.4, "hit"), F("thud", 1.72, 0.3, "hit"), F("thud", 2.96, 0.3, "hit"), F("whoosh", 6.6, 0.3, "turn"), F("wind", 10.0, 0.08, "ambience", dur=3.0, fade=1.0),
         F("tick", 13.3, 0.3, "hit"), F("thud", 18.38, 0.45, "turn"), F("boom", 21.0, 0.45, "reveal"), F("tick", 22.4, 0.3, "hit"), F("thud", 28.7, 0.4, "turn"), F("boom", 30.5, 0.55, "reveal"),
         F("whoosh", 32.6, 0.2, "transition"), F("thud", 34.96, 0.4, "hit"), F("thud", 37.33, 0.35, "turn"), F("thud", 44.58, 0.45, "turn"), F("boom", 49.97, 0.5, "turn")]},
}
