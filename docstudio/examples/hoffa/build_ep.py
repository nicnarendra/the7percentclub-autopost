# Jimmy Hoffa: The Man Who Vanished From a Parking Lot. Full episode (Sun 3 Jan 2027, 3 PM ET). Look: sketch (fast/hoffa.mjs, h_ scenes).
# Facts checked 30 Dec 2026:
#  AP chronology (Spectrum News, 21 Jul 2022); CBS Detroit (30 Jul 2025, 50 years); NPR (30 Jul 2025); Detroit Historical Society,
#  Encyclopedia of Detroit "Hoffa, Jimmy"; Indiana Historical Bureau marker "James R. 'Jimmy' Hoffa" (in.gov); PBS American Experience
#  "RFK: James R. 'Jimmy' Hoffa"; Biography.com (2019, 2020); Wikipedia "Jimmy Hoffa" (dates of convictions, Lewisburg, commutation,
#  witnesses in the lot, phone call to Josephine, the Mercury and the dogs); Fox News (18 Jul 2026, family letter to FBI Director Patel);
#  WHMI/Fox (30 Jul 2026: FBI says the case "remains ongoing and active").
# Membership figures differ (1.3 to 2 million): the script says "well over a million". The sentence was 13 years in total (PBS, Biography).
# Theories are told as claims, with who made them and when. The 2001 hair match is "reported" (The Detroit News; the FBI never announced it).
# No one has ever been charged. No violence detail. O'Brien denied any role until his death in 2020.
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
b("On a Wednesday afternoon in July, nineteen seventy-five, a woman in Lake Orion, Michigan, picked up the phone.",
  [A("h_kitchen"), A("h_phone", mode="wife", dt=3.6)], cap="On a Wednesday afternoon in July 1975, a woman in Lake Orion, Michigan, picked up the phone.", amb="wind")
b("It was her husband. He was calling from a pay phone outside a restaurant.", A("h_phone", mode="split"))
b("The men he had driven out to meet had not shown up, he said. He would be home by four, to grill steaks for dinner.",
  [A("h_lot", mode="wait"), A("h_kitchen", mode="steaks", at=1)], cap="The men he had driven out to meet had not shown up, he said. He would be home by 4, to grill steaks for dinner.")
b("Four o'clock came. Then five. Then night.", A("h_kitchen", mode="wait"), pause=0.6)
b("Her husband was Jimmy Hoffa. For fourteen years, the most powerful union boss in America.",
  [A("archive", img="H01", tag="JIMMY HOFFA · 1965"), A("h_rise", mode="trucks", dt=3.0)], cap="Her husband was Jimmy Hoffa. For 14 years, the most powerful union boss in America.")
b("The next morning, his car was still sitting in the parking lot.", A("h_lot", mode="morning"), sfx="thud")
b("More than two hundred FBI agents would work the case. Dogs, diggers, informants, and confessions.",
  [A("h_agents"), A("h_dig", mode="farm", at=1)], cap="More than 200 FBI agents would work the case. Dogs, diggers, informants, and confessions.")
b("Fifty-one years later, there is still no body. And no one has ever been charged.",
  A("num", value=51, suffix=" YEARS", caption="NO BODY · NO CHARGES", bg=A("h_lot", mode="empty")), cap="51 years later, there is still no body. And no one has ever been charged.")
b("This is the disappearance of Jimmy Hoffa.", A("big", text="WHERE IS", text2="JIMMY HOFFA?", sub="DETROIT · JULY 30, 1975", bg=A("h_lot", mode="empty")), pause=1.0)

# ---------------- CH1 ----------------
ch(1, "The Kid on the Loading Dock", "Crypto", "curious")
b("James Riddle Hoffa was born on Valentine's Day, nineteen thirteen, in Brazil, Indiana. A coal-mining town.",
  [A("realmap", map="hf_usa", pins={"brazil": "BRAZIL, INDIANA"}), A("h_warehouse", mode="town", dt=3.4)], cap="James Riddle Hoffa was born on Valentine's Day, 1913, in Brazil, Indiana. A coal-mining town.")
