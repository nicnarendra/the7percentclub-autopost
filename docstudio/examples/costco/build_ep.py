# The Boring Rich Club long video: Costco's $1.50 hot dog (proposed Tue 29 Dec 2026, 3 PM ET). Look: sketch (fast/costco.mjs, c_ scenes).
# Script: plans/scripts/scripts-us-2026-12-23-costco-hotdog-long.md (figures checked 23 Dec 2026; sources listed there).
# The 2018 quote is Jelinek's own recollection (425Business); the year of the conversation differs between sources, so no year is given.
# Markup caps (14% / 15%) are "reported" (Motley Fool), not a Costco figure.
import json, os
B = []
A = lambda t, **k: dict(t=t, **k)
def b(say, v, cap=None, **k):
    if "Sinegal" in say: cap = cap or say; say = say.replace("Sinegal", "Sinnegal")  # Kokoro says "Sigh-ngal" otherwise; captions keep the real spelling
    x = {"say": say, "v": v if isinstance(v, list) else [v]}
    if cap: x["cap"] = cap
    x.update(k); B.append(x)
def ch(n, title, music, mood): B.append({"chapter": n, "title": title, "music": music, "mood": mood})

# ---------------- COLD OPEN ----------------
b('"If you raise the effing hot dog, I will kill you."', A("c_office", mode="threat"), sfx="thud")
b("That's what Costco's co-founder, Jim Sinegal, told the man running his company.", A("c_office", mode="intro"))
b("The man was Craig Jelinek, and he had come with bad news.", A("c_office", mode="enter"))
b('"Jim, we can\'t sell this hot dog for a buck fifty," he said. "We are losing our rear ends."', A("c_office", mode="warn"),
  cap='"Jim, we can\'t sell this hot dog for $1.50," he said. "We are losing our rear ends."')
b('Sinegal didn\'t budge. "Figure it out."', A("c_office", mode="figure"), pause=0.8)
b("Jelinek told that story in twenty eighteen, and the business magazine that printed it calls it its most viral story ever.",
  A("c_office", mode="magazine"), cap="Jelinek told that story in 2018, and the business magazine that printed it calls it its most viral story ever.")
b("Today, the hot dog and soda still cost a dollar fifty.", A("c_combo", mode="price"), cap="Today, the hot dog and soda still cost $1.50.")
b("In fiscal twenty twenty-five alone, Costco sold more than two hundred forty-five million of them.",
  A("num", value=245000000, caption="HOT DOG COMBOS SOLD · FISCAL 2025", bg=A("c_combo", mode="pile")), cap="In fiscal 2025 alone, Costco sold more than 245 million of them.")
b("So why would one of the most successful retailers on Earth fight this hard for a price its own CEO said was losing money?",
  A("c_combo", mode="question"))
b("Because the hot dog was never the product. You are.", [A("c_combo", mode="bait"), A("c_door", mode="you", at=1)], sfx="boom", pause=0.8)
b("And once you see how this works, you'll never walk into a Costco the same way again.",
  A("big", text="THE $1.50", text2="HOT DOG TRICK", sub="THE BORING RICH CLUB", bg=A("c_door", mode="walk")), pause=0.9)

# ---------------- CH1 ----------------
ch(1, "The Leftover Olympic Carts", "Pamgaea", "warm")
b("The story starts in San Diego in the nineteen eighties, at Price Club, the warehouse store that later merged with Costco.",
  [A("realmap", map="brc_socal", pins={"sandiego": "SAN DIEGO"}), A("c_door", mode="priceclub", at=0, dt=3.4)],
  cap="The story starts in San Diego in the 1980s, at Price Club, the warehouse store that later merged with Costco.")
b("Hot dog vendors kept calling, asking to sell outside the store.", A("c_calls"))
b("The founders had a better idea: sell them ourselves.", A("c_calls", mode="idea"))
b("They bought hot dog carts left over from the nineteen eighty-four Los Angeles Olympics.",
  [A("realmap", map="brc_socal", route=["la", "sandiego"], pins={"la": "LOS ANGELES · 1984 GAMES", "sandiego": "SAN DIEGO"}), A("c_cart", mode="haul", dt=3.0)],
  cap="They bought hot dog carts left over from the 1984 Los Angeles Olympics.")
