# The Antwerp Diamond Heist, full episode (Sat 26 Dec 2026, 3 PM ET). Look: cutout (fast/diamonds.mjs, d_ scenes).
# Facts checked 22 Dec 2026: Wikipedia "Antwerp diamond heist"; Guinness World Records "Largest diamond heist";
# National Geographic (9 May 2013); People / AOL (10 Aug 2025, "Two decades ago, 5 men pulled off the largest diamond heist");
# Joshua Davis, Wired (12 Mar 2009) as cited by Wikipedia; UW security blog (13 Mar 2009); Forward (18 Apr 2003, dealer "M.").
# Sources differ on the number of boxes (109 of 189, or 123 of 160): the script says "more than a hundred".
# They differ on whose DNA was on the food: the script says "DNA from the gang", as in the Shorts.
# Notarbartolo's own story (a dealer hired him; insurance fraud; ~$20M; replica vault; key in a storeroom; hidden camera)
# is always told as HIS CLAIM. Police and experts don't accept it.
import json, os
B = []
A = lambda t, **k: dict(t=t, **k)
def b(say, v, cap=None, **k):
    x = {"say": say, "v": v if isinstance(v, list) else [v]}
    if cap: x["cap"] = cap
    x.update(k); B.append(x)
def ch(n, title, music, mood): B.append({"chapter": n, "title": title, "music": music, "mood": mood})
P = lambda img, label, **k: A("photo", img=img, label=label, **k)
AR = lambda img, tag, **k: A("archive", img=img, tag=tag, **k)
EV = lambda img, tag, **k: A("evidence", img=img, tag=tag, **k)

# ---------------- COLD OPEN ----------------
b("Two floors under the streets of Antwerp, there was a vault that everyone said could not be beaten.",
  [A("d_descend"), A("d_door", dt=3.4)], amb="wind")
b("A lock with one hundred million combinations. Sensors for heat, for light, and for movement.",
  [A("d_dial", mode="count"), A("d_sensors", at=1)], cap="A lock with 100 million combinations. Sensors for heat, for light, and for movement.")
b("On a Monday morning in February, two thousand and three, the guards opened it.", A("d_guardmon", mode="open"),
  cap="On a Monday morning in February 2003, the guards opened it.")
b("More than a hundred safe deposit boxes had been broken open.", A("d_ransack"), cap="More than 100 safe deposit boxes had been broken open.", sfx="thud")
b("Not a single alarm had gone off.", A("d_layers", mode="peel"), pause=0.6)
b("Police put the loss at around one hundred million dollars. It is still called the biggest diamond heist in history.",
  [A("num", value=100000000, prefix="$", caption="ESTIMATED LOSS", bg=A("d_ransack", mode="after")), A("archive", img="D07", tag="SAFE DEPOSIT BOXES (NOT THE ANTWERP VAULT)", at=1)],
  cap="Police put the loss at around $100 million. It is still called the biggest diamond heist in history.")
b("Within days, police had a name. Thanks to a landowner, a bag of rubbish, and a half-eaten sandwich.",
  [A("d_arrest", mode="caught"), A("d_vancamp", mode="angry", at=1), A("d_sandwich", mode="zoom", dt=4.6)])
b("But the man they caught has spent twenty years telling a very different story.", A("d_interview", mode="talk"))
b("This is the Antwerp diamond heist. And most of what was stolen has never been found.",
  A("big", text="THE ANTWERP", text2="DIAMOND HEIST", sub="ANTWERP · FEBRUARY 2003", bg=A("d_door", mode="dark")), pause=0.9)

# ---------------- CH1 ----------------
ch(1, "The Vault", "Hidden Agenda", "suspense")
b("Antwerp, in the north of Belgium.", A("realmap", map="an_europe", pins={"antwerp": "ANTWERP"}))
b("Near its grand central station, a few narrow streets make up the diamond district.",
  [A("archive", img="D09", tag="ANTWERP CENTRAL STATION"), A("realmap", map="an_district", pins={"center": "DIAMOND CENTER"}, dt=3.2)])