b("His father died when he was seven.", A("h_warehouse", mode="boy"), pause=0.4)
b("A few years later, the family moved to the west side of Detroit.",
  A("realmap", map="hf_usa", route=["brazil", "detroit"], pins={"brazil": "BRAZIL", "detroit": "DETROIT"}))
b("Jimmy left school and found work on the loading dock of a Kroger grocery warehouse. Long hours, and low pay.",
  [A("h_warehouse", mode="load"), A("h_warehouse", mode="boss", at=1)])
b("In April, nineteen thirty-one, a truckload of fresh strawberries arrived.", A("h_warehouse", mode="berries"),
  cap="In April 1931, a truckload of fresh strawberries arrived.")
b("Strawberries don't wait. And Jimmy, who was eighteen, knew it.", A("h_warehouse", mode="berries"), cap="Strawberries don't wait. And Jimmy, who was 18, knew it.")
b("He and the other workers refused to unload them, until the company would talk.", A("h_warehouse", mode="strike"))
b("The company gave in.", A("h_warehouse", mode="deal"), sfx="thud", pause=0.5)
b("He later said he joined the labor movement at Kroger's. And he never really left it.", A("h_warehouse", mode="dock"))
b("He joined the Teamsters, the truck drivers' union, and he rose fast.", A("h_rise", mode="trucks"))
b("He was tough, tireless, and he never forgot a favour. Or a grudge.", [A("h_rise", mode="hall"), A("h_rise", mode="trucks", at=1)])
b("Along the way, he married Josephine, a young woman he met on a picket line.", A("h_kitchen", mode="wed"))
b("They had two children, Barbara and James.", [A("archive", img="H03", tag="JIMMY HOFFA WITH HIS SON JAMES P. HOFFA · 1965"), A("h_kitchen", mode="kids", dt=2.6)])
b("In nineteen fifty-seven, Jimmy Hoffa was elected president of the whole union.", [A("h_rise", mode="convention"), A("calendar", **{"from": 1952}, to=1957, head="JIMMY HOFFA", caption="TEAMSTERS PRESIDENT", at=1)],
  cap="In 1957, Jimmy Hoffa was elected president of the whole union.")
b("The Teamsters had well over a million members. Drivers, warehouse men, dock workers, all across the country.",
  [A("h_union"), A("h_rise", mode="members", at=1)], cap="The Teamsters had well over a million members. Drivers, warehouse men, dock workers, all across the country.")
b("Under Hoffa, the Teamsters grew into the largest union in the United States.", [A("archive", img="L6", tag="HOFFA AT A BARGAINING SESSION WITH TRUCK OPERATORS · 1967"), A("h_union", dt=3.0)])
b("In nineteen sixty-four, he negotiated a national contract that covered more than four hundred and fifty thousand truck drivers.",
  [A("archive", img="L3", tag="JIMMY HOFFA AT A PRESS CONFERENCE · 1963"), A("h_rise", mode="contract", dt=3.0)], cap="In 1964, he negotiated a national contract that covered more than 450,000 truck drivers.")
b("To many of his members, he was a hero. He won them better pay, and they loved him for it.", A("h_rise", mode="hall"))
b("But to one young lawyer in Washington, he was something else entirely.", [A("archive", img="L1", tag="HOFFA AT THE SENATE RACKETS COMMITTEE · 1957"), A("h_rfk", mode="shadow", dt=3.4)], pause=0.8)

# ---------------- CH2 ----------------
ch(2, "Bobby and Jimmy", "Dark Walk", "tense")
b("His name was Robert Kennedy. The younger brother of a senator named John.", A("h_rfk", mode="bobby"))
b("In nineteen fifty-seven, Bobby Kennedy was the chief lawyer for a Senate committee investigating crime in the labor unions.",
  [A("realmap", map="hf_usa", pins={"washington": "WASHINGTON, D.C."}), A("h_rfk", mode="face", dt=3.4)], cap="In 1957, Bobby Kennedy was the chief lawyer for a Senate committee investigating crime in the labor unions.")
