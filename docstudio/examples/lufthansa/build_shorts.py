import json, os
A = lambda t, **k: dict(t=t, **k)
def b(say, v, cap=None, **k):
    x = {"say": say, "v": v if isinstance(v, list) else [v]}
    if cap: x["cap"] = cap
    x.update(k); return x

s1 = {"voice": "am_michael", "head": {"kicker": "JFK AIRPORT · 1978", "l1": "$5 MILLION IN CASH", "l2": "IN 64 MINUTES"}, "beats": [
 b("Three a.m., December eleventh, nineteen seventy-eight. Six men in ski masks walk into the Lufthansa cargo terminal at New York's JFK Airport.",
   [A("l_van", stop=True, crew=True), A("l_stairs", dt=4.4)], cap="3 a.m., December 11, 1978. Six men in ski masks walk into the Lufthansa cargo terminal at New York's JFK Airport."),
 b("They know the night shift. They know the vault.", [A("l_lunch", mode="enter"), A("l_vault", plan=True)]),
 b("They handcuff the workers, and force the night manager to open the vault, the one way that won't trip the alarm.",
   [A("l_lunch", mode="cuffs"), A("l_vault", open=1, walkers=True, dt=2.6)]),
 b("Inside are seventy-two cartons of untraceable cash.", A("l_cartons", n=72), cap="Inside are 72 cartons of untraceable cash."),
 b("Sixty-four minutes later, they drive away with about five million dollars, and close to a million more in jewels.",
   [A("l_van", leave=True, buick=True), A("money", value=5000000, dt=2.0)], cap="64 minutes later, they drive away with about $5 million, and close to a million more in jewels."),
 b("At the time, it was the biggest cash robbery in American history.", A("l_news", head="$5 MILLION STOLEN AT JFK", sub="BIGGEST CASH ROBBERY IN U.S. HISTORY"), pause=0.5),
 b("Almost none of the money was ever recovered. And within months, people connected to the robbery started turning up dead.",
   [A("l_vault", open=1, empty=True), A("l_board", n=8, marks=8, **{"from": 0})], pause=0.6),
 b("So who was killing them, and why? The full story is on our channel.", A("big", text="WHO WAS", text2="KILLING THEM?", bg=A("l_board", n=8, marks=8))),
]}

s2 = {"voice": "am_michael", "head": {"kicker": "THE TRUE STORY", "l1": "THE HEIST BEHIND", "l2": "GOODFELLAS"}, "beats": [
 b("In nineteen ninety, the film Goodfellas made a real gangster named Henry Hill famous.", A("l_cinema"), cap="In 1990, the film Goodfellas made a real gangster named Henry Hill famous."),
 b("But the robbery at the heart of the story was real too.", A("big", text="IT WAS", text2="REAL", bg=A("l_airport", dim=1))),
 b("In December nineteen seventy-eight, a crew working for Jimmy Burke robbed the Lufthansa cargo terminal at JFK Airport of about five million dollars in cash.",
   [A("l_bar"), A("l_van", stop=True, crew=True, dt=3.4), A("money", value=5000000, dt=6.4)], cap="In December 1978, a crew working for Jimmy Burke robbed the Lufthansa cargo terminal at JFK Airport of about $5 million in cash."),
 b("Then, according to Hill, Burke started cleaning up.", A("l_bar", table=True), pause=0.4),
 b("The man who was supposed to get rid of the getaway van was shot dead a week later.",
   [A("l_hydrant"), A("l_board", n=8, hi=0, marks=1, dt=2.6)]),
 b("The bookmaker who passed on the tip vanished. So did several of the robbers.",
   [A("l_missing", name="MARTIN KRUGMAN"), A("l_board", n=8, marks=4, **{"from": 1})]),
 b("By the summer of nineteen seventy-nine, at least eight people connected to the robbery were dead or missing.",
   A("num", value=8, caption="DEAD OR MISSING BY SUMMER 1979", bg=A("l_board", n=8, marks=8)), cap="By the summer of 1979, at least eight people connected to the robbery were dead or missing.", pause=0.5),
 b("Hill survived by becoming a government witness.", [A("l_fbi", hill=True)]),
 b("And the money? Almost none of it was ever found. Where do you think it went?", [A("l_vault", open=1, empty=True)]),
]}
for name, s in (("short1", s1), ("short2", s2)):
    d = f"/tmp/fr/lufthansa-{name}"; os.makedirs(d, exist_ok=True); json.dump(s, open(f"{d}/short.json", "w"), indent=1)
    print(name, sum(len(x["say"].split()) for x in s["beats"]), "words")