b("For centuries, Antwerp has been a city of diamonds. A large share of the world's rough stones is traded here.",
  [A("archive", img="D04", tag="DIAMOND SHOPS · ANTWERP · 2009"), A("d_rough", at=1)])
b("It is a business built on trust. Deals worth a fortune are still closed with a handshake.", [A("archive", img="D12", tag="THE ANTWERP DIAMOND EXCHANGE"), A("d_trade", at=1)])
b("Many of the dealers come from families that have been in the trade for generations.", A("d_trade", mode="family"))
b("Dealers carry stones in small folded paper envelopes, tucked into their pockets.", [A("d_trade", mode="paper"), A("archive", img="D10", tag="LOOSE DIAMONDS AND TWEEZERS", dt=3.0)])
b("And at night, many of them locked those stones in one place.", A("d_rows"))
b("Not in a bank, but in a vault built for the trade itself.", A("d_door"))
b("The Antwerp Diamond Center, on Schupstraat. Its vault sat two floors underground.",
  [A("archive", img="D01", tag="SCHUPSTRAAT · ANTWERP'S DIAMOND DISTRICT"), A("d_descend", at=1)])
b("To reach it, you had to get past ten layers of security.", A("d_layers"), cap="To reach it, you had to get past 10 layers of security.")
b("Guards at the front desk. Cameras watching the halls.", [A("d_guards"), A("d_guards", mode="cams", at=1)])
b("A steel door with a combination dial, numbered from zero to ninety-nine. Four numbers. A hundred million possibilities.",
  [A("d_door"), A("d_dial", mode="count", at=1)], cap="A steel door with a combination dial, numbered from 0 to 99. 4 numbers. 100 million possibilities.")
b("And a key. Not an ordinary key, but a long, two-part key, made for that one door.", A("d_key"))
b("Across the door, a magnetic field. Break it, and the alarm goes off.", A("d_magnet", mode="alarm"))
b("Heat and motion detectors. And a light sensor, in case anyone switched on a lamp in the dark.", [A("d_sensors"), A("d_tape", mode="light", at=1)])
b("A seismic sensor, to feel any drilling through the walls. And Doppler radar.", [A("d_seismic"), A("d_seismic", mode="radar", at=1)])
b("Behind all that, row after row of safe deposit boxes, each with its own key and its own combination.", A("d_rows", mode="close"))
b("People said it was as safe as a vault could be.", [A("archive", img="D15", tag="A BANK VAULT DOOR · 1967 (NOT THE ANTWERP VAULT)"), A("d_door", mode="dark", dt=1.8)], pause=0.6)
b("But one man had been studying it, almost every day, for more than two years.", A("d_office", mode="peek"), pause=0.8)

# ---------------- CH2 ----------------
ch(2, "The Merchant From Turin", "Covert Affair", "suspense")
b("His name was Leonardo Notarbartolo. He came from Turin, in the north of Italy.",
  [A("realmap", map="an_europe", route=["turin", "antwerp"], pins={"turin": "TURIN", "antwerp": "ANTWERP"}), A("d_lease", mode="arrive", at=1)])
b("By his own account, he had been a thief since he was a boy. In Antwerp, he looked like a quiet, friendly businessman.", [A("d_lease", mode="boy"), A("d_lease", mode="arrive", at=1)])
b("Around the year two thousand, he rented a small office in the Diamond Center, and said he traded diamonds.",
  [A("d_lease"), A("archive", img="D02", tag="HOVENIERSSTRAAT · THE DIAMOND DISTRICT", at=1)], cap="Around the year 2000, he rented a small office in the Diamond Center, and said he traded diamonds.")