b("The newspapers called it the Rackets Committee. And its biggest target was the Teamsters.", [A("archive", img="L1", tag="\"HOFFA ON TRIAL AT SENATE RACKET COM.\" · AUG. 1957"), A("h_rfk", mode="face", dt=3.0)])
b("Hoffa sat in front of the cameras for hours, and gave away almost nothing.", [A("archive", img="L2", tag="HOFFA FACES REPORTERS AFTER A HEARING · 1963"), A("h_rfk", mode="stare", at=1)])
b("Their clashes were shown on television, across the country.", [A("archive", img="L5", tag="HOFFA SWORN IN BEFORE A SENATE COMMITTEE · 1961"), A("h_tv", mode="hearing", dt=2.6)])
b("The two men hated each other. Kennedy said he saw evil in Hoffa. Hoffa called Kennedy a spoiled young brat.", A("h_rfk", mode="clash"))
b("Hoffa later admitted he enjoyed getting under Kennedy's skin.", A("h_rfk", mode="grin"))
b("When John Kennedy became president, Bobby became attorney general. And he kept going after Hoffa.", [A("h_rfk", mode="ag"), A("h_files", mode="stack", at=1)])
b("In March, nineteen sixty-four, a jury in Tennessee found Hoffa guilty of trying to bribe a juror in an earlier trial.",
  [A("realmap", map="hf_usa", pins={"nashville": "NASHVILLE, TENNESSEE"}), A("h_court", mode="verdict", dt=3.0)], cap="In March 1964, a jury in Tennessee found Hoffa guilty of trying to bribe a juror in an earlier trial.", sfx="thud")
b("That summer, a court in Chicago convicted him again, of fraud involving the union's pension fund.",
  [A("realmap", map="hf_usa", pins={"chicago": "CHICAGO"}), A("h_court", mode="fraud", dt=2.4)])
b("All together, thirteen years in prison.", A("h_court", mode="sentence"), cap="All together, 13 years in prison.", sfx="boom", pause=0.6)
b("He fought the verdicts for three years. He lost.", A("h_court", mode="appeal"), cap="He fought the verdicts for 3 years. He lost.")
b("In March, nineteen sixty-seven, Jimmy Hoffa walked into the federal penitentiary at Lewisburg, Pennsylvania.",
  [A("realmap", map="hf_usa", pins={"lewisburg": "LEWISBURG, PA"}), A("h_cell", mode="in", dt=3.0)], cap="In March 1967, Jimmy Hoffa walked into the federal penitentiary at Lewisburg, Pennsylvania.")
b("Even from his cell, he stayed president of the Teamsters. His hand-picked deputy, Frank Fitzsimmons, ran things for him outside.",
  [A("h_cell", mode="read"), A("h_cell", mode="fitz", at=1)])
b("Then, in the summer of nineteen seventy-one, Hoffa gave up the presidency. Fitzsimmons took it.", A("h_cell", mode="resign"), cap="Then, in the summer of 1971, Hoffa gave up the presidency. Fitzsimmons took it.")
b("Two days before Christmas that year, President Richard Nixon cut his sentence short.", A("h_pardon", mode="sign"))
b("Hoffa walked out of Lewisburg. But there was a catch, written into the paper.", [A("h_cell", mode="out"), A("h_pardon", mode="clause", at=1)])
b("He was barred from running any union until March, nineteen eighty.", A("h_pardon", mode="clause"), cap="He was barred from running any union until March 1980.", sfx="thud")
b("Hoffa said he never agreed to that. He went to court to get rid of it. He lost again.", [A("h_court", mode="appeal"), A("h_pardon", mode="tear", at=2)])
b("In nineteen seventy-four, a federal court ruled that Nixon had acted within his powers.", A("h_court", mode="ruling"), cap="In 1974, a federal court ruled that Nixon had acted within his powers.")
b("So he did what he had always done. He fought.", A("h_fight"), pause=0.8)

