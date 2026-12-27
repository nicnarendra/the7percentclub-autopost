# John Dillinger's wooden-gun escape from Crown Point (3 Mar 1934): standalone Fileroom Short for 2 Jan 2027, 7 PM ET. Look: woodcut (fast/woodengun.mjs, w_ scenes).
# Facts checked 21 Dec 2026: FBI history page (John Dillinger), Wikipedia (John Dillinger), the 12 Mar 1934 Division of Investigation
# wanted notice (photo W03), Lake County Sheriff's House and Jail marker (photo W04). Saturday morning 3 Mar 1934, Lake County jail,
# Crown Point, Indiana, called by newspapers the strongest jail in Indiana; Dillinger threatened guards with a pistol he had carved
# from wood (some historians think a real gun was smuggled in; the shoe-polish detail is legend, left out); went through several
# locked doors, locking guards and prisoners in; took two machine guns and Sheriff Lillian Holley's Ford V-8; drove west into
# Illinois with two hostages, freed unharmed near Peotone; driving a stolen car across a state line broke the National Motor Vehicle
# Theft Act, his first federal crime, which brought in the federal agents; shot dead by agents outside the Biograph Theater,
# Chicago, 22 Jul 1934 (shown only as the cinema front, no violence).
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
A = lambda t, **k: dict(t=t, **k)
def b(say, v, cap=None, **k):
    x = {"say": say, "v": v if isinstance(v, list) else [v]}
    if cap: x["cap"] = cap
    x.update(k); return x

s = {"voice": "am_michael", "speed": 1.03, "head": {"kicker": "INDIANA · 1934", "l1": "HE BROKE OUT OF JAIL", "l2": "WITH A WOODEN GUN"}, "beats": [
 # 27 Dec 2026: opening rewritten so the shock lands in the first sentence (under 3 s).
 b("He broke out of jail with a gun carved from wood. The papers called it the strongest jail in Indiana.",
   [A('w_gun'), A('photo', img="W01", tag="LAKE COUNTY JAIL · CROWN POINT", at=1)]),
 b("This was John Dillinger, the most famous bank robber in America, locked up in Crown Point in March 1934.",
   [A("photo", img="W02F", tag="JOHN DILLINGER · FBI PHOTO", kb=[1.0, 1.06, [0, 0], [0, 2]]),
    A("realmap", map="jd_crownpoint", zoom=1.3, at=[1060, 600], pins={"jail": "CROWN POINT JAIL"}, dt=3.4)]),
 b("Days earlier, in his cell, he had carved a fake pistol out of wood.", A("w_carve")),
 b("On a Saturday morning, he pushed it at a guard. The deputies put their hands up.", A("w_hands")),
 b("He made it through five locked doors, and shut guards and prisoners in behind him.",
   [A("w_doors"), A("w_lock", dt=2.8)], cap="He made it through 5 locked doors, and shut guards and prisoners in behind him."),
 b("He grabbed two machine guns, and took the sheriff's own Ford.", A("w_car", mode="take")),
 b("With two hostages, he drove west into Illinois, then let them go unharmed.",
   [A("w_car", mode="west"), A("realmap", map="jd_crownpoint", zoom=1.2, at=[980, 520], pins={"chicago": "ILLINOIS"}, dt=2.2), A("w_car", mode="free", dt=3.6)],
   cap="With 2 hostages, he drove west into Illinois, then let them go unharmed."),
 b("But driving a stolen car over a state line was a federal crime. Now federal agents were after him.",
   A("photo", img="W03", tag="WANTED NOTICE · 12 MARCH 1934", kb=[1.05, 1.35, [0, 0], [-30, 70]])),
 b("Four months later, agents shot him dead outside a Chicago cinema.", A("w_cinema"),
   cap="4 months later, agents shot him dead outside a Chicago cinema."),
 b("Some say a real gun was smuggled in. So was it really wood? What do you think?",
   [A("photo", img="W04", tag="THE OLD JAIL TODAY"), A("w_gun", mode="ask", at=1)]),
]}
if __name__ == "__main__":
    d = "/tmp/fr/woodengun"; os.makedirs(d, exist_ok=True)
    s["kind"] = "short"; print(sum(len(x["say"].split()) for x in s["beats"]), "words")
    try:
        from score import SC; s.update(SC.get("short", {}))
    except ImportError: pass
    json.dump(s, open(f"{d}/short.json", "w"), indent=1)
