# Antwerp diamond heist Shorts, parts 1-3 (Dec 20, 21, 22, 2026, 7 PM ET). Look: cutout (fast/diamonds.mjs, d_ scenes).
# Facts checked 17 Dec 2026: Forward (18 Apr 2003, dealer "M."), AP (5 Mar 2003), Wired (12 Mar 2009), TIME (8 Aug 2025),
# BBC (7 Aug 2024), National Geographic (9 May 2013), Guinness World Records, Wikipedia. Sources differ on the number of
# boxes (109 of 189, or 123 of 160), so the script says "more than a hundred". They also differ on whose DNA was on the food,
# so the script names nobody. Notarbartolo's own story (a dealer hired him) is not used: police found no evidence for it.
import json, os
A = lambda t, **k: dict(t=t, **k)
def b(say, v, cap=None, **k):
    x = {"say": say, "v": v if isinstance(v, list) else [v]}
    if cap: x["cap"] = cap
    x.update(k); return x

s1 = {"voice": "am_michael", "head": {"kicker": "ANTWERP · 2003 · PART 1", "l1": "100 MILLION COMBINATIONS", "l2": "ONE EMPTY SAFE"}, "beats": [
 b("A lock with one hundred million possible combinations guarded his diamonds. One Monday morning, his safe was open. And empty.",
   [A("d_dial", mode="count"), A("d_box", mode="find"), A("d_box", mode="empty")], cap="A lock with 100 million possible combinations guarded his diamonds. One Monday morning, his safe was open. And empty.", pause=0.5),
 b("Antwerp, Belgium. These few streets are the heart of the world's diamond trade.",
   [A("realmap", map="an_district", zoom=1.7, at=[900, 660], pins={"center": "DIAMOND CENTER"}), A("archive", img="D01", tag="SCHUPSTRAAT · ANTWERP'S DIAMOND DISTRICT"), A("archive", img="D04", tag="DIAMOND SHOPS · ANTWERP · 2009", rot=-1.5, dt=3.5)]),
 b("Dealers locked their stones in a vault, two floors under the Diamond Center.", A("d_descend")),
 b("Behind a steel door, with sensors for heat, light and movement.", [A("d_door"), A("d_sensors", dt=1.5)]),
 b("One young dealer kept four years of work down there.", A("d_bench"), cap="One young dealer kept 4 years of work down there."),
 b("That Monday, he was having coffee with his father, when a friend said police were outside the building.", A("d_coffee")),
 b("He ran.", A("d_run"), pause=0.5),
 b("In the basement, more than a hundred boxes had been broken open.", A("d_ransack"), cap="In the basement, more than 100 boxes had been broken open."),
 b("His was one of them. Four years, gone.", A("d_gone", mode="years"), cap="His was one of them. 4 years, gone.", pause=0.5),
 b("Police put the loss at around one hundred million dollars.", A("num", value=100000000, prefix="$", caption="ESTIMATED LOSS", bg=A("d_ransack", mode="after")), cap="Police put the loss at around $100 million."),
 b("So how do you beat a vault like that? Part two, tomorrow.", A("big", text="HOW DID", text2="THEY DO IT?", bg=A("d_door")), cap="So how do you beat a vault like that? Part 2, tomorrow."),
]}

s2 = {"voice": "am_michael", "head": {"kicker": "ANTWERP · 2003 · PART 2", "l1": "10 LAYERS OF SECURITY", "l2": "BEATEN WITH TAPE"}, "beats": [
 b("Ten layers of security. Thieves got past every one, with tape, and a can of hair spray.",
   [A("d_layers"), A("d_layers", mode="peel"), A("d_kit", dt=3.6)], cap="10 layers of security. Thieves got past every one, with tape, and a can of hair spray."),
 b("Leonardo Notarbartolo, from Turin, had rented an office upstairs, posing as a diamond merchant.",
   [A("realmap", map="an_europe", zoom=1.45, at=[960, 560], route=["turin", "antwerp"], pins={"turin": "TURIN", "antwerp": "ANTWERP"}), A("d_office", dt=2.7), A("archive", img="D02", tag="HOVENIERSSTRAAT · ANTWERP'S DIAMOND DISTRICT", dt=5.3)]),
 b("He had a box in the vault. So the guards let him walk right in.", [A("d_visit"), A("d_visit", mode="in")]),
 b("The day before, he sprayed the heat and motion sensor with women's hair spray.", A("d_spray")),
 b("Two magnetic plates on the door would trip an alarm if parted. So the thieves moved them together, as one.",
   [A("d_magnet", mode="alarm"), A("d_magnet", mode="slide")]),
 b("Black tape went over the light sensor. Bags went over the cameras.", [A("d_tape", mode="light"), A("d_tape", mode="cam")]),
 b("But the combination? Nobody has ever proved how they got it.", A("d_secret"), pause=0.5),
 b("Then, in the dark, they broke open more than a hundred boxes.", [A("d_drill"), A("archive", img="D07", tag="SAFE DEPOSIT BOXES (NOT THE ANTWERP VAULT)", dt=2.7)], cap="Then, in the dark, they broke open more than 100 boxes."),
 b("For the dealers, years of work. For the thieves, one night.", [A("d_scales"), A("d_scales", mode="night")], pause=0.5),
 b("But they left a sandwich behind. Part three, tomorrow.", [A("d_sandwich", mode="tease"), A("big", text="THE SANDWICH", text2="MISTAKE", bg=A("d_sandwich", mode="zoom"))], cap="But they left a sandwich behind. Part 3, tomorrow."),
]}

