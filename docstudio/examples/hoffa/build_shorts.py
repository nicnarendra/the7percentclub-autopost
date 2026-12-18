# Jimmy Hoffa Shorts, parts 1-3 (Dec 23, 24, 25, 2026, 7 PM ET). Look: sketch (fast/hoffa.mjs, h_ scenes).
# Facts checked 18 Dec 2026: AP chronology (ClickOnDetroit, 21 Jul 2022), CBS Detroit (50 years, Jul 2025), NPR (30 Jul 2025),
# UPI (31 Jul 2025), History.com (9 places searched), Deseret News/AP (8 Sep 2001, hair DNA, citing The Detroit News),
# CBS/AP (14 Feb 2020, O'Brien obituary), Fox News (18 and 30 Jul 2026, family statements), Spokesman-Review/AP (31 Jul 1995),
# Wikipedia (Jimmy Hoffa; Barbara Ann Crancer). Theories are given as claims with who said them and when. The 2001 hair match
# was reported by The Detroit News; the FBI never confirmed it, so the script says "was reported". No violence detail.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
A = lambda t, **k: dict(t=t, **k)
def b(say, v, cap=None, **k):
    x = {"say": say, "v": v if isinstance(v, list) else [v]}
    if cap: x["cap"] = cap
    x.update(k); return x

s1 = {"voice": "am_michael", "speed": 1.03, "head": {"kicker": "DETROIT · 1975 · PART 1", "l1": "HE DROVE TO A MEETING", "l2": "AND VANISHED"}, "beats": [
 b("He called his wife from a pay phone. Nobody had shown up, he said. Then he was never seen again.",
   [A("h_phone", mode="booth"), A("h_phone", mode="hang"), A("h_lot", mode="empty")], pause=0.5),
 b("Jimmy Hoffa had once run the Teamsters, a union of more than two million workers.",
   [A("archive", img="H01", tag="JIMMY HOFFA · 1965"), A("h_union", dt=2.6)], cap="Jimmy Hoffa had once run the Teamsters, a union of more than 2 million workers."),
 b("Now he was out of prison, and fighting to take it back.", A("h_fight")),
 b("On July thirtieth, 1975, he left his home in Lake Orion, a little after one.",
   [A("h_leave"), A("realmap", map="hf_detroit", zoom=1.25, at=[960, 520], route=["home", "pontiac", "redfox"], pins={"home": "LAKE ORION", "redfox": "MACHUS RED FOX"}, dt=2.6)],
   cap="On July 30, 1975, he left his home in Lake Orion, a little after 1."),
 b("At about two, he pulled into the Machus Red Fox restaurant, to meet two men tied to the mob.",
   [A("h_lot", mode="arrive"), A("h_lot", mode="meet", at=0, dt=3.4)], cap="At about 2, he pulled into the Machus Red Fox restaurant, to meet two men tied to the mob."),
 b("They never came.", A("h_lot", mode="wait"), pause=0.6),
 b("Around two fifteen, he called his wife, Josephine. It was the last time she heard his voice.",
   [A("h_phone", mode="split"), A("h_phone", mode="wife")], cap="Around 2:15, he called his wife, Josephine. It was the last time she heard his voice.", pause=0.5),
 b("The next morning, his car was found in the lot. Unlocked. Empty.", [A("h_lot", mode="morning"), A("h_lot", mode="door", at=1)], pause=0.5),
 b("Josephine called their son and daughter. Their father had not come home.", A("h_home")),
 b("So where do you even start looking? Part two, tomorrow.", A("big", text="WHERE IS", text2="JIMMY HOFFA?", bg=A("h_lot", mode="empty")), cap="So where do you even start looking? Part 2, tomorrow."),
]}