b("His office was in the same building as the vault, at Schupstraat nine to eleven.", [A("archive", img="D01", tag="SCHUPSTRAAT · ANTWERP"), A("d_descend", at=0, dt=2.6)], cap="His office was in the same building as the vault, at Schupstraat 9-11.")
b("The office came with something useful. A safe deposit box of his own, down in the vault.", A("d_visit"))
b("So he was allowed in. The guards got to know his face.", A("d_visit", mode="in"))
b("He chatted with other dealers. He bought and sold a few stones. Nobody had a reason to doubt him.", [A("d_trade", mode="leo"), A("d_office", at=2)])
b("Police believe that all this time, he was learning the building. Its routines. Its guards. Its locks.", [A("d_guards", mode="watch"), A("d_key", mode="look", at=3)])
b("And there was a gap. At night, no guard stayed inside. The system was meant to be enough.", A("d_nightguard"))
b("He did not work alone.", A("d_crew", mode="shadow"), pause=0.5)
b("Police later named the men they believe were his crew. Italians, like him. The group became known as the School of Turin.",
  [A("d_crew"), A("big", text="THE SCHOOL", text2="OF TURIN", bg=A("d_crew", mode="shadow"), at=2)])
b("There was the one they called the Genius, an expert in alarms and electronics.", A("d_crew", mode="genius"))
b("The Monster, a big, strong man who could pick locks, fix wiring, and drive.", A("d_crew", mode="monster"))
b("Speedy, an old friend, nervous and jumpy.", A("d_crew", mode="speedy"))
b("And the King of Keys, an older man said to be able to copy almost any key.", A("d_king"))
b("Police say the first three were Elio D'Onorio, Ferdinando Finotto, and Pietro Tavano. The King of Keys has never been identified.",
  [A("d_crew", mode="names"), A("d_king", mode="unknown", at=1)])
b("Years later, Notarbartolo would claim that the gang built a copy of the vault, and practised on it.", A("d_replica"))
b("Nobody can check that. But what happened next was very real.", A("d_replica", mode="claim"), pause=0.8)

# ---------------- CH3 ----------------
ch(3, "One Weekend in February", "Night Vigil", "tense")
b("Police believe the work began days before.", A("d_lease", mode="plan"))
b("While the vault was open for business, someone loosened the screws on the magnetic plates over the door, and held them in place with tape.",
  [A("d_magnet", mode="screws"), A("d_magnet", mode="tape", at=0, dt=4.0)])
b("On the Friday, Notarbartolo went down to his box, as he often did.", A("d_visit", mode="in"))
b("Police say he sprayed the heat and motion sensor with women's hair spray.", A("d_spray"))
b("A thin, oily film. Just enough to blind it.", A("d_spray", mode="fog"))
b("On the night of Saturday, the fifteenth of February, the crew got into the building.", A("d_garage"),
  cap="On the night of Saturday, February 15, the crew got into the building.")
b("How, exactly, is still argued about. Notarbartolo has said they came over a balcony. Police believe they used the garage, and a copied key.",
  [A("d_garage", mode="balcony"), A("d_garage", mode="garage", at=2)])
b("Behind a plastic shield, they crept past the heat sensor in the hall.", A("d_shield"))
b("At the vault door, they slid an aluminium plate across the magnetic plates, so the field never broke.", A("d_magnet", mode="slide"))
b("Black tape went over the light sensor. Then they switched on the lights.", [A("d_tape", mode="light"), A("d_tape", mode="lights", at=1)])
b("Now they were standing in front of the door itself. The dial. The keyhole. And on the other side, a fortune.", A("d_door", mode="dark"))
b("The key? Notarbartolo would later say the real one was simply kept in a storeroom nearby.", A("d_key", mode="store"))
b("And the combination? He claims a tiny hidden camera had filmed it being dialled. That has never been proved.",
  [A("d_camera"), A("d_secret", at=1)])
