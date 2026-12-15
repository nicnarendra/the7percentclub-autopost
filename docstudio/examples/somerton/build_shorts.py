# Somerton Man Shorts, parts 1 and 2 (Dec 17 and 18, 2026). Look: painted (fast/somerton.mjs).
# Facts checked 14 Dec 2026: Wikipedia "Somerton Man", Smithsonian (2025 update), ABC News 2 Aug 2022 and 6 Jul 2026.
import json, os
A = lambda t, **k: dict(t=t, **k)
def b(say, v, cap=None, **k):
    x = {"say": say, "v": v if isinstance(v, list) else [v]}
    if cap: x["cap"] = cap
    x.update(k); return x

s1 = {"voice": "am_michael", "head": {"kicker": "ADELAIDE · 1948", "l1": "A DEAD MAN ON A BEACH", "l2": "AND NO NAME"}, "beats": [
 b("In nineteen forty-eight, a man was found dead on an Australian beach, and for seventy-four years, no one knew his name.",
   [A("s_beach", mode="wide"), A("archive", img="S08", tag="\"THE UNKNOWN MAN\" · HIS GRAVE · 2008", focus=[0.4, 0.17, 0.22], dt=3.6)], cap="In 1948, a man was found dead on an Australian beach, and for 74 years, no one knew his name."),
 b("December first, just after dawn. On Somerton beach near Adelaide, a man back from a swim sees a stranger lying against the seawall.",
   [A("realmap", map="sm_adelaide", pins={"somerton": "SOMERTON BEACH", "station": "ADELAIDE"}), A("s_beach", mode="find"),
    A("archive", img="S01", tag="WHERE HE WAS FOUND (X) · POLICE PHOTO · 1948", focus=[0.22, 0.91, 0.06], dt=6.0)],
   cap="December 1, just after dawn. On Somerton beach near Adelaide, a man back from a swim sees a stranger lying against the seawall."),
 b("Neat suit, polished shoes. No wallet. No name.", A("s_suit"), pause=0.5),
 b("The night before, a couple had seen a man lying in that spot. He raised an arm, then let it drop.", A("s_beach", mode="night")),
 b("The labels had been cut from his clothes.", A("s_labels")),
 b("Doctors suspected poison, but no poison was ever found.", [A("s_lab"), A("s_lab", stamp=True, dt=2.0)]),
 b("No one came to claim him.", A("s_unclaimed"), pause=0.5),
 b("Months later, a professor found a tiny pocket hidden in his trouser waistband.", A("s_pocket")),
 b("Inside, a rolled-up scrap of printed paper. Two words. Tamam Shud.",
   [A("s_pocket", scrap=True), A("evidence", img="S03", tag="THE SCRAP · POLICE PHOTO · 1949", rot=-2, focus=[0.5, 0.5, 0.42], at=1)],
   cap="Inside, a rolled-up scrap of printed paper. Two words. Tamám Shud.", pause=0.6),
 b("What did they mean? Part two, tomorrow.", A("big", text="WHAT DID", text2="THEY MEAN?", bg=A("s_book", mode="closed"))),
]}