s2 = {"voice": "am_michael", "speed": 1.05, "head": {"kicker": "DETROIT · 1975 · PART 2", "l1": "EVERY PLACE", "l2": "THEY SEARCHED FOR HIM"}, "beats": [
 b("A horse farm. A driveway. A field. Land under a bridge. They searched for Jimmy Hoffa in all of them.",
   [A("h_dig", mode="farm"), A("h_dig", mode="drive", at=1), A("h_dig", mode="field", at=2), A("h_dig", mode="bridge", at=3), A("h_dig", mode="hole", at=4)]),
 b("The FBI put more than two hundred agents on the case.", A("h_agents"), cap="The FBI put more than 200 agents on the case."),
 b("Police dogs found his scent in a car his foster son had borrowed that day. In 2001, a hair from it was reported to match his DNA.", [A("h_dogs"), A("archive", img="H02", tag="JIMMY HOFFA · 1962", dt=3.0), A("h_dna", at=1)]),
 b("In 2006, agents dug up a horse farm for two weeks. Nothing.",
   [A("realmap", map="hf_digs", zoom=1.3, at=[820, 520], pins={"milford": "HORSE FARM · 2006"}), A("h_dig", mode="farm2", dt=2.4)], cap="In 2006, agents dug up a horse farm for 2 weeks. Nothing."),
 b("In 2012, a driveway in Roseville. Nothing.", [A("realmap", map="hf_digs", zoom=1.3, at=[1180, 560], pins={"roseville": "ROSEVILLE · 2012"}), A("h_dig", mode="drive2", dt=1.6)]),
 b("In 2013, three days in a field. Nothing.", [A("realmap", map="hf_digs", zoom=1.3, at=[1050, 420], pins={"oakland": "OAKLAND TOWNSHIP · 2013"}), A("h_dig", mode="field2", dt=1.6)], cap="In 2013, 3 days in a field. Nothing."),
 b("In 2021, a deathbed tip sent the FBI under New Jersey's Pulaski Skyway. Nothing.",
   [A("realmap", map="hf_nj", zoom=1.35, at=[900, 720], pins={"skyway": "PULASKI SKYWAY"}), A("h_dig", mode="bridge2", dt=3.4)]),
 b("But a body? Every search ends the same way. An empty hole.", [A("h_dig", mode="hole"), A("h_dig", mode="hole2", at=1)], pause=0.6),
 b("So who knows the truth? Part three, tomorrow.", A("big", text="WHO KNOWS", text2="THE TRUTH?", bg=A("h_board", mode="q")), cap="So who knows the truth? Part 3, tomorrow."),
]}

s3 = {"voice": "am_michael", "speed": 1.03, "head": {"kicker": "DETROIT · 1975 · PART 3", "l1": "51 YEARS OF THEORIES", "l2": "AND STILL NO GRAVE"}, "beats": [
 b("Fifty-one years. No body. No charges. Plenty of people claim they know.",
   [A("num", value=51, suffix=" YEARS", caption="NO BODY · NO CHARGES", bg=A("h_board", mode="q")), A("h_board", mode="pins", at=3)], cap="51 years. No body. No charges. Plenty of people claim they know."),
 b("In 1982, a mob informant told the Senate the body ended up in a Florida swamp.", [A("h_senate"), A("h_swamp", dt=3.0)]),
 b("In 1989, a hitman claimed he was buried under Giants Stadium.", [A("archive", img="H04", tag="GIANTS STADIUM · EAST RUTHERFORD, N.J."), A("h_stadium", mode="claim", dt=2.6)]),
 b("When it came down in 2010, nothing was found.", [A("archive", img="H06", tag="GIANTS STADIUM (LEFT) AND ITS REPLACEMENT · 2008"), A("h_stadium", mode="down", dt=1.7)]),
 b("In 2004, his friend Frank Sheeran claimed in a book that he did it, in a Detroit house.", [A("h_book"), A("h_book", mode="house", dt=4.2)]),
 b("The floorboards were pulled up. The blood was not Hoffa's.", [A("h_floor"), A("h_floor", mode="lab", at=1)], pause=0.4),
 b("It became the film The Irishman. Many experts doubt his story.", [A("h_film"), A("h_film", mode="doubt", at=1)]),
 b("Chuckie O'Brien was accused of driving him to his death. He denied it until he died, in 2020.", [A("h_obrien", mode="press"), A("h_obrien", mode="old", at=1)]),
 b("The FBI case is still open. His son wants it solved, not shelved.", [A("h_board", mode="open"), A("h_son", at=1)], pause=0.5),
 b("So where is Jimmy Hoffa?", A("big", text="WHERE IS", text2="JIMMY HOFFA?", bg=A("h_board", mode="pins"))),
]}
if __name__ == "__main__":
    for name, s in (("part1", s1), ("part2", s2), ("part3", s3)):
        d = f"/tmp/fr/hoffa-{name}"; os.makedirs(d, exist_ok=True)
        s["kind"] = "short"; print(name, sum(len(x["say"].split()) for x in s["beats"]), "words")
        try:
            from score import SC; s.update(SC.get(name, {}))
        except ImportError: pass
        json.dump(s, open(f"{d}/short.json", "w"), indent=1)