# ---------------- CH3 ----------------
ch(3, "The Last Afternoon", "Night Vigil", "tense")
b("By the summer of nineteen seventy-five, Hoffa was sixty-two, and he wanted his union back.", [A("h_fight"), A("h_rise", mode="hall", at=1)], cap="By the summer of 1975, Hoffa was 62, and he wanted his union back.")
b("He was talking to members, meeting old friends, and making enemies of the men now in charge.", [A("h_rise", mode="hall"), A("h_suspect", mode="friends", at=1)])
b("Some of those men had powerful friends of their own.", A("h_suspect", mode="friends"), pause=0.5)
b("On Wednesday, July the thirtieth, he left his home in Lake Orion, a little after one in the afternoon.",
  A("h_leave"), cap="On Wednesday, July 30, he left his home in Lake Orion, a little after 1 in the afternoon.")
b("He drove south, and stopped to see a friend in Pontiac.",
  [A("h_drive", mode="road"), A("realmap", map="hf_detroit", route=["home", "pontiac"], pins={"home": "LAKE ORION", "pontiac": "PONTIAC"}, at=1)])
b("Then he drove on, to the Machus Red Fox, a restaurant in Bloomfield Township, outside Detroit.",
  [A("realmap", map="hf_detroit", route=["home", "pontiac", "redfox"], pins={"home": "LAKE ORION", "redfox": "MACHUS RED FOX"}), A("realmap", map="hf_redfox", pins={"redfox": "MACHUS RED FOX"}, dt=3.6)])
b("In his office calendar, the meeting was written down. T G. Two P M. Red Fox.", A("h_drive", mode="note"), cap="In his office calendar, the meeting was written down. \"TG — 2 p.m. — Red Fox.\"")
b("T G was Tony Jackaloney, a man police described as a Detroit mob enforcer.", A("h_suspect", mode="tony"), cap="TG was Tony Giacalone, a man police described as a Detroit mob enforcer.")
b("He was also expecting Tony Provenzano, a Teamsters boss from New Jersey with alleged mob ties.", A("h_suspect", mode="pro"))
b("Two powerful men, and a meeting set for two o'clock.", A("h_witness", mode="table"), cap="Two powerful men, and a meeting set for 2 o'clock.", pause=0.4)
b("At about two o'clock, Hoffa pulled into the parking lot.", A("h_lot", mode="arrive"), cap="At about 2 o'clock, Hoffa pulled into the parking lot.")
b("He waited. Nobody came.", A("h_lot", mode="wait"), pause=0.6)
b("Witnesses later told the FBI they saw him pacing beside his car.", A("h_witness", mode="pace"))
b("Two men recognised him, stopped to say hello, and shook his hand.", A("h_witness", mode="hand"))
b("Then he walked to the pay phone and called Josephine. He had been stood up, he said.", [A("h_phone", mode="booth"), A("h_phone", mode="split", at=1)])
b("It was the last time she would hear his voice.", A("h_phone", mode="wife"), pause=0.8)
b("Sometime after that, the FBI believes, around a quarter to three, Hoffa left the lot. There were no signs of a struggle.",
  [A("clock", time="2:45 PM", label="JULY 30, 1975 · BLOOMFIELD TOWNSHIP"), A("h_lot", mode="empty", at=1)])
b("One witness said he saw a man who looked like Hoffa in the back seat of a maroon car, with three other men.", A("h_witness", mode="maroon"))
b("And then, nothing.", A("h_lot", mode="empty"), sfx="boom", pause=1.0)

