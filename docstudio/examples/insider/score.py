# Music and effects for the Dunbar depot Short, timed to the voiced beats; moods are checked by tools/sound_check.py
C = lambda track, a, b, mood, story, off=0, lvl=0.036, fi=0.5, fo=1.0: dict(track=track, **{"from": a, "to": b}, offset=off, level=lvl, fade_in=fi, fade_out=fo, mood=mood, story=story)
F = lambda name, at, vol, why, **k: dict(name=name, at=at, vol=vol, why=why, **k)
SC = {
 "short": {"turns": [3.82, 9.57, 17.13, 21.22, 27.95, 31.84, 35.68, 41.67, 43.96, 48.17, 53.69], "score": [
   C("Gathering Darkness", 0.0, 9.4, "suspense", "no shot, no forced lock, and $18.9 million gone", off=2, lvl=0.04, fi=0.2),
   C("Crypto", 9.4, 21.0, "curious", "the safety inspector who studied every camera", off=6),
   C("Dark Walk", 21.0, 35.5, "suspense", "five men let in with his keys; guards caught on their break and tied up", off=4),
   C("Volatile Reaction", 35.5, 41.5, "action", "the cash goes into a rental truck: the biggest cash robbery yet", off=8, lvl=0.028, fo=0.4),
   C("Investigations", 41.5, 48.0, "curious", "two quiet years, then cash still in its bank straps gives them away", off=10),
   C("Darkling", 48.0, 56.3, "eerie", "24 years for Pace, and more than $13 million still missing", off=4, lvl=0.04, fi=0.3)],
  "fx": [F("tick", 0.3, 0.3, "hit"), F("thud", 3.84, 0.4, "reveal"), F("whoosh", 9.59, 0.2, "turn"), F("tick", 17.15, 0.3, "turn"),
         F("thud", 21.24, 0.35, "turn"), F("tick", 27.97, 0.3, "turn"), F("tick", 30.37, 0.25, "hit"), F("thud", 31.86, 0.45, "reveal"),
         F("whoosh", 35.7, 0.2, "turn"), F("tick", 41.69, 0.3, "turn"), F("thud", 43.98, 0.4, "turn"), F("boom", 48.19, 0.45, "reveal"),
         F("wind", 50.2, 0.08, "ambience", dur=4.0, fade=1.2), F("boom", 53.71, 0.5, "reveal")]},
}