s3 = {"voice": "am_michael", "speed": 1.04, "head": {"kicker": "ANTWERP · 2003 · PART 3", "l1": "A $100 MILLION HEIST", "l2": "AND A SANDWICH"}, "beats": [
 b("The heist of the century came apart over a bag of trash, and a half-eaten sandwich.", [A("d_sandwich", mode="bag"), A("d_sandwich", mode="zoom", dt=2.9)]),
 b("Two of the thieves leave Antwerp, with a garbage bag full of evidence.",
   [A("d_drive"), A("realmap", map="an_e19", zoom=1.06, at=[960, 600], route=["antwerp", "a", "b", "c", "d", "e", "f", "g", "brussels"], pins={"antwerp": "ANTWERP", "brussels": "BRUSSELS"}, dt=2.3)],
   cap="Two of the thieves leave Antwerp, with a garbage bag full of evidence."),
 b("One of them panics, and scatters it in the woods by the highway.", A("d_scatter")),
 b("The wrong woods. August Van Camp owned them, and he was sick of litter.", [A("d_vancamp"), A("d_vancamp", mode="angry")]),
 b("So he called the police.", A("d_phone"), pause=0.5),
 b("They found envelopes marked Diamond Center, Antwerp.", A("d_mud")),
 b("And a torn receipt for a video camera system. The buyer? Leonardo Notarbartolo.",
   [A("d_puzzle", mode="join"), A("d_puzzle", mode="name", at=1)]),
 b("Even the food carried DNA from the gang.", A("d_dna")),
 b("Five days after the heist, he walked back into the Diamond Center. And was arrested.", [A("archive", img="D03", tag="THE DIAMOND DISTRICT · ANTWERP"), A("d_arrest", mode="walk", dt=1.5), A("d_arrest", mode="caught", at=1)], cap="5 days after the heist, he walked back into the Diamond Center. And was arrested.", pause=0.5),
 b("He got ten years. Three others got five. One man was never identified.", [A("d_court", mode="ten"), A("d_court", mode="five"), A("d_court", mode="unknown")], cap="He got 10 years. Three others got 5. One man was never identified."),
 b("And most of the diamonds never came back.", A("d_gone", mode="after"), pause=0.5),
 b("So where did they go? The full story, Saturday.", [A("archive", img="D06", tag="ANTWERP, NEAR THE DIAMOND DISTRICT · 2016"), A("big", text="WHERE ARE", text2="THEY NOW?", bg=A("d_dial"))]),
]}

# Recap Short (Sat 26 Dec 2026, 7 PM ET), same day as the full episode; facts re-checked 22 Dec 2026 (see build_ep.py).
s4 = {"voice": "am_michael", "speed": 1.04, "head": {"kicker": "ANTWERP · 2003", "l1": "THE PERFECT HEIST", "l2": "AND ONE MISTAKE"}, "beats": [
 b("They beat ten layers of security, and got away with an estimated one hundred million dollars in diamonds.", [A("d_layers", mode="peel"), A("d_loot", dt=3.4)],
   cap="They beat 10 layers of security, and got away with an estimated $100 million in diamonds."),
 b("Hair spray on the heat sensor. Tape on the light sensor. A plate of aluminium to fool the magnets.", [A("d_spray", mode="fog"), A("d_tape", mode="light", at=1), A("d_magnet", mode="slide", at=2)]),
 b("Not one alarm went off.", A("d_door", mode="open"), pause=0.4),
 b("Then two of them drove off, with a bag of rubbish from the job.", [A("archive", img="D01", tag="SCHUPSTRAAT · ANTWERP'S DIAMOND DISTRICT"), A("d_drive", dt=1.6)]),
 b("But instead of destroying it, they dumped it in a wood beside the motorway.", A("d_scatter")),
 b("The landowner was sick of litter. So he called the police.", [A("d_vancamp", mode="angry"), A("d_phone", at=1)]),
 b("Envelopes from the Diamond Center. Paperwork with a name. And a half-eaten salami sandwich.", [A("d_mud"), A("d_puzzle", mode="name", at=1), A("d_sandwich", mode="zoom", at=2)]),
 b("Five days after the heist, Leonardo Notarbartolo walked back into the Diamond Center, and was arrested.", [A("d_arrest", mode="walk"), A("d_arrest", mode="caught", dt=3.2)],
   cap="5 days after the heist, Leonardo Notarbartolo walked back into the Diamond Center, and was arrested.", pause=0.4),
 b("But most of the diamonds were never found.", [A("archive", img="D06", tag="ANTWERP, NEAR THE DIAMOND DISTRICT · 2016"), A("d_gone", mode="after", dt=1.2)], pause=0.4),
 b("So where did they go? The full documentary is on our channel now.", A("big", text="WHERE DID", text2="THEY GO?", bg=A("d_where"))),
]}
for name, s in (("part1", s1), ("part2", s2), ("part3", s3), ("recap", s4)):
    d = f"/tmp/fr/antwerp-{name}"; os.makedirs(d, exist_ok=True)
    s["kind"] = "short"; print(name, sum(len(x["say"].split()) for x in s["beats"]), "words")
    try:
        from score import SC; s.update(SC.get(name, {}))
    except ImportError: pass
    json.dump(s, open(f"{d}/short.json", "w"), indent=1)
