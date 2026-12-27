# The Great Train Robbery (8 Aug 1963): standalone Fileroom Short for 27 Dec 2026, 7 PM ET. Look: noir (fast/trainrobbery.mjs, t_ scenes).
# Facts checked 21 Dec 2026: BBC History, Britannica, Wikipedia (Great Train Robbery 1963; Ronnie Biggs), Thames Valley Police
# history page. The glove and battery trick at Sears Crossing, train moved to Bridego Bridge near Ledburn, gang of 15 led by
# Bruce Reynolds, about £2.6m (about £50m today), 120 of 128 sacks, Leatherslade Farm, prints on a Monopoly board and a ketchup
# bottle, 30-year sentences (April 1964), Biggs over the Wandsworth wall in July 1965, under £400,000 recovered. No violence shown.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
A = lambda t, **k: dict(t=t, **k)
def b(say, v, cap=None, **k):
    x = {"say": say, "v": v if isinstance(v, list) else [v]}
    if cap: x["cap"] = cap
    x.update(k); return x

s = {"voice": "am_michael", "speed": 1.03, "head": {"kicker": "ENGLAND · 1963", "l1": "15 MEN STOPPED A TRAIN", "l2": "AND TOOK £2.6 MILLION"}, "beats": [
 # 27 Dec 2026: opening rewritten so the shock lands in the first sentence (under 3 s).
 b("This red light was a fake. It stopped a mail train full of cash. It was just after three in the morning, in England.",
   [A('t_signal', mode="approach"), A('t_cab', mode="brake", at=1), A('photo', img="T02", tag="SEARS CROSSING SIGNAL", at=2)], cap="This red light was a fake. It stopped a mail train full of cash. It was just after 3 in the morning, in England.", pause=0.5),
 b("A glove covered the green light. A battery lit the red one.", [A("t_signal", mode="glove"), A("t_signal", mode="battery", at=1)]),
 b("A gang of fifteen, led by Bruce Reynolds, came out of the dark.", A("t_train", mode="stop"), cap="A gang of 15, led by Bruce Reynolds, came out of the dark."),
 b("The driver, Jack Mills, was hit over the head. He never fully recovered.",
   [A("t_cab", mode="hurt"), A("archive", img="T03", tag="MEMORIAL TO DRIVER JACK MILLS", at=1)]),
 b("They moved the train to Bridego Bridge, near Ledburn.",
   [A("realmap", map="gt_route", zoom=1.3, at=[960, 560], pins={"bridge": "BRIDEGO BRIDGE"}), A("photo", img="T01", tag="THE BRIDGE TODAY", dt=2.0)]),
 b("Then a human chain passed a hundred and twenty mailbags into a lorry, in about thirty minutes.",
   [A("t_train", mode="bridge"), A("t_chain", dt=1.6)], cap="Then a human chain passed 120 mailbags into a lorry, in about 30 minutes."),
 b("Inside, two point six million pounds. About fifty million today.",
   [A("t_cash"), A("num", value=50, prefix="£", suffix="M", caption="IN TODAY'S MONEY", bg=A("t_cash"), at=1)],
   cap="Inside, £2.6 million. About £50 million today."),
 b("They hid at Leatherslade Farm, and played Monopoly with real cash.",
   [A("realmap", map="gt_route", zoom=1.15, at=[960, 540], route=["bridge", "farm"], pins={"bridge": "BRIDGE", "farm": "LEATHERSLADE FARM"}), A("t_farm", mode="hide", dt=1.8), A("t_farm", mode="monopoly", dt=3.0)]),
 b("The farm was meant to be wiped clean. It wasn't. Police found prints on the Monopoly board, and a ketchup bottle.",
   [A("t_farm", mode="wipe"), A("t_farm", mode="prints", at=1)], pause=0.4),
 b("The leaders got thirty years. Ronnie Biggs went over the prison wall, and ran.",
   [A("t_court"), A("t_wall", at=1)], cap="The leaders got 30 years. Ronnie Biggs went over the prison wall, and ran."),
 b("Less than four hundred thousand pounds was ever found. So where did the rest go?",
   [A("t_cash"), A("big", text="WHERE DID", text2="THE REST GO?", bg=A("t_cash"), at=1)],
   cap="Less than £400,000 was ever found. So where did the rest go?"),
]}
if __name__ == "__main__":
    d = "/tmp/fr/trainrobbery"; os.makedirs(d, exist_ok=True)
    s["kind"] = "short"; print(sum(len(x["say"].split()) for x in s["beats"]), "words")
    try:
        from score import SC; s.update(SC.get("short", {}))
    except ImportError: pass
    json.dump(s, open(f"{d}/short.json", "w"), indent=1)