b("The door swung open.", A("d_door", mode="open"), sfx="boom", pause=0.9)
b("For hours, the crew had the vault to themselves.", A("clock", time="11:00 PM", label="SATURDAY NIGHT · TIME ILLUSTRATIVE"))
b("Inside, it was dark and silent. No guard would come down until Monday morning.", [A("d_rows", mode="close"), A("d_nightguard", at=1)])
b("Then the gang went to work on the boxes, with a hand-cranked tool built for the job.", A("d_crank"), music="The Descent", mood="tense", story="inside the vault: the boxes are broken open one by one")
b("One by one, the boxes gave way. More than a hundred of them.", A("d_drill"), cap="One by one, the boxes gave way. More than 100 of them.")
b("Loose diamonds. Gold. Jewellery. Into the bags it all went.", A("d_loot"))
b("Some boxes held stones worth millions. Others held family jewellery, letters, and savings.", A("d_loot", mode="mix"))
b("They worked through the night. Then they carried the bags out, and drove away.", [A("clock", time="5:30 AM", label="SUNDAY, FEBRUARY 16, 2003 · TIME ILLUSTRATIVE"), A("d_drive", at=1)])
b("Not one alarm had sounded.", A("d_layers", mode="peel"), pause=0.6)
b("And down in the vault, the mess would lie in the dark for another day.", A("d_ransack", mode="after"), pause=0.9)

# ---------------- CH4 ----------------
ch(4, "Monday", "Lightless Dawn", "sad")
b("On Monday morning, the guards opened the vault.", A("d_guardmon", mode="open"))
b("The floor was covered in torn envelopes, empty trays, and broken metal.", [A("d_guardmon", mode="floor"), A("archive", img="D08", tag="A VAULT KEY (NOT THE ONE IN THE CASE)", at=0, dt=3.6)])
b("Up on the street, dealers began to gather. Word spread fast through the district.", [A("d_dealers"), A("archive", img="D05", tag="THE DIAMOND DISTRICT, ANTWERP", dt=3.4)])
b("One young dealer was having coffee with his father, when a friend told him police were outside the Diamond Center.", A("d_coffee"))
b("He ran.", A("d_run"), pause=0.4)
b("His box had been opened. Four years of work were gone.", [A("d_box", mode="find"), A("d_box", mode="empty", at=1)], cap="His box had been opened. 4 years of work were gone.")
b("He was not the only one. For some dealers, those boxes held almost everything they had.", [A("d_dealers", mode="grief"), A("d_scales", at=1)])
b("Police put the loss at around one hundred million dollars. Some said more. Notarbartolo would say far less.",
  A("d_fraud", mode="scales"), cap="Police put the loss at around $100 million. Some said more. Notarbartolo would say far less.")
b("Guinness World Records still lists it as the largest diamond heist in history.", A("big", text="LARGEST DIAMOND", text2="HEIST EVER", sub="GUINNESS WORLD RECORDS", bg=A("d_ransack", mode="after")))
b("Ten layers of security, and the thieves had beaten every one.", A("d_layers", mode="peel"), cap="10 layers of security, and the thieves had beaten every one.")
b("But they had made one mistake. And it was already lying in a wood, beside a motorway.", A("d_scatter"), pause=0.9)

# ---------------- CH5 ----------------
ch(5, "The Sandwich", "Investigations", "curious")
b("After the heist, two of the men drove south from Antwerp, toward Brussels, with a bag of rubbish from the job.",
  [A("d_drive"), A("realmap", map="an_e19", route=["antwerp", "a", "b", "c", "d", "e", "f", "g", "brussels"], pins={"antwerp": "ANTWERP", "brussels": "BRUSSELS"}, at=1)])