s2 = {"voice": "am_michael", "head": {"kicker": "THE SOMERTON MAN · PART 2", "l1": "TWO WORDS HIDDEN", "l2": "IN HIS POCKET"}, "beats": [
 b("Two words, hidden in a dead man's pocket. Tamam Shud.",
   [A("s_pocket", scrap=True), A("evidence", img="S03", tag="THE SCRAP · POLICE PHOTO · 1949", rot=2, focus=[0.5, 0.5, 0.42], at=1)],
   cap="Two words, hidden in a dead man's pocket. Tamám Shud."),
 b("In Persian, they mean ended, or finished.", A("s_book", mode="words")),
 b("They are the last words of a famous book of poems, the Rubaiyat of Omar Khayyam.", A("s_book", mode="open")),
 b("Police searched for the copy it was torn from.", A("s_search")),
 b("In July nineteen forty-nine, a man handed one in. He said he had found it in a car parked in Glenelg, near the beach.",
   [A("s_desk"), A("realmap", map="sm_beach", pins={"jettyrd": "GLENELG", "somerton": "SOMERTON BEACH"}), A("s_car", dt=6.0)],
   cap="In July 1949, a man handed one in. He said he had found it in a car parked in Glenelg, near the beach."),
 b("The last words were missing.", A("s_book", mode="torn"), pause=0.5),
 b("Pressed into the back cover were five lines of capital letters. No one has ever cracked them.",
   [A("evidence", img="S04", tag="THE CODE · POLICE PHOTO · 1949", rot=-1.5, focus=[0.45, 0.45, 0.3]), A("s_code", at=1)]),
 b("There was a phone number too. It led to a nurse who lived nearby.", [A("s_phone"), A("s_door", at=1)]),
 b("She said she didn't know him.", A("s_door", deny=True), pause=0.5),
 b("In nineteen forty-nine, he was buried as an unknown man.",
   A("archive", img="S07", tag="HIS BURIAL · WEST TERRACE CEMETERY · 1949"), cap="In 1949, he was buried as an unknown man."),
 b("For seventy-four years, no one could say who he was. The answer comes Saturday, in part three.",
   [A("archive", img="S08", tag="HIS GRAVE · ADELAIDE · 2008", focus=[0.4, 0.18, 0.22]), A("big", text="WHO WAS", text2="HE?", bg=A("s_beach", mode="empty"), at=1)],
   cap="For 74 years, no one could say who he was. The answer comes Saturday, in part 3."),
]}

# Part 3 (Sat 19 Dec, 7 PM ET, four hours after the episode). Facts checked 15 Dec 2026 (see build_ep.py).
s3 = {"voice": "am_michael", "head": {"kicker": "THE SOMERTON MAN · PART 3", "l1": "ONE HAIR GAVE HIM", "l2": "HIS NAME BACK"}, "beats": [
 b("For seventy-four years, nobody knew his name. Then one hair gave it back.", [A("s_hair", mode="pull"), A("s_hair", mode="measure", at=1)],
   cap="For 74 years, nobody knew his name. Then one hair gave it back."),
 b("In nineteen forty-nine, before they buried him, police had a plaster cast made of his face. A few of his hairs got stuck in it.",
   [A("archive", img="S07", tag="HIS BURIAL · ADELAIDE · JUNE 1949"), A("s_cast", mode="make", dt=2.7), A("s_cast", mode="hairs", at=1)],
   cap="In 1949, before they buried him, police had a plaster cast made of his face. A few of his hairs got stuck in it."),
 b("Decades later, a professor, Derek Abbott, got permission to pull them out.", [A("s_museum"), A("s_abbott", mode="night", dt=2.4)]),
 b("A single strand gave two million DNA markers.", A("num", value=2000000, caption="DNA MARKERS", bg=A("s_dna", mode="run")), cap="A single strand gave 2 million DNA markers."),
 b("They led to a distant cousin. So he and a genealogist, Colleen Fitzpatrick, built a family tree of four thousand people.",
   [A("s_match", mode="one"), A("s_tree", mode="grow", at=1), A("s_tree", mode="count", dt=6.0)], cap="They led to a distant cousin. So he and a genealogist, Colleen Fitzpatrick, built a family tree of 4,000 people."),
 b("One man in it had a birth, but no death.", A("s_cards", mode="webb"), pause=0.5),
 b("A relative gave a sample. It matched.", [A("s_match", mode="two"), A("s_match", mode="yes", at=1)], pause=0.5),
 b("Carl Webb. Charles, to his family. A baker's son from Melbourne.", [A("s_reveal"), A("s_family", mode="shop", at=2)]),
 b("The coroner still has to confirm it.", A("archive", img="S08", tag="HIS GRAVE · ADELAIDE · 2008", focus=[0.4, 0.18, 0.22])),
 b("So how did he end up on that beach? Watch the full story, on our channel now.", [A("s_beach", mode="empty"), A("s_road", mode="back", at=1)]),
]}
for name, s in (("part1", s1), ("part2", s2), ("part3", s3)):
    d = f"/tmp/fr/somerton-{name}"; os.makedirs(d, exist_ok=True); json.dump(s, open(f"{d}/short.json", "w"), indent=1)
    print(name, sum(len(x["say"].split()) for x in s["beats"]), "words")