b("They filled them with Hebrew National franks and set one price: a dollar fifty, with a soda.",
  [A("c_cart", mode="grill"), A("c_combo", mode="first", at=1)], cap="They filled them with Hebrew National franks and set one price: $1.50, with a soda.")
b("Back then, a dollar fifty was an ordinary price.", A("c_cpi", mode="then"), cap="Back then, $1.50 was an ordinary price.")
b("By the government's consumer price index, a dollar fifty in nineteen eighty-five is worth close to four dollars seventy today.",
  A("c_cpi", mode="cpi"), cap="By the government's consumer price index, $1.50 in 1985 is worth close to $4.70 today.")
b("Gas, rent, college and movie tickets all climbed.", A("c_cpi", mode="climb"))
b("The hot dog stayed exactly where it was.", A("c_cpi", mode="stay"))
b("And over the years, that frozen price turned into something worth far more than a snack.",
  A("calendar", **{"from": 1985}, to=2026, head="HOT DOG + SODA", caption="STILL $1.50"))
b("It turned into a promise. And promises are expensive to keep.", A("c_promise"), pause=0.9)

# ---------------- CH2 ----------------
ch(2, "The Promise", "Sneaky Snitch", "curious")
b("In two thousand nine, a Seattle Times reporter asked Sinegal what would happen if Costco ever raised the price.",
  [A("realmap", map="brc_usa", pins={"seattle": "SEATTLE"}), A("c_reporter", dt=2.6)],
  cap="In 2009, a Seattle Times reporter asked Sinegal what would happen if Costco ever raised the price.")
b('His answer: "That I\'m dead."', A("c_reporter", mode="dead"), sfx="thud", pause=0.7)
b("He understood something most companies forget.", A("c_memory", mode="think"))
b("Shoppers can't remember what a TV should cost, or a tire, or a pack of salmon.", A("c_memory", mode="forget"))
b("But everybody remembers the hot dog.", A("c_memory", mode="remember"))
b("If it holds at a dollar fifty, they assume everything else in the building is a fair deal too.", A("c_memory", mode="halo"),
  cap="If it holds at $1.50, they assume everything else in the building is a fair deal too.")
b("One price sets the tone for nearly four thousand others.", A("c_memory", mode="grid"), cap="One price sets the tone for nearly 4,000 others.")
b("Every leader since has made the same pledge.", A("c_pledge", mode="relay"))
b('In twenty twenty-four, finance chief Gary Millerchip told investors: "The dollar fifty hot dog price is safe."',
  A("c_pledge", mode="investors"), cap='In 2024, finance chief Gary Millerchip told investors: "The $1.50 hot dog price is safe."')
b('In March twenty twenty-six, CEO Ron Vachris ate a hot dog on Costco\'s Instagram and said, "The hot dog price will not change as long as I\'m around."',
  A("c_pledge", mode="phone"), cap='In March 2026, CEO Ron Vachris ate a hot dog on Costco\'s Instagram and said, "The hot dog price will not change as long as I\'m around."')
b("That clip pulled millions of views within hours.", A("c_pledge", mode="views"))
b("But beef, buns and soda don't care about promises.", A("c_costs"))
b('So when Sinegal said "figure it out," Costco had to get creative.', A("c_office", mode="figure2"), pause=0.8)

# ---------------- CH3 ----------------
ch(3, "Figure It Out", "Funky Chunk", "playful")
b("First, Costco stopped buying hot dogs and started making them.", A("c_plant", mode="line"))
b("In two thousand eight it dropped Hebrew National for its own Kirkland Signature frank.", A("c_plant", mode="switch"),
  cap="In 2008 it dropped Hebrew National for its own Kirkland Signature frank.")
b("Its meat plant in Tracy, California began making hot dogs in twenty eleven.",
  [A("realmap", map="brc_usa", pins={"tracy": "TRACY, CA · 2011"}), A("c_plant", mode="line", dt=2.4)], cap="Its meat plant in Tracy, California began making hot dogs in 2011.")
