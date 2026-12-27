# Pascal Payet's helicopter escapes: standalone Fileroom Short for 28 Dec 2026, 7 PM ET. Look: cutout (fast/payet.mjs, p_ scenes).
# Facts checked 21 Dec 2026: Wikipedia (Pascal Payet), BBC News (15 Jul 2007 and 22 Sep 2007), The Guardian (16 Jul 2007),
# France 24 / AFP. 30-year sentence for murder (a guard killed in a 1997 armored-car attack); helicopter escape from Luynes on
# 12 Oct 2001; in 2003 he organised a helicopter escape from Luynes for three others (caught within weeks; 7 more years for
# him); 14 Jul 2007: four masked men hijacked a helicopter at Cannes-Mandelieu, landed on the Grasse prison roof and freed him
# from solitary in minutes; the pilot was released unharmed; caught in Mataro, near Barcelona, on 21 Sep 2007.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
A = lambda t, **k: dict(t=t, **k)
def b(say, v, cap=None, **k):
    x = {"say": say, "v": v if isinstance(v, list) else [v]}
    if cap: x["cap"] = cap
    x.update(k); return x

s = {"voice": "am_michael", "speed": 1.03, "head": {"kicker": "FRANCE · 2007", "l1": "HE ESCAPED BY HELICOPTER", "l2": "NOT ONCE. TWICE."}, "beats": [
 # 27 Dec 2026: opening rewritten so the shock lands in the first sentence (under 3 s).
 b("A helicopter landed on a prison roof. Minutes later, it flew off with a killer. It was Bastille Day, 2007, in France.",
   [A('p_heli', mode="roof"), A('p_heli', mode="away", at=1)], pause=0.4),
 b("His name was Pascal Payet. He was serving thirty years for murder.",
   [A("photo", img="P01", tag="PASCAL PAYET · 2019"), A("p_cell", mode="base", at=1)], cap="His name was Pascal Payet. He was serving 30 years for murder."),
 b("And it wasn't his first escape.", A("big", text="NOT HIS", text2="FIRST ESCAPE", bg=A("p_cell", mode="base")), pause=0.4),
 b("In 2001, a hijacked helicopter lifted him out of the prison at Luynes.",
   [A("realmap", map="pp_provence", zoom=1.3, at=[960, 540], pins={"luynes": "LUYNES PRISON"}), A("photo", img="P02", tag="THE PRISON AT LUYNES", dt=1.9), A("p_heli", mode="luynes", dt=3.4)]),
 b("In 2003, he set up a helicopter escape from that same prison, for three other men. They were caught within weeks, and he got seven more years.",
   [A("p_heli", mode="three"), A("p_cell", mode="add", at=1)], cap="In 2003, he set up a helicopter escape from that same prison, for 3 other men. They were caught within weeks, and he got 7 more years."),
 b("So France kept moving him, and locked him in solitary.", A("p_cell", mode="solitary")),
 b("Then, on July fourteenth, four masked men hijacked a helicopter at Cannes airport.",
   A("p_hijack"), cap="Then, on July 14, 4 masked men hijacked a helicopter at Cannes airport."),
 b("They flew to the prison at Grasse, landed on the roof, and got him out in minutes.",
   [A("realmap", map="pp_provence", zoom=1.3, at=[1060, 560], route=["luynes", "grasse"], pins={"grasse": "GRASSE PRISON"}), A("p_heli", mode="grasse", dt=1.8)]),
 b("The pilot was set free, unharmed.", A("p_pilot")),
 b("Two months later, police caught him near Barcelona.", A("p_caught"), cap="2 months later, police caught him near Barcelona."),
 b("So how do you stop someone like that?", A("big", text="HOW DO YOU", text2="STOP HIM?", bg=A("p_heli", mode="away"))),
]}
if __name__ == "__main__":
    d = "/tmp/fr/payet"; os.makedirs(d, exist_ok=True)
    s["kind"] = "short"; print(sum(len(x["say"].split()) for x in s["beats"]), "words")
    try:
        from score import SC; s.update(SC.get("short", {}))
    except ImportError: pass
    json.dump(s, open(f"{d}/short.json", "w"), indent=1)