# ---- score (set after voicing, from s_timings.json beat times); moods are checked by tools/sound_check.py
C = lambda track, a, b, mood, story, off=0, lvl=0.036, fi=1.0, fo=1.5: dict(track=track, **{"from": a, "to": b}, offset=off, level=lvl, fade_in=fi, fade_out=fo, mood=mood, story=story)
F = lambda name, at, vol, why, **k: dict(name=name, at=at, vol=vol, why=why, **k)
SC = {
 "part1": {"kind": "short", "turns": [8.59, 21.2, 34.3, 46.69], "score": [
   C("Gathering Darkness", 0.0, 29.3, "suspense", "hook; a stranger found against the seawall at dawn; the couple the night before", off=5, fi=0.2),
   C("Oppressive Gloom", 29.3, 38.3, "sad", "labels cut away, no poison found, nobody claims him", off=8),
   C("Ghost Story", 38.3, 46.5, "suspense", "the professor finds the hidden pocket; build to the reveal", off=4, fo=0.3),
   C("Long Note Four", 46.9, 53.8, "eerie", "Tamam Shud revealed; the open question", off=10, lvl=0.04, fi=0.6)],
  "fx": [F("thud", 0.25, 0.45, "hit"), F("wind", 0.3, 0.12, "ambience", dur=8.0, fade=1.0), F("thud", 8.6, 0.35, "turn"),
         F("thud", 21.2, 0.5, "hit"), F("wind", 22.6, 0.14, "ambience", dur=6.4, fade=1.0), F("thud", 34.3, 0.5, "hit"),
         F("riser", 44.6, 0.32, "turn"), F("boom", 46.7, 0.55, "reveal"), F("thud", 49.6, 0.4, "hit")]},
 "part2": {"kind": "short", "turns": [2.94, 24.05, 31.6, 47.0], "score": [
   C("Ether Vox", 0.0, 12.6, "eerie", "two words in a dead man's pocket and what they mean", off=3, fi=0.2),
   C("Crypto", 12.6, 23.9, "curious", "police hunt for the book; a man hands one in from a car at Glenelg", off=6),
   C("The Descent", 24.0, 32.4, "tense", "the last words torn out; the code nobody has cracked", off=10),
   C("Night Vigil", 32.4, 38.8, "suspense", "a phone number leads to a nurse who says she doesn't know him", off=6),
   C("Dark Times", 38.9, 50.9, "sad", "buried as an unknown man; 74 years without a name", off=4, lvl=0.04)],
  "fx": [F("thud", 0.25, 0.45, "hit"), F("boom", 2.95, 0.45, "reveal"), F("thud", 24.05, 0.5, "turn"), F("thud", 31.6, 0.5, "hit"),
         F("wind", 39.0, 0.10, "ambience", dur=8.0, fade=1.5), F("boom", 47.0, 0.5, "reveal")]},
 "part3": {"kind": "short", "turns": [3.49, 19.16, 36.55, 38.09], "score": [
   C("Gathering Darkness", 0.0, 14.1, "suspense", "a name lost for 74 years; hairs caught in the plaster", off=5, fi=0.2),
   C("Crypto", 14.1, 31.4, "curious", "the professor, the DNA and the family tree", off=6),
   C("Ghost Story", 31.4, 36.3, "suspense", "a birth but no death; the test", off=4, fo=0.3),
   C("Lightless Dawn", 37.0, 52.4, "sad", "Charles Webb, a baker's son, far from home", off=20, lvl=0.042, fi=0.8)],
  "fx": [F("wind", 0.0, 0.08, "ambience", dur=5.0, fade=1.0), F("thud", 3.5, 0.45, "reveal"), F("thud", 19.2, 0.45, "hit"), F("thud", 31.65, 0.35, "turn"),
         F("riser", 34.4, 0.3, "turn"), F("boom", 36.6, 0.55, "reveal"), F("thud", 38.1, 0.4, "hit"), F("wind", 45.9, 0.10, "ambience", dur=6.0, fade=1.5)]},
}
for name, extra in SC.items():
    p = f"/tmp/fr/somerton-{name}/short.json"; s = json.load(open(p)); s.update(extra); json.dump(s, open(p, "w"), indent=1)