b("A second plant opened in Morris, Illinois in twenty eighteen.",
  A("realmap", map="brc_usa", pins={"tracy": "TRACY, CA · 2011", "morris": "MORRIS, IL · 2018"}), cap="A second plant opened in Morris, Illinois in 2018.")
b("Cut out the middleman, and you keep his profit.", A("c_plant", mode="middleman"))
b("Second, the soda.", A("c_soda", mode="cup"))
b("In twenty thirteen, Costco switched its food courts from Coca-Cola to Pepsi to save money on the combo.", A("c_soda", mode="pepsi"),
  cap="In 2013, Costco switched its food courts from Coca-Cola to Pepsi to save money on the combo.")
b("That was Jelinek's way of figuring it out.", A("c_soda", mode="craig"))
b("Twelve years later, in twenty twenty-five, Coke came back.", A("c_soda", mode="coke"), cap="12 years later, in 2025, Coke came back.")
b("Third, Costco kept the plate generous: a quarter-pound, all-beef frank and a twenty-ounce drink.", A("c_plate"),
  cap="Third, Costco kept the plate generous: a quarter-pound, all-beef frank and a 20-ounce drink.")
b("None of these moves is big on its own.", A("c_moves", mode="small"))
b("Together, they let Costco hold the price for forty years without raising it once.", A("c_moves", mode="stack"),
  cap="Together, they let Costco hold the price for 40 years without raising it once.")
b("And then Costco ran the same play again, this time with a chicken.", A("c_chicken", mode="reveal"), pause=0.8)

# ---------------- CH4 ----------------
ch(4, "The $4.99 Chicken", "Wallpaper", "playful")
b("Costco's rotisserie chicken has cost four ninety-nine since two thousand nine.", A("c_chicken", mode="oven"),
  cap="Costco's rotisserie chicken has cost $4.99 since 2009.")
b("When rivals raised theirs to five ninety-nine, Costco held its price.", A("c_chicken", mode="rivals"), cap="When rivals raised theirs to $5.99, Costco held its price.")
b("In twenty fifteen, then finance chief Richard Galanti said Costco was willing to give up thirty to forty million dollars a year in margin to keep it there.",
  A("c_chicken", mode="cfo"), cap="In 2015, then finance chief Richard Galanti said Costco was willing to give up $30 to $40 million a year in margin to keep it there.")
b("Then it went further.", A("c_chicken", mode="further"))
b("It built its own poultry complex in Fremont, Nebraska, for about four hundred fifty million dollars.",
  [A("realmap", map="brc_fremont", pins={"fremont": "FREMONT, NEBRASKA", "omaha": "OMAHA"}), A("c_chicken", mode="plant", dt=3.0)],
  cap="It built its own poultry complex in Fremont, Nebraska, for about $450 million.")
b("Nearly four hundred thousand square feet and about nine hundred fifty workers, built for around a hundred million chickens a year.",
  A("c_chicken", mode="plant2"), cap="Nearly 400,000 square feet and about 950 workers, built for around 100 million chickens a year.")
b("In fiscal twenty twenty-five, Costco sold more than one hundred fifty-seven million rotisserie chickens.",
  A("num", value=157000000, caption="ROTISSERIE CHICKENS SOLD · FISCAL 2025", bg=A("c_chicken", mode="oven")),
  cap="In fiscal 2025, Costco sold more than 157 million rotisserie chickens.")
b("Now look where it puts them.", A("c_aisle", mode="plan"), music="Covert Affair", mood="suspense", story="the walk to the back of the store", sfx="boom")
b("Not by the door. At the back of the store.", A("c_aisle", mode="plan2"))
b("To reach a five-dollar chicken, you walk past TVs, patio sets and a mountain of paper towels.", A("c_aisle", mode="walk"),
  cap="To reach a $5 chicken, you walk past TVs, patio sets and a mountain of paper towels.")