# ---------------- CH4 ----------------
b("It was the kind of afternoon that, in any other life, would have been forgotten by dinner time.", A("h_kitchen", mode="steaks"))
ch(4, "The Empty Car", "Dark Times", "sad")
b("At home, the steaks waited.", A("h_kitchen", mode="steaks"))
b("Josephine called their son and daughter. Their father had not come home.", [A("h_home"), A("h_phone", mode="hang", at=1)])
b("Jimmy Hoffa was never late without calling. Not like this.", A("h_kitchen", mode="wait"))
b("Early the next morning, his Pontiac was found in the restaurant lot.", A("h_lot", mode="morning"))
b("No Jimmy. No note. No sign of what had happened.", A("h_lot", mode="door"), pause=0.6)
b("On July the thirty-first, his family reported him missing.", A("h_tv", mode="news"), cap="On July 31, his family reported him missing.")
b("Within hours, the story was on every news channel in America.", A("h_tv", mode="papers"))
b("Reporters gathered outside the family home. Everyone wanted to know the same thing.", A("h_tv", mode="son"))
b("Where was Jimmy Hoffa?", A("h_kitchen", mode="phone"), pause=0.4)
b("It never rang with the news they wanted.", A("h_kitchen", mode="night"), pause=0.9)

# ---------------- CH5 ----------------
ch(5, "The Foster Son and the Maroon Car", "Ether Vox", "eerie")
b("The FBI's attention soon turned to a man Hoffa had raised like a son.", A("h_obrien", mode="press"))
b("Charles O'Brien. Everyone called him Chuckie.", A("h_obrien", mode="press"))
b("That afternoon, Chuckie had borrowed a car. A maroon nineteen seventy-five Mercury, which belonged to the son of Tony Jackaloney.",
  A("h_witness", mode="mercury"), cap="That afternoon, Chuckie had borrowed a car. A maroon 1975 Mercury, which belonged to the son of Tony Giacalone.")
b("He said he had used it to deliver a frozen fish.", A("h_witness", mode="fish"))
b("A big, dark red car. Much like the one the witness in the parking lot described.", A("h_witness", mode="maroon"))
b("Weeks later, police dogs were brought to the car. They picked up Jimmy Hoffa's scent inside it.", A("h_dogs"))
b("Chuckie O'Brien always said he had nothing to do with it. He said it until the day he died, in twenty twenty.",
  A("h_obrien", mode="old"), cap="Chuckie O'Brien always said he had nothing to do with it. He said it until the day he died, in 2020.")
b("In September, a grand jury began hearing witnesses in Detroit.", A("h_court", mode="grand"))
b("For months, witnesses came and went. No one was charged.", A("h_court", mode="silent"), pause=0.5)
b("The FBI's file grew to more than seventy volumes. Over sixteen thousand pages.", A("h_files", mode="stack"),
  cap="The FBI's file grew to more than 70 volumes. Over 16,000 pages.")
b("Page after page, the same name. And the same question.", A("matchcut", word="JAMES R. HOFFA", big="MISSING", sub="FBI FILES · 1975-1985"), sfx="thud")
b("Six of the suspects were later jailed. Including Jackaloney and Provenzano. But for other crimes, not for Hoffa.",
  [A("h_files", mode="six"), A("archive", img="H02", tag="JIMMY HOFFA · 1962", dt=3.6)], cap="6 of the suspects were later jailed. Including Giacalone and Provenzano. But for other crimes, not for Hoffa.")
b("In two thousand and one, a single hair from the back seat of the Mercury was reported to match Hoffa's DNA.", A("h_dna"),
  cap="In 2001, a single hair from the back seat of the Mercury was reported to match Hoffa's DNA.")
b("In two thousand and two, the FBI handed what it had to the prosecutor in Oakland County.", A("h_files", mode="hand"), cap="In 2002, the FBI handed what it had to the prosecutor in Oakland County.")
b("It seemed to put him in that car. But it could not say who was driving, or where it went.", A("h_witness", mode="maroon"))
b("Later that year, the prosecutor said it was not enough to charge anyone.", A("h_court", mode="nocharge"))
b("And without a body, there was still no proof of a murder at all.", A("h_dig", mode="hole"), pause=0.9)

# ---------------- CH6 ----------------
ch(6, "Every Place They Dug", "The Descent", "tense")
b("So the search began. And it never really stopped.", A("h_dig", mode="farm"))
b("In October, nineteen seventy-five, the state attorney general's office searched a site in Waterford Township.", A("h_dig", mode="field"),
  cap="In October 1975, the state attorney general's office searched a site in Waterford Township.")