b("Police believe it was Notarbartolo and Speedy. And Speedy, it seems, panicked.", A("d_crew", mode="speedy"))
b("They pulled off the motorway, onto a quiet road, and scattered the rubbish among the trees.", A("d_scatter"))
b("The land belonged to a man named August Van Camp. And he was sick of people dumping trash there.", [A("d_vancamp"), A("d_vancamp", mode="angry", at=1)])
b("So when he found papers all through his woods, he called the police.", A("d_phone"))
b("It sounded like an ordinary call about litter. It would break the case open.", A("d_phone"))
b("Officers searched the ground, and bagged every scrap.", A("d_search"))
b("Envelopes from the Diamond Center. Security videotapes.", [A("d_mud"), A("d_search", mode="tapes", at=1)])
b("Paperwork with Notarbartolo's name on it.", A("d_puzzle", mode="name"))
b("And a business card, with an address and a phone number that led police to another member of the crew.", A("d_puzzle", mode="card"))
b("And a half-eaten salami sandwich.", A("d_sandwich", mode="zoom"), sfx="thud", pause=0.5)
b("Tests on the food would later turn up DNA from the gang.", A("d_dna"))
b("On February the twenty-first, five days after the heist, Notarbartolo walked back into the Diamond Center.",
  [A("archive", img="D03", tag="THE DIAMOND DISTRICT · ANTWERP"), A("d_arrest", mode="walk", at=1)], cap="On February 21, five days after the heist, Notarbartolo walked back into the Diamond Center.",
  music="Dark Walk", mood="tense", story="the police close in and arrest him")
b("The police were waiting for him.", A("d_arrest", mode="caught"), sfx="thud", pause=0.5)
b("He said nothing about where the diamonds were.", A("d_interrog"))
b("Detectives now had the office, the box, the rubbish, and the sandwich. Piece by piece, the case came together.", A("list", title="THE CASE", items=["THE OFFICE", "THE BOX", "THE RUBBISH", "THE SANDWICH"], bg=A("d_search")))
b("But the court would not need the diamonds to convict him.", A("d_interrog", mode="file"), pause=0.8)

# ---------------- CH6 ----------------
ch(6, "His Side of the Story", "Oppressive Gloom", "dark")
b("Newspapers called it the heist of the century.", A("big", text="THE HEIST", text2="OF THE CENTURY", bg=A("d_door", mode="dark")))
b("The case was heard in Antwerp. The evidence was mostly circumstantial. But it was enough.", [A("d_interrog", mode="file"), A("d_court", mode="ten", at=2)])
b("Notarbartolo got ten years in prison.", A("d_court", mode="ten"), cap="Notarbartolo got 10 years in prison.", sfx="thud")
b("The Genius, the Monster, and Speedy got five years each.", A("d_court", mode="five"), cap="The Genius, the Monster, and Speedy got 5 years each.")
b("The King of Keys was never caught.", A("d_court", mode="unknown"))
b("It took years to catch up with the others. In two thousand seven, Finotto was arrested in Italy, and D'Onorio was sent to Belgium.", [A("d_airport", mode="cuffs"), A("realmap", map="an_europe", route=["turin", "antwerp"], pins={"turin": "TURIN", "antwerp": "ANTWERP"}, at=1)], cap="It took years to catch up with the others. In 2007, Finotto was arrested in Italy, and D'Onorio was sent to Belgium.")
b("And the diamonds? Most of them were never recovered.", A("d_gone", mode="after"), pause=0.6)
b("In two thousand nine, out on parole, Notarbartolo told his side of the story, to the journalist Joshua Davis, for Wired magazine.",
  A("d_interview"), cap="In 2009, out on parole, Notarbartolo told his side of the story, to the journalist Joshua Davis, for Wired magazine.",
  music="Crypto", mood="curious", story="his own version of the heist, which police don't accept")
b("He said a diamond dealer had hired him. That the whole heist was an insurance scam.", A("d_fraud"))
b("And that the vault held far less than claimed. About twenty million dollars, he said.", A("d_fraud", mode="scales"), cap="And that the vault held far less than claimed. About $20 million, he said.")
b("Investigators found no evidence for his story. Experts don't find it believable.", A("d_fraud", mode="stamp"))
b("His parole came with a condition. Pay back the victims. He never did.", A("d_cell", mode="letter"))
b("In two thousand thirteen, he was arrested again, at Charles de Gaulle airport in Paris, on his way back to Turin.",
  [A("archive", img="D14", tag="CHARLES DE GAULLE AIRPORT, PARIS"), A("d_airport", dt=2.6), A("realmap", map="an_europe", route=["paris", "turin"], pins={"paris": "PARIS", "turin": "TURIN"}, dt=5.4)],
  cap="In 2013, he was arrested again, at Charles de Gaulle airport in Paris, on his way back to Turin.")
