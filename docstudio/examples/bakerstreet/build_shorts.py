# The Baker Street robbery (11-12 Sep 1971): standalone Fileroom Short for 29 Dec 2026, 7 PM ET. Look: blueprint (fast/bakerstreet.mjs, b_ scenes).
# Facts checked 21 Dec 2026: Wikipedia (Baker Street robbery), BBC News (2008, on the film and the case), The Guardian archive,
# Metropolitan Police history. Le Sac leather shop at 189, two doors from Lloyds Bank at 185; a tunnel of about 40 ft under the
# Chicken Inn; rooftop lookout on walkie-talkie; radio ham Robert Rowlands on Wimpole Street recorded them and called police;
# police checked about 750 banks, visited this one but the time-locked vault looked secure; opened Monday 13 Sep; 268 boxes
# emptied; at least £1.5m; about £231,000 recovered; four men jailed (Jan 1973). The D-Notice story is rumour and is not used.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
A = lambda t, **k: dict(t=t, **k)
def b(say, v, cap=None, **k):
    x = {"say": say, "v": v if isinstance(v, list) else [v]}
    if cap: x["cap"] = cap
    x.update(k); return x

s = {"voice": "am_michael", "speed": 1.03, "head": {"kicker": "LONDON · 1971", "l1": "THEY DUG UNDER A BANK", "l2": "A MAN HEARD IT LIVE"}, "beats": [
 # 27 Dec 2026: opening rewritten so the shock lands in the first sentence (under 3 s).
 b("He heard a bank robbery live, on his radio. It was one night in London, in 1971.",
   [A('b_radio', mode="listen")], pause=0.4),
 b("A gang had rented a leather shop on Baker Street, two doors from Lloyds Bank.",
   [A("realmap", map="bs_street", zoom=1.4, at=[960, 540], pins={"bank": "LLOYDS BANK"}), A("b_street", dt=2.0)]),
 b("Over weekends, they dug a tunnel about forty feet long, under the restaurant in between.", A("b_tunnel"),
   cap="Over weekends, they dug a tunnel about 40 feet long, under the restaurant in between."),
 b("On the night of September eleventh, they broke up through the vault floor.", A("b_vault", mode="break"),
   cap="On the night of September 11, they broke up through the vault floor."),
 b("A lookout on a rooftop talked to them by walkie-talkie.", A("b_roof")),
 b("A few streets away, radio ham Robert Rowlands heard every word. He recorded it, and called the police.",
   [A("realmap", map="bs_street", zoom=1.4, at=[1150, 540], pins={"radio": "WIMPOLE STREET", "bank": "THE BANK"}), A("photo", img="B01", tag="WIMPOLE STREET TODAY", dt=2.0), A("b_radio", mode="call", at=1)]),
 b("Police checked seven hundred and fifty banks. They even came to this one. But the vault door looked untouched, so they left.",
   [A("b_police", mode="search"), A("b_police", mode="door", at=1)], cap="Police checked 750 banks. They even came to this one. But the vault door looked untouched, so they left.", pause=0.4),
 b("On Monday morning, staff opened the vault. Two hundred and sixty-eight boxes had been emptied.",
   [A("b_vault", mode="break"), A("b_vault", mode="empty", at=1)], cap="On Monday morning, staff opened the vault. 268 boxes had been emptied."),
 b("At least one and a half million pounds was gone. Only about two hundred and thirty thousand was ever found.",
   [A("b_vault", mode="cash"), A("num", value=230000, prefix="£", caption="ABOUT ALL THAT WAS EVER FOUND", bg=A("b_vault", mode="cash"), at=1)],
   cap="At least £1.5 million was gone. Only about £230,000 was ever found."),
 b("Four men went to prison. So what was really in those boxes?",
   [A("b_vault", mode="empty", still=1), A("big", text="WHAT WAS IN", text2="THOSE BOXES?", bg=A("b_vault", mode="empty", still=1), at=1)], cap="4 men went to prison. So what was really in those boxes?"),
]}
if __name__ == "__main__":
    d = "/tmp/fr/bakerstreet"; os.makedirs(d, exist_ok=True)
    s["kind"] = "short"; print(sum(len(x["say"].split()) for x in s["beats"]), "words")
    try:
        from score import SC; s.update(SC.get("short", {}))
    except ImportError: pass
    json.dump(s, open(f"{d}/short.json", "w"), indent=1)
