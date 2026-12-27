# The Dunbar Armored depot robbery (12-13 Sep 1997): standalone Fileroom Short for 1 Jan 2027, 7 PM ET. Look: chalk (fast/insider.mjs, i_ scenes).
# Facts checked 21 Dec 2026: FBI and LA Times coverage, Wikipedia (Dunbar Armored robbery). Dunbar depot, downtown Los Angeles;
# Allen Pace, a regional safety inspector, photographed the depot and learned camera positions; let 5 accomplices in with his keys;
# they ambushed guards on a break and tied them up, no shots fired; $18.9 million, then the largest cash robbery in US history;
# about two years later accomplice Eugene Hill paid a broker with cash still in bank straps; Pace sentenced to 24 years (2001);
# most of the money (around $13.9 million) never recovered. The truck photo is a generic armored truck, labelled as not Dunbar's.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
A = lambda t, **k: dict(t=t, **k)
def b(say, v, cap=None, **k):
    x = {"say": say, "v": v if isinstance(v, list) else [v]}
    if cap: x["cap"] = cap
    x.update(k); return x

s = {"voice": "am_michael", "speed": 1.03, "head": {"kicker": "LOS ANGELES · 1997", "l1": "NO GUNS FIRED", "l2": "$18.9 MILLION GONE"}, "beats": [
 # 27 Dec 2026: opening rewritten so the shock lands in the first sentence (under 3 s).
 b("Eighteen point nine million dollars vanished. Nobody fired a shot. Nobody forced a lock, at this cash depot in Los Angeles.",
   [A('i_vault'), A('realmap', map="dn_la", zoom=1.3, at=[960, 520], pins={"la": "DUNBAR DEPOT · DOWNTOWN LA"}, dt=4.64)], cap="$18.9 million vanished. Nobody fired a shot. Nobody forced a lock, at this cash depot in Los Angeles."),
 b("The man behind it was Allen Pace, a safety inspector for Dunbar Armored.", A("i_depot", mode="who")),
 b("His job let him walk the whole building. He took photos, and learned where every camera pointed.",
   [A("i_depot"), A("i_plan", dt=2.2)]),
 b("Late one night in September 1997, he let five friends in, with his own keys.", A("i_door"),
   cap="Late one night in September 1997, he let 5 friends in, with his own keys."),
 b("They slipped past the cameras, and caught the guards on their break.",
   [A("i_guards", mode="break"), A("photo", img="I01", tag="AN ARMORED TRUCK · NOT DUNBAR'S", dt=2.4)]),
 b("The guards were tied up. Not one shot was fired.", A("i_guards", mode="tied"), pause=0.4),
 b("They loaded a rental truck with cash. It was the biggest cash robbery America had ever seen.", A("i_vault")),
 b("For two years, nobody was caught.", A("i_calendar"), cap="For 2 years, nobody was caught."),
 b("Then one of the gang paid a broker with bills still in their bank straps.", A("i_broker")),
 b("Pace got twenty four years. But more than thirteen million dollars was never found. So where is it?",
   [A("i_court"), A("big", text="WHERE IS", text2="THE MONEY?", bg=A("i_vault", still=1), at=1)],
   cap="Pace got 24 years. But more than $13 million was never found. So where is it?"),
]}
if __name__ == "__main__":
    d = "/tmp/fr/insider"; os.makedirs(d, exist_ok=True)
    s["kind"] = "short"; print(sum(len(x["say"].split()) for x in s["beats"]), "words")
    try:
        from score import SC; s.update(SC.get("short", {}))
    except ImportError: pass
    json.dump(s, open(f"{d}/short.json", "w"), indent=1)