b("You came for dinner. You leave with a cart.", [A("c_aisle", mode="dinner"), A("c_aisle", mode="cart", at=1)])
b("That's the oldest trick in retail: the loss leader, a cheap thing that brings you in so you buy the things that aren't cheap.", A("c_seesaw"))
b("But Costco's version has a twist. Its biggest profit doesn't come from your cart at all.", [A("c_seesaw", mode="twist"), A("c_coins", mode="cart", at=1)], pause=0.9)

# ---------------- CH5 ----------------
ch(5, "The Real Product", "Deliberate Thought", "curious")
b("In its latest fiscal year, which ended in August twenty twenty-six, Costco sold about two hundred ninety-seven billion dollars of goods.",
  A("num", value=297, prefix="$", suffix="B", caption="COSTCO NET SALES · FISCAL 2026", bg=A("c_coins", mode="trucks")),
  cap="In its latest fiscal year, which ended in August 2026, Costco sold about $297 billion of goods.")
b("Across the whole store, it keeps only about eleven cents of every sales dollar before paying its costs.", A("c_coins", mode="margin"),
  cap="Across the whole store, it keeps only about 11 cents of every sales dollar before paying its costs.")
b("Costco is reported to cap markups at about fourteen percent on brand names and fifteen percent on its own Kirkland label.", A("c_coins", mode="markup"),
  cap="Costco is reported to cap markups at about 14% on brand names and 15% on its own Kirkland label.")
b("So where does the money come from?", A("c_fees", mode="ask"))
b("Membership fees: five point nine billion dollars of them that year.", A("c_fees", mode="vault"), cap="Membership fees: $5.9 billion of them that year.", sfx="thud")
b("Costco's entire net income was nine point two billion dollars.", A("c_fees", mode="income"), cap="Costco's entire net income was $9.2 billion.")
b("So fees alone equal nearly two thirds of its profit.", A("c_fees", mode="pie"))
b("More than eighty-four million paid members pay just to walk through the door.", A("c_fees", mode="members"), cap="More than 84 million paid members pay just to walk through the door.")
b("In the US and Canada, ninety-two point three percent of them renew.", A("c_fees", mode="renew"), cap="In the US and Canada, 92.3% of them renew.")
b("That's why the hot dog matters.", A("c_combo", mode="glow"))
b("It isn't there to make money. It's there to make a sixty-five dollar fee feel like a bargain.", A("c_combo", mode="scale"),
  cap="It isn't there to make money. It's there to make a $65 fee feel like a bargain.")
b("In twenty twenty-four, Costco food courts started asking for a membership card.", A("c_door", mode="court"),
  cap="In 2024, Costco food courts started asking for a membership card.")
b("The dollar-fifty hot dog stopped being a deal for anyone who walks in. It became a perk you pay for.", [A("c_door", mode="court2"), A("c_door", mode="perk", at=1)],
  cap="The $1.50 hot dog stopped being a deal for anyone who walks in. It became a perk you pay for.")
b("Which leaves the only question that matters for your wallet: is the fee worth it for you?", A("c_math", mode="question"), pause=0.9)

# ---------------- CH6 ----------------
ch(6, "Your Move", "Inspired", "hopeful")
b("Here's the boring math.", A("c_math", mode="open"))
b("A Gold Star membership is sixty-five dollars a year. Executive is one hundred thirty.", A("c_math", mode="cards"),
  cap="A Gold Star membership is $65 a year. Executive is $130.")
b("Executive pays two percent back on qualified purchases, up to one thousand two hundred fifty dollars a year.", A("c_math", mode="back"),
  cap="Executive pays 2% back on qualified purchases, up to $1,250 a year.")
b("The extra sixty-five dollars only pays for itself if you spend more than three thousand two hundred fifty dollars a year at Costco.", A("c_math", mode="break"),
  cap="The extra $65 only pays for itself if you spend more than $3,250 a year at Costco.")