b("Nothing.", A("h_dig", mode="field2"), pause=0.5)
b("In nineteen eighty-two, a Michigan court declared Jimmy Hoffa legally dead.", A("h_court", mode="probate"), cap="In 1982, a Michigan court declared Jimmy Hoffa legally dead.", sfx="thud")
b("In two thousand and four, police pulled up the floorboards of a house in Detroit. There was blood. It was not his.", [A("h_floor"), A("h_floor", mode="lab", at=2)],
  cap="In 2004, police pulled up the floorboards of a house in Detroit. There was blood. It was not his.")
b("In two thousand and six, the FBI dug up a horse farm in Milford Township for two weeks.",
  [A("realmap", map="hf_digs", pins={"milford": "HORSE FARM · 2006"}), A("h_dig", mode="farm", dt=2.6)], cap="In 2006, the FBI dug up a horse farm in Milford Township for 2 weeks.")
b("Bulldozers, sifting screens, dozens of agents. Nothing.", A("h_dig", mode="farm2"))
b("In twenty twelve, a driveway in Roseville. Nothing.", [A("realmap", map="hf_digs", pins={"roseville": "ROSEVILLE · 2012"}), A("h_dig", mode="drive2", dt=1.6)], cap="In 2012, a driveway in Roseville. Nothing.")
b("In twenty thirteen, after a tip from a reputed mob captain, three days in a field in Oakland Township. Nothing.",
  [A("realmap", map="hf_digs", pins={"oakland": "OAKLAND TOWNSHIP · 2013"}), A("h_dig", mode="field2", dt=2.8)], cap="In 2013, after a tip from a reputed mob captain, 3 days in a field in Oakland Township. Nothing.")
b("In twenty twenty-one, a dying man's story sent the FBI to an old landfill under the Pulaski Skyway, in New Jersey.",
  [A("realmap", map="hf_nj", pins={"skyway": "PULASKI SKYWAY"}), A("h_dig", mode="bridge", dt=3.2)], cap="In 2021, a dying man's story sent the FBI to an old landfill under the Pulaski Skyway, in New Jersey.")
b("In twenty twenty-two, the FBI said it had found nothing of evidentiary value.", A("h_dig", mode="bridge2"), cap="In 2022, the FBI said it had found nothing of evidentiary value.")
b("Every search, the same picture. A hole in the ground, and nothing in it.", [A("h_dig", mode="hole"), A("h_dig", mode="hole2", at=1)], pause=0.9)

# ---------------- CH7 ----------------
ch(7, "The Men Who Said They Knew", "Ghost Story", "suspense")
b("Where the diggers found nothing, the storytellers found plenty.", A("h_board", mode="pins"))
b("In nineteen eighty-two, a mob informant told a Senate committee the body ended up in a swamp in Florida.", [A("h_senate"), A("h_swamp", dt=3.0)],
  cap="In 1982, a mob informant told a Senate committee the body ended up in a swamp in Florida.")
b("In nineteen eighty-nine, a self-described hitman claimed Hoffa was buried under Giants Stadium, in New Jersey.",
  [A("archive", img="H04", tag="GIANTS STADIUM · EAST RUTHERFORD, N.J. · 2006"), A("h_stadium", mode="claim", dt=3.4)], cap="In 1989, a self-described hitman claimed Hoffa was buried under Giants Stadium, in New Jersey.")
b("The stadium came down in twenty ten. Nothing was found.", [A("archive", img="H06", tag="GIANTS STADIUM (LEFT) AND ITS REPLACEMENT · 2008"), A("h_stadium", mode="down", dt=1.8)], cap="The stadium came down in 2010. Nothing was found.")
b("In two thousand and four, Frank Sheeran, a former Teamsters official, claimed in a book that he was the one who did it.", A("h_book"),
  cap="In 2004, Frank Sheeran, a former Teamsters official, claimed in a book that he was the one who did it.")
