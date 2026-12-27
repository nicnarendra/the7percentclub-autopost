# The Dannemora prison escape (6 Jun 2015): standalone Fileroom Short for 30 Dec 2026, 7 PM ET. Look: sketch (fast/dannemora.mjs, d_ scenes).
# Facts checked 21 Dec 2026: New York State Inspector General report (June 2016), Wikipedia (2015 Clinton Correctional Facility
# escape), AP and NBC News coverage June 2015. Missing at the 5:17 a.m. count on 6 Jun 2015, beds stuffed with clothes; Richard
# Matt and David Sweat, both convicted murderers; Clinton Correctional Facility, Dannemora, NY; worker Joyce Mitchell passed in
# hacksaw blades and drill bits (some hidden in frozen ground beef); they cut through the backs of their cells, used catwalks and
# tunnels, cut into a steam pipe and came out a manhole outside the wall; "Have a nice day" note; more than 800 officers; Matt
# shot dead near Malone on 26 Jun; Sweat shot and captured near Constable, under 2 miles from Canada, on 28 Jun. Mitchell
# pleaded guilty and was jailed. No violence shown beyond a figure lying down.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
A = lambda t, **k: dict(t=t, **k)
def b(say, v, cap=None, **k):
    x = {"say": say, "v": v if isinstance(v, list) else [v]}
    if cap: x["cap"] = cap
    x.update(k); return x

s = {"voice": "am_michael", "speed": 1.03, "head": {"kicker": "NEW YORK · 2015", "l1": "2 KILLERS VANISHED", "l2": "FROM A MAX PRISON"}, "beats": [
 # 27 Dec 2026: opening rewritten so the shock lands in the first sentence (under 3 s).
 b("Two killers stuffed their beds with clothes, and vanished. At the morning count, the beds looked like sleeping men.",
   [A('d_cell'), A('d_cell', at=1)], pause=0.4),
 b("Richard Matt and David Sweat, both convicted killers, had broken out of Clinton Correctional, in Dannemora, New York.",
   [A("realmap", map="dn_region", zoom=1.3, at=[1150, 560], pins={"prison": "CLINTON CORRECTIONAL"}), A("photo", img="D01", tag="CLINTON PRISON FROM THE AIR · 1929", dt=3.2)]),
 b("A prison worker, Joyce Mitchell, had passed them hacksaw blades and drill bits, some hidden in ground beef.", A("d_meat")),
 b("They cut through the backs of their cells, and climbed down into a maze of tunnels and pipes.",
   [A("d_cut"), A("d_pipe", mode="maze", dt=2.6)]),
 b("They cut into a steam pipe, crawled through it, and came up out of a manhole, outside the walls.",
   [A("d_pipe", mode="crawl"), A("d_manhole", dt=3.6)]),
 b("On the pipe, they left a note. It said, have a nice day.", A("d_note", typeAt=2.0), pause=0.5),
 b("More than eight hundred officers searched the woods for three weeks.",
   [A("d_search", mode="woods"), A("photo", img="D02", tag="SEARCH TEAM IN THE WOODS · JUNE 2015", dt=2.4)], cap="More than 800 officers searched the woods for 3 weeks."),
 b("Matt was shot dead near the town of Malone.",
   [A("realmap", map="dn_region", zoom=1.3, at=[1000, 520], pins={"malone": "MALONE"}), A("d_search", mode="end", dt=1.6)]),
 b("Two days later, Sweat was shot and caught, less than two miles from Canada.",
   [A("realmap", map="dn_region", zoom=1.3, at=[1000, 480], pins={"border": "CANADA BORDER"}), A("d_search", mode="caught", dt=2.0)], cap="2 days later, Sweat was shot and caught, less than 2 miles from Canada."),
 b("Joyce Mitchell went to prison too. So how did nobody notice?",
   [A("d_meat"), A("big", text="HOW DID", text2="NOBODY NOTICE?", bg=A("d_cell"), at=1)]),
]}
if __name__ == "__main__":
    d = "/tmp/fr/dannemora"; os.makedirs(d, exist_ok=True)
    s["kind"] = "short"; print(sum(len(x["say"].split()) for x in s["beats"]), "words")
    try:
        from score import SC; s.update(SC.get("short", {}))
    except ImportError: pass
    json.dump(s, open(f"{d}/short.json", "w"), indent=1)
