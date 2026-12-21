# Music and effects for the Pascal Payet Short, timed to the voiced beats; moods are checked by tools/sound_check.py
C = lambda track, a, b, mood, story, off=0, lvl=0.036, fi=0.5, fo=1.0: dict(track=track, **{"from": a, "to": b}, offset=off, level=lvl, fade_in=fi, fade_out=fo, mood=mood, story=story)
F = lambda name, at, vol, why, **k: dict(name=name, at=at, vol=vol, why=why, **k)
SC = {
 "short": {"turns": [5.97, 8.97, 13.7, 15.91, 21.68, 28.11, 31.75, 35.62, 41.6, 46.68, 49.36, 52.7], "score": [
   C("Volatile Reaction", 0.0, 8.8, "action", "a helicopter lands on a prison roof and lifts a prisoner away", off=4, lvl=0.026, fi=0.2),
   C("Dark Fog", 8.8, 15.7, "dark", "who he is: a man serving 30 years for murder", off=8),
   C("Crypto", 15.7, 31.5, "curious", "the earlier escapes from Luynes, 2001 and 2003, and 7 more years", off=20),
   C("Night Vigil", 31.5, 46.4, "tense", "solitary; masked men hijack a helicopter and land at Grasse", off=6),
   C("Long Note Four", 46.4, 52.4, "reflective", "the pilot walks free; two months later he is caught", off=10, lvl=0.042, fo=0.3),
   C("Ghost Story", 52.6, 56.5, "eerie", "how do you stop someone like that?", off=4, lvl=0.04, fi=0.3)],
  "fx": [F("whoosh", 0.3, 0.25, "transition"), F("boom", 5.99, 0.45, "reveal"), F("thud", 9.0, 0.4, "hit"), F("thud", 13.72, 0.5, "turn"),
         F("whoosh", 15.93, 0.22, "turn"), F("whoosh", 21.7, 0.22, "turn"), F("thud", 28.13, 0.45, "hit"), F("drone", 31.8, 0.12, "ambience", dur=3.5, fade=1.0),
         F("riser", 34.4, 0.18, "turn"), F("thud", 35.64, 0.45, "turn"), F("whoosh", 41.62, 0.25, "turn"), F("thud", 46.7, 0.35, "hit"),
         F("thud", 49.38, 0.45, "reveal"), F("boom", 52.72, 0.5, "reveal")]},
}