b("He went back to prison, and was released in two thousand seventeen.", [A("d_cell"), A("calendar", **{"from": 2013}, to=2017, head="NOTARBARTOLO", caption="BACK IN PRISON", dt=2.0)],
  cap="He went back to prison, and was released in 2017.")
b("In twenty twenty-five, he appeared in a Netflix documentary about the heist. Still telling his version.", A("d_interview", mode="screen"),
  cap="In 2025, he appeared in a Netflix documentary about the heist. Still telling his version.")
b("The heist has since inspired a book, a television series, and that film.", A("d_interview", mode="books"))
b("At the time, he was said to be living quietly, near Turin.", A("d_home"), pause=0.8)

# ---------------- CH7 ----------------
ch(7, "Where Are the Diamonds?", "Long Note Four", "reflective")
b("So where did the diamonds go?", A("d_where"), pause=0.4)
b("More than twenty years later, the biggest questions are still open.", A("list", title="STILL OPEN", items=["WHERE ARE THE DIAMONDS?", "WHO WAS THE KING OF KEYS?", "HOW DID THEY GET THE COMBINATION?"], bg=A("d_door", mode="dark")), cap="More than 20 years later, the biggest questions are still open.")
b("Once a stone leaves its paper envelope, it is very hard to trace.", A("d_where", mode="papers"))
b("Some may have been cut again, and sold. Some may still be hidden. Nobody outside that crew knows for sure.", [A("d_where", mode="cut"), A("archive", img="D13", tag="A DIAMOND CUTTER AT WORK · 1964 (NOT LINKED TO THE CASE)", dt=1.5), A("d_where", mode="hidden", at=1)])
b("And the King of Keys has never been named.", A("d_king", mode="unknown"), pause=0.6)
b("And Notarbartolo has never led anyone to them.", A("d_interview", mode="talk"))
b("Back in Antwerp, the trade went on. The deals, the handshakes, the stones in their paper envelopes.",
  [A("archive", img="D06", tag="PELIKAANSTRAAT, BY THE DIAMOND DISTRICT · 2016"), A("d_trade", at=1)])
b("But for the dealers who went down into that vault on a Monday in two thousand three, it was never a clever story.",
  A("d_box", mode="empty"), cap="But for the dealers who went down into that vault on a Monday in 2003, it was never a clever story.")
b("It was years of work, gone in a single weekend.", A("d_gone", mode="years"), pause=1.0)
b("Most of them never got their stones back.", A("d_dealers", mode="grief"))
b("So what do you think? A perfect crime undone by a sandwich, or an inside job? Tell us in the comments. And for more cases like this, subscribe to The Fileroom.",
  [A("d_sandwich", mode="tease"), A("end", status="CASE STATUS: MOST OF THE DIAMONDS NEVER FOUND", at=2)])

ep = {"voice": "am_michael", "beats": B, "intro_music": "Gathering Darkness", "intro_mood": "suspense", "drone_chapters": [4]}
if __name__ == "__main__":
    os.makedirs("/tmp/fr/antwerp-diamond-heist", exist_ok=True); json.dump(ep, open("/tmp/fr/antwerp-diamond-heist/episode.json", "w"), indent=1)
    words = sum(len(x["say"].split()) for x in B if "say" in x); print(len(B), "beats", words, "words ~", round(words / 140, 1), "min")
    from collections import Counter
    print(Counter(v["t"] for x in B for v in x.get("v", [])).most_common())
