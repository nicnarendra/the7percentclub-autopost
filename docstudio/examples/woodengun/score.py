# Music and effects for the Dillinger wooden-gun Short, timed to the voiced beats; moods are checked by tools/sound_check.py
C = lambda track, a, b, mood, story, off=0, lvl=0.036, fi=0.5, fo=1.0: dict(track=track, **{"from": a, "to": b}, offset=off, level=lvl, fade_in=fi, fade_out=fo, mood=mood, story=story)
F = lambda name, at, vol, why, **k: dict(name=name, at=at, vol=vol, why=why, **k)
SC = {
 "short": {"turns": [4.31, 6.57, 15.11, 22.52, 24.72, 30.0, 34.01, 39.57, 44.04, 46.8, 51.41, 53.92], "score": [
   C("Unseen Horrors", 0.0, 6.4, "tense", "out of the strongest jail in Indiana, with a gun made of wood", off=6, lvl=0.04, fi=0.2),
   C("Investigations", 6.4, 19.4, "curious", "who Dillinger was, and the pistol he carved in his cell", off=4),
   C("Intended Force", 19.4, 34.0, "action", "the bluff works: hands up, five doors, two machine guns, the sheriff's Ford", off=6, lvl=0.03),
   C("Night Vigil", 34.0, 46.6, "tense", "the drive into Illinois with hostages, and the federal crime it made", off=8, fo=0.4),
   C("Dark Times", 46.6, 51.3, "sad", "four months later, shot dead outside the Biograph", off=10, fo=0.6),
   C("Ether Vox", 51.3, 58.4, "eerie", "was the gun really wood?", off=6, lvl=0.04, fi=0.3)],
  "fx": [F("tick", 0.3, 0.3, "hit"), F("thud", 4.33, 0.4, "reveal"), F("tick", 6.59, 0.3, "turn"), F("tick", 9.99, 0.25, "turn"),
         F("whoosh", 15.13, 0.2, "turn"), F("thud", 22.54, 0.45, "hit"), F("tick", 24.74, 0.3, "turn"), F("thud", 27.54, 0.35, "hit"),
         F("whoosh", 30.02, 0.2, "turn"), F("tick", 34.03, 0.3, "turn"), F("wind", 34.2, 0.08, "ambience", dur=4.0, fade=1.0),
         F("thud", 39.59, 0.4, "turn"), F("tick", 44.06, 0.3, "hit"), F("boom", 46.82, 0.45, "reveal"), F("tick", 51.43, 0.3, "turn"),
         F("boom", 53.94, 0.5, "reveal")]},
}
