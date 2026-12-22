# Music and effects for the Antwerp Shorts, timed to the voiced beats; moods are checked by tools/sound_check.py
C = lambda track, a, b, mood, story, off=0, lvl=0.036, fi=0.5, fo=1.0: dict(track=track, **{"from": a, "to": b}, offset=off, level=lvl, fade_in=fi, fade_out=fo, mood=mood, story=story)
F = lambda name, at, vol, why, **k: dict(name=name, at=at, vol=vol, why=why, **k)
SC = {
 "part1": {"turns": [8.5, 34.4, 35.9, 41.8, 47.5], "score": [
   C("Gathering Darkness", 0.0, 8.4, "suspense", "a lock nobody should beat; the open safe", off=5, fi=0.2, fo=0.25),
   C("Crypto", 9.7, 24.5, "curious", "the diamond streets, the lift down, the vault and its sensors", off=6),
   C("Long Note Four", 24.5, 34.3, "calm", "four years of patient work; an ordinary Monday coffee with his father", off=10, lvl=0.04, fo=0.3),
   C("Intended Force", 34.3, 40.0, "urgent", "he runs; the vault torn open", off=14, lvl=0.04, fi=0.1, fo=0.6),
   C("Oppressive Gloom", 40.0, 47.3, "sad", "four years gone; the size of the loss", off=8, lvl=0.04),
   C("Ghost Story", 47.3, 54.2, "suspense", "how did they do it?", off=4, lvl=0.04)],
  "fx": [F("thud", 0.25, 0.4, "hit"), F("tick", 0.9, 0.3, "ambience"), F("tick", 1.6, 0.3, "ambience"), F("tick", 2.3, 0.3, "ambience"), F("thud", 5.6, 0.35, "hit"), F("boom", 8.5, 0.6, "reveal"),
         F("whoosh", 15.6, 0.2, "transition"), F("thud", 20.7, 0.4, "hit"), F("tick", 22.3, 0.35, "hit"), F("tick", 22.9, 0.35, "hit"), F("tick", 23.5, 0.35, "hit"),
         F("thud", 31.6, 0.35, "hit"), F("whoosh", 34.4, 0.4, "turn"), F("thud", 35.95, 0.5, "hit"), F("boom", 41.8, 0.5, "reveal"), F("wind", 41.9, 0.12, "ambience", dur=5.0, fade=1.2), F("thud", 43.7, 0.4, "hit"), F("boom", 47.6, 0.45, "turn")]},
 "part2": {"turns": [2.2, 18.75, 23.7, 35.2, 39.8, 46.35, 50.8], "score": [
   C("Dark Walk", 0.0, 6.5, "suspense", "ten layers, peeled away one by one", off=8, fi=0.2),
   C("Crypto", 6.5, 23.5, "curious", "the friendly neighbour upstairs; the hair spray", off=20),
   C("The Descent", 23.5, 35.0, "tense", "the magnetic alarm, the tape, the cameras", off=10, fo=0.4),
   C("Ether Vox", 35.0, 39.7, "eerie", "the combination nobody can explain", off=3, fo=0.4),
   C("Intended Force", 39.7, 43.9, "action", "more than a hundred boxes broken open in the dark", off=14, lvl=0.04, fi=0.1, fo=0.5),
   C("Dark Times", 43.9, 48.4, "sad", "years of work against one night", off=4, lvl=0.042),
   C("Ghost Story", 48.4, 55.1, "suspense", "the one mistake", off=4, lvl=0.04)],
  "fx": [F("thud", 0.25, 0.4, "hit"), F("whoosh", 2.25, 0.35, "turn"), F("thud", 3.8, 0.4, "hit"), F("thud", 4.6, 0.35, "hit"), F("thud", 16.15, 0.35, "hit"), F("thud", 18.8, 0.3, "turn"),
         F("whoosh", 19.6, 0.25, "hit", ), F("thud", 23.7, 0.35, "turn"), F("alarm", 26.2, 0.10, "hit", dur=1.4, fade=0.2), F("thud", 28.4, 0.4, "hit"), F("thud", 31.4, 0.35, "hit"), F("thud", 33.7, 0.35, "hit"),
         F("boom", 35.2, 0.45, "turn"), F("thud", 39.85, 0.5, "hit"), F("thud", 40.6, 0.4, "hit"), F("thud", 41.3, 0.4, "hit"), F("whoosh", 46.35, 0.4, "turn"), F("boom", 50.8, 0.55, "reveal")]},
 "part3": {"turns": [3.1, 10.35, 19.1, 28.8, 38.6, 46.3, 50.9], "score": [
   C("Gathering Darkness", 0.0, 10.2, "suspense", "a bag of trash, a sandwich, a night drive", off=5, fi=0.2),
   C("Intended Force", 10.2, 14.0, "urgent", "panic in the woods", off=14, lvl=0.04, fi=0.1, fo=0.5),
   C("Investigations", 14.0, 20.7, "curious", "the wrong man's land; he picks up the phone", off=12),
   C("Crypto", 20.7, 34.0, "curious", "envelopes, the torn receipt, the DNA", off=20),
   C("The Descent", 34.0, 40.2, "tense", "he walks back in and is arrested", off=10),
   C("Dark Fog", 40.2, 46.1, "dark", "the sentences; the man nobody could name", off=8),
   C("Lightless Dawn", 46.1, 55.5, "sad", "the diamonds never came back", off=20, lvl=0.042, fi=0.8)],
  "fx": [F("thud", 0.25, 0.4, "hit"), F("boom", 3.1, 0.45, "reveal"), F("wind", 5.7, 0.10, "ambience", dur=8.0, fade=1.0), F("whoosh", 10.35, 0.4, "turn"), F("thud", 15.55, 0.35, "hit"), F("thud", 19.1, 0.4, "turn"),
         F("tick", 21.0, 0.4, "hit"), F("tick", 21.4, 0.4, "hit"), F("tick", 21.8, 0.4, "hit"), F("riser", 26.3, 0.28, "turn"), F("boom", 28.8, 0.5, "reveal"), F("thud", 38.65, 0.6, "reveal"),
         F("thud", 40.9, 0.45, "hit"), F("thud", 42.0, 0.35, "hit"), F("thud", 42.3, 0.35, "hit"), F("thud", 42.6, 0.35, "hit"), F("boom", 46.3, 0.4, "turn"), F("thud", 50.95, 0.45, "hit")]},
 "recap": {"turns": [14.16, 16.27, 32.74, 35.31, 41.6, 42.71, 45.45], "score": [
   C("The Descent", 0.0, 14.0, "tense", "ten layers beaten: hair spray, tape, an aluminium plate", off=10, fi=0.2, fo=0.3),
   C("Ether Vox", 14.0, 16.2, "eerie", "not one alarm: the silent, open vault", off=3, fi=0.1, fo=0.4),
   C("Investigations", 16.2, 35.2, "curious", "the bag of rubbish, the wrong wood, the angry landowner, the evidence", off=12, fo=0.4),
   C("Dark Walk", 35.2, 42.6, "tense", "he walks back into the Diamond Center and is arrested", off=8, lvl=0.04, fo=0.4),
   C("Lightless Dawn", 42.6, 45.4, "sad", "most of the diamonds were never found", off=20, lvl=0.042, fi=0.4, fo=0.4),
   C("Ghost Story", 45.4, 52.8, "suspense", "where did they go? the full documentary", off=4, lvl=0.04)],
  "fx": [F("thud", 0.25, 0.4, "hit"), F("tick", 7.3, 0.3, "hit"), F("tick", 9.4, 0.3, "hit"), F("tick", 11.2, 0.3, "hit"), F("boom", 14.2, 0.5, "reveal"),
         F("whoosh", 16.3, 0.35, "turn"), F("thud", 20.4, 0.35, "hit"), F("wind", 20.5, 0.10, "ambience", dur=4.0, fade=1.0), F("thud", 24.8, 0.35, "hit"),
         F("tick", 28.65, 0.35, "hit"), F("tick", 31.0, 0.35, "hit"), F("boom", 32.8, 0.5, "reveal"), F("whoosh", 35.35, 0.35, "turn"), F("thud", 41.6, 0.5, "hit"),
         F("boom", 42.75, 0.45, "turn"), F("thud", 45.5, 0.45, "hit")]},
}