b("That's about sixty-two dollars a week.", A("c_math", mode="week"), cap="That's about $62 a week.")
b("Under that, the basic card wins. Over it, the upgrade pays you.", A("c_math", mode="verdict"))
b("Now flip it around. Costco's real bet is the walk to the back of the store.", A("c_aisle", mode="plan3"))
b("The fee is the price of entry. The impulse buys are the price of the walk.", [A("c_door", mode="entry"), A("c_aisle", mode="impulse", at=1)])
b("So shop it the way Costco runs it: with a list, a number, and the discipline to walk past everything that isn't on it.", A("c_list"))
b("Costco made one rule and kept it for forty years.", A("c_rule", mode="case"), cap="Costco made one rule and kept it for 40 years.")
b("You can keep one rule with your money too.", A("c_rule", mode="yours"), pause=0.6)
b("So here's my question: would you still pay sixty-five dollars a year if the hot dog were the only reason? Tell me in the comments.",
  A("c_rule", mode="ask"), cap="So here's my question: would you still pay $65 a year if the hot dog were the only reason? Tell me in the comments.")
b("I'm The Boring Rich Club. Subscribe for more boring money moves that quietly make you rich.", A("end"))

# ---------------- REAL PHOTOS (free-licence Wikimedia Commons, photos.json; credits in the description) ----------------
WHAT = {x["id"]: x["what"] for x in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "photos.json")))["photos"]}
P = lambda img, **k: A("photo", img=img, label=WHAT[img].upper(), **k)
def ph(key, how):  # how(old visuals) -> new visuals; key is a unique piece of the line
    m = [x for x in B if key in x.get("say", "")]; assert len(m) == 1, key; m[0]["v"] = how(m[0]["v"])
def keep(o, **k): return {**{a: b for a, b in o.items() if a not in ("at", "dt")}, **k}
ph("Costco's co-founder", lambda v: [P("C01", kb=[1.0, 1.06, [0, 80], [0, 74]]), keep(v[0], dt=2.6)])
ph("The man was Craig", lambda v: [P("C02"), keep(v[0], dt=2.0)])
ph("Today, the hot dog and soda", lambda v: [P("C05"), keep(v[0], dt=1.8)])
ph("They bought hot dog carts", lambda v: [v[0], P("C08", dt=2.4), keep(v[1], dt=3.9)])
ph("never walk into a Costco", lambda v: [P("C23"), keep(v[0], dt=2.6)])
ph("But everybody remembers", lambda v: [P("C06", focus=[0.5, 0.3, 0.12])])
ph("nearly four thousand others", lambda v: [v[0], P("C18", dt=1.8)])
ph("Every leader since", lambda v: [P("C03")])
ph("Gary Millerchip", lambda v: [P("C25"), keep(v[0], at=1)])
ph("switched its food courts", lambda v: [v[0], P("C12", dt=3.8)])
ph("Coke came back", lambda v: [v[0], P("C13", dt=1.8)])
ph("kept the plate generous", lambda v: [P("C10"), keep(v[0], at=1)])
ph("you walk past TVs", lambda v: [v[0], P("C17", dt=3.4)])
ph("You came for dinner", lambda v: [v[0], P("C20", at=1)])
ph("two hundred ninety-seven billion", lambda v: [v[0], P("C24", dt=4.5)])
ph("eighty-four million paid", lambda v: [v[0], P("C22", dt=2.4)])
ph("That's why the hot dog matters", lambda v: [P("C26")])
ph("started asking for a membership", lambda v: [P("C15"), keep(v[0], dt=2.4)])
ph("stopped being a deal", lambda v: [v[0], P("C16", at=1)])
ph("Now flip it around", lambda v: [P("C19"), keep(v[0], at=1)])
ph("with a list, a number", lambda v: [v[0], P("C21", dt=4.6)])
USED_PHOTOS = sorted({v["img"] for x in B for v in x.get("v", []) if v["t"] == "photo"})

ep = {"voice": "am_michael", "speed": 1.0, "beats": B, "intro_music": "Movement Proposition", "intro_mood": "curious"}
if __name__ == "__main__":
    os.makedirs("/tmp/fr/costco-hotdog", exist_ok=True); json.dump(ep, open("/tmp/fr/costco-hotdog/episode.json", "w"), indent=1)
    words = sum(len(x["say"].split()) for x in B if "say" in x); print(len(B), "beats", words, "words ~", round(words / 150, 1), "min")
    from collections import Counter
    print(Counter(v["t"] for x in B for v in x.get("v", [])).most_common())