b("The book became the film The Irishman, in twenty nineteen.", A("h_film"), cap="The book became the film The Irishman, in 2019.")
b("But the blood in that Detroit house was not Hoffa's. And many historians and investigators simply don't believe him.", [A("h_floor", mode="lab"), A("h_film", mode="doubt", at=1)])
b("Other men made claims too. Each story different. None of them proved.", A("h_suspect", mode="claims"))
b("In two thousand and six, a convicted killer called Richard Kuklinski, known as the Iceman, claimed shortly before he died that he had done it, for forty thousand dollars.", A("h_tv", mode="iceman"), cap="In 2006, a convicted killer called Richard Kuklinski, known as the Iceman, claimed shortly before he died that he had done it, for $40,000.")
b("In twenty fifteen, a New York newspaper reported a claim that he was sealed in a steel drum, at an old dump in New Jersey.", [A("realmap", map="hf_usa", pins={"jersey": "NEW JERSEY"}), A("h_dig", mode="drum", dt=3.0)], cap="In 2015, a New York newspaper reported a claim that he was sealed in a steel drum, at an old dump in New Jersey.")
b("Even this year, a new documentary series reported that an FBI informant had named yet another killer. The FBI has not made those records public.",
  [A("h_tv", mode="doc"), A("h_files", mode="redact", at=1)])
b("So many confessions. And not one grave.", A("h_board", mode="q"), pause=1.0)

# ---------------- CH8 ----------------
ch(8, "Solved, Not Shelved", "Lightless Dawn", "sad")
b("Josephine Hoffa never learned what happened to her husband.", A("h_kitchen", mode="night"))
b("In nineteen ninety-five, twenty years after he vanished, their children held a memorial service for their father.", A("h_memorial", mode="service"),
  cap="In 1995, 20 years after he vanished, their children held a memorial service for their father.")
b("Their son, James P. Hoffa, went on to lead the Teamsters himself, from nineteen ninety-nine until twenty twenty-two.",
  [A("archive", img="L4", tag="JAMES R. HOFFA AND HIS SON JAMES P. HOFFA · 1965"), A("h_son", at=1)], cap="Their son, James P. Hoffa, went on to lead the Teamsters himself, from 1999 until 2022.")
b("He has said every July the thirtieth is a hard day.", A("h_memorial", mode="date"), cap="He has said every July 30 is a hard day.")
b("This summer, he and his sister Barbara wrote to the director of the FBI, asking the bureau to keep the case open.", A("h_letter", mode="write"))
b("\"We, and likely many other Americans, would rather have the case solved, not shelved,\" he told reporters.", A("h_letter", mode="read"))
b("The FBI says the investigation is still active. If anyone has credible new information, agents will look at it.", [A("h_board", mode="open"), A("h_files", mode="open", at=1)])
b("Fifty-one years on, somebody may still know the truth.", A("num", value=51, suffix=" YEARS", caption="CASE STILL OPEN", bg=A("h_kitchen", mode="night")), cap="51 years on, somebody may still know the truth.")
b("Maybe they will speak. Maybe they never will.", A("h_lot", mode="empty"), pause=0.8)
b("And somewhere outside Detroit, a family is still waiting for a phone call.", A("h_kitchen", mode="phone"), pause=1.0)
b("So what do you think happened to Jimmy Hoffa? Tell us in the comments. And for more cases like this, subscribe to The Fileroom.",
  [A("h_lot", mode="empty"), A("end", status="CASE STATUS: OPEN · NO BODY · NO CHARGES", at=1)])

ep = {"voice": "am_michael", "beats": B, "intro_music": "Gathering Darkness", "intro_mood": "suspense", "drone_chapters": [4]}
if __name__ == "__main__":
    os.makedirs("/tmp/fr/hoffa", exist_ok=True); json.dump(ep, open("/tmp/fr/hoffa/episode.json", "w"), indent=1)
    words = sum(len(x["say"].split()) for x in B if "say" in x); print(len([x for x in B if "say" in x]), "beats", words, "words ~", round(words / 145, 1), "min")
    from collections import Counter
    print(Counter(v["t"] for x in B for v in x.get("v", [])).most_common())
