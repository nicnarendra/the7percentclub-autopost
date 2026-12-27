# The Banco Central tunnel robbery, Fortaleza (5-7 Aug 2005): standalone Fileroom Short for 31 Dec 2026, 7 PM ET. Look: poster (fast/fortaleza.mjs, f_ scenes).
# Facts checked 21 Dec 2026: Agencia Brasil (Aug 2005: 78 m tunnel about 4 m deep, front firm selling synthetic grass about 80 m
# away, rented about 3 months, found Monday), InfoMoney (almost R$165 million, all R$50 notes, about 3.5 tonnes; lights, wooden
# supports, ventilation and air conditioning; about R$60m recovered; 119 convictions), Wikipedia (Banco Central burglary at
# Fortaleza, the biggest in Brazil's history). Money figures are given as the reported totals.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
A = lambda t, **k: dict(t=t, **k)
def b(say, v, cap=None, **k):
    x = {"say": say, "v": v if isinstance(v, list) else [v]}
    if cap: x["cap"] = cap
    x.update(k); return x

s = {"voice": "am_michael", "speed": 1.03, "head": {"kicker": "BRAZIL · 2005", "l1": "THEY DUG 78 METRES", "l2": "INTO A CENTRAL BANK"}, "beats": [
 # 27 Dec 2026: opening rewritten so the shock lands in the first sentence (under 3 s).
 b("They opened the vault and found a tunnel. This was Brazil's Central Bank in Fortaleza, on a Monday morning in 2005.",
   [A('f_vault', mode="hole")], pause=0.5),
 b("Three months earlier, a new shop had opened down the street, selling artificial grass.",
   [A("realmap", map="fz_bank", zoom=1.4, at=[960, 540], pins={"bank": "BANCO CENTRAL"}), A("photo", img="F03", tag="CENTRO, FORTALEZA", dt=1.6), A("f_shop", dt=3.4)]),
 b("Behind its door, a gang was digging.", A("f_dig")),
 b("Their tunnel ran seventy-eight metres, four metres down, under the streets.", A("f_section", mode="plain"),
   cap="Their tunnel ran 78 metres, 4 metres down, under the streets."),
 b("It had lights, wooden supports, and even air conditioning.", A("f_section", mode="detail")),
 b("One weekend in August, they broke into the vault, and carried the cash out, bag by bag.", A("f_vault", mode="break")),
 b("Almost a hundred and sixty-five million ray-ice, all in fifty-real notes. About three and a half tonnes of money.",
   [A("num", value=165, prefix="R$", suffix="M", caption="ALMOST, IN R$50 NOTES", bg=A("f_cash")), A("f_cash", at=1)],
   cap="Almost R$165 million, all in R$50 notes. About 3.5 tonnes of money."),
 b("It was the biggest bank robbery in Brazil's history.",
   [A("photo", img="F01", tag="BANCO CENTRAL DO BRASIL · FORTALEZA"), A("photo", img="F02", tag="THE SAME BUILDING", dt=2.0)]),
 b("Police tracked many of them down. Courts handed out a hundred and nineteen convictions.",
   [A("f_court"), A("f_court", at=1)], cap="Police tracked many of them down. Courts handed out 119 convictions."),
 b("But only about a third of the money came back. So where is the rest?",
   [A("f_cash", mode="empty"), A("big", text="WHERE IS", text2="THE REST?", bg=A("f_cash", mode="empty"), at=1)]),
]}
if __name__ == "__main__":
    d = "/tmp/fr/fortaleza"; os.makedirs(d, exist_ok=True)
    s["kind"] = "short"; print(sum(len(x["say"].split()) for x in s["beats"]), "words")
    try:
        from score import SC; s.update(SC.get("short", {}))
    except ImportError: pass
    json.dump(s, open(f"{d}/short.json", "w"), indent=1)
