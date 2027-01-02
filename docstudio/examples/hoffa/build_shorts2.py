# Jimmy Hoffa Shorts 4 and 5 (Mon 4 Jan and Tue 5 Jan 2027, 7 PM ET): day 2 and day 3 after the 3 Jan episode, both point to it.
# Look: sketch (fast/hoffa.mjs, h_ scenes of this case only).
# Facts checked 2 Jan 2027: Indiana Historical Bureau marker "James R. 'Jimmy' Hoffa" (in.gov: born 14 Feb 1913 Brazil IN; father died
# 1920; Detroit 1924; Kroger warehouse 1930; strawberry strike April 1931; "I joined the labor movement at Kroger's"; Local 299;
# elected general president 4 Oct 1957); Detroit Historical Society, Encyclopedia of Detroit (father died when he was seven; first strike
# won; president 1957-71); PBS American Experience "RFK: James R. 'Jimmy' Hoffa" (Rackets Committee born 31 Jan 1957, RFK chief
# counsel; Kennedy saw "absolute evilness"; Hoffa saw a spoiled rich kid; "I used to love to bug" him; 13-year sentence; Lewisburg
# 1967; Nixon commutation Dec 1971, no union activity until 1980); Encyclopedia.com "U.S. v. Hoffa: 1964" (Get-Hoffa Squad;
# Chattanooga verdict 1964, 8 years; Chicago pension fraud 1964, 5 years).
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
A = lambda t, **k: dict(t=t, **k)
def b(say, v, cap=None, **k):
    x = {"say": say, "v": v if isinstance(v, list) else [v]}
    if cap: x["cap"] = cap
    x.update(k); return x

s4 = {"voice": "am_michael", "speed": 1.05, "head": {"kicker": "DETROIT · 1931", "l1": "HOW STRAWBERRIES MADE", "l2": "JIMMY HOFFA"}, "beats": [
 b("Jimmy Hoffa's power began with strawberries.", A("h_warehouse", mode="berries"), pause=0.3),
 b("Detroit, April 1931. He was eighteen, unloading trucks at a Kroger grocery warehouse.",
   [A("realmap", map="hf_usa", pins={"detroit": "DETROIT"}), A("h_warehouse", mode="load", dt=2.4)], cap="Detroit, April 1931. He was 18, unloading trucks at a Kroger grocery warehouse."),
 b("Then a shipment of fresh strawberries rolled in. And strawberries don't wait.", A("h_warehouse", mode="berries")),
 b("So Hoffa and the other workers refused to touch them, until the company agreed to talk.", A("h_warehouse", mode="strike")),
 b("The company gave in.", A("h_warehouse", mode="deal"), pause=0.5),
 b("He later wrote: I joined the labor movement at Kroger's.", A("h_warehouse", mode="dock"), cap="He later wrote: \"I joined the labor movement at Kroger's.\""),
 b("He joined the Teamsters. And in 1957, he was elected president of the whole union.",
   [A("h_rise", mode="trucks"), A("archive", img="L1", tag="HOFFA AT THE SENATE RACKETS COMMITTEE · 1957", at=1)]),
 b("Well over a million members. The most powerful union boss in America.", [A("archive", img="H01", tag="JIMMY HOFFA · 1965"), A("h_union", dt=2.2)]),
 b("Then, in 1975, he walked into a restaurant parking lot. And vanished.", [A("h_lot", mode="arrive"), A("h_lot", mode="empty", at=1)], pause=0.5),
 b("What happened to him? The full documentary is on The Fileroom now.", A("big", text="WHERE IS", text2="JIMMY HOFFA?", bg=A("h_lot", mode="empty"))),
]}

s5 = {"voice": "am_michael", "speed": 1.05, "head": {"kicker": "WASHINGTON · 1957-1971", "l1": "BOBBY KENNEDY", "l2": "VS. JIMMY HOFFA"}, "beats": [
 b("Bobby Kennedy spent seven years trying to jail one man.", A("h_rfk", mode="clash"), cap="Bobby Kennedy spent 7 years trying to jail one man.", pause=0.3),
 b("In 1957, he was chief lawyer for a Senate committee on union crime. Its big target: Jimmy Hoffa's Teamsters.",
   [A("h_rfk", mode="bobby"), A("archive", img="L1", tag="HOFFA AT THE SENATE RACKETS COMMITTEE · 1957", at=1)]),
 b("Kennedy saw evil in Hoffa. Hoffa saw a spoiled rich kid.", [A("h_rfk", mode="face"), A("h_rfk", mode="grin", at=1)]),
 b("As attorney general, Bobby set a team on him. People called it the Get Hoffa Squad.", [A("h_rfk", mode="ag"), A("h_files", mode="squad", at=1)]),
 b("In 1964, two juries convicted him, of jury tampering and pension fraud. Thirteen years. Prison, in 1967.", [A("h_court", mode="verdict"), A("h_court", mode="fraud", dt=4.5), A("h_court", mode="sentence", at=1), A("h_cell", mode="in", at=2)], cap="In 1964, two juries convicted him, of jury tampering and pension fraud. 13 years. Prison, in 1967.", pause=0.5),
 b("In 1971, Nixon cut his sentence short. With a catch: no running a union until 1980.",
   [A("h_pardon", mode="sign"), A("h_pardon", mode="clause", at=1)]),
 b("He fought to win it back anyway. In 1975, he vanished from a parking lot.", [A("h_fight"), A("h_lot", mode="empty", at=1)], pause=0.5),
 b("Who wanted him gone? The full documentary is on The Fileroom now.", A("big", text="WHERE IS", text2="JIMMY HOFFA?", bg=A("h_board", mode="q"))),
]}
SHORTS = {"strawberries": s4, "bobby": s5}
if __name__ == "__main__":
    for name, s in SHORTS.items():
        d = f"/tmp/fr/hoffa-{name}"; os.makedirs(d, exist_ok=True)
        s["kind"] = "short"; print(name, sum(len(x["say"].split()) for x in s["beats"]), "words")
        json.dump(s, open(f"{d}/short.json", "w"), indent=1)
