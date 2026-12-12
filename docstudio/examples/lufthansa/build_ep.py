import json, os
B = []
A = lambda t, **k: dict(t=t, **k)
def b(say, v, cap=None, **k):
    v = v if isinstance(v, list) else [v]
    for y in v:
        if 'from_' in y: y['from'] = y.pop('from_')
    x = {"say": say, "v": v}
    if cap: x["cap"] = cap
    x.update(k); B.append(x)
def ch(n, title, music, mood): B.append({"chapter": n, "title": title, "music": music, "mood": mood})
DIM = lambda t, **k: A(t, dim=1, **k)
P = lambda img, label, **k: A("photo", img=img, label=label, **k)  # real archive photo (photos.json, credited)
AR = lambda img, tag, **k: A("archive", img=img, tag=tag, **k)

# ---------------- COLD OPEN ----------------
b("Three o'clock in the morning. December eleventh, nineteen seventy-eight. John F. Kennedy Airport, New York.",
  [P("LH01", "NEW YORK · 1970s"), A("l_airport", caption="JFK AIRPORT · 3:00 AM"), A("clock", time="3:00 AM", label="MONDAY, DECEMBER 11, 1978")],
  cap="3:00 a.m. December 11, 1978. John F. Kennedy Airport, New York.", amb="wind")
b("A black van rolls up to the Lufthansa cargo terminal. Inside are six men in ski masks.",
  [A("l_van", caption="BUILDING 261 · LUFTHANSA CARGO"), A("l_van", stop=True, crew=True, caption="SIX MEN IN SKI MASKS")])
b("They know which doors to use. They know who works the night shift. They even know how to open the vault.",
  [A("l_gate", caption="THEY KNEW WHICH DOORS"), A("l_lunch", caption="WHO WORKED THE NIGHT SHIFT"), A("l_vault", open=1, caption="HOW TO OPEN THE VAULT")])
b("Sixty-four minutes later, they drive away with about five million dollars in cash, and close to a million more in jewels.",
  [A("l_cartons", n=72, caption="64 MINUTES"), A("money", value=5000000, caption="IN UNTRACEABLE CASH")],
  cap="64 minutes later, they drive away with about $5 million in cash, and close to a million more in jewels.", sfx="thud")
b("At the time, it was the biggest cash robbery in American history.",
  A("l_news", head="$5 MILLION STOLEN AT JFK", sub="BIGGEST CASH ROBBERY IN U.S. HISTORY"))
b("It should have made every one of them rich.",
  A("l_spend", caption="IT SHOULD HAVE MADE THEM RICH"), pause=0.6)
b("Instead, within six months, one man after another connected to the robbery was dead, or simply gone.",
  [A("l_board", n=8, marks=8, from_=0, caption="WITHIN SIX MONTHS")], sfx="boom", pause=0.9)
b("Only one person was ever convicted for the heist. And the money has never been found.",
  [A("l_court", stamp="1 CONVICTION", caption="ONE CONVICTION"), A("l_vault", open=1, empty=True, caption="THE MONEY: NEVER FOUND")])
b("This is the story of the Lufthansa heist, and why almost everyone involved in it died.",
  A("big", text="THE LUFTHANSA", text2="HEIST", sub="JFK AIRPORT · 1978", bg=A("l_vault", open=1, glow=True)), pause=0.8)

# ---------------- CH1 ----------------
ch(1, "The Tip", "Dark Walk", "suspense")
b("In the nineteen seventies, Kennedy Airport was one of the busiest airports in the world.",
  [P("LH02", "JFK AIRPORT · JULY 1970"), P("LH03", "QUEENS, NEW YORK · 1973", dt=2.8)], cap="In the 1970s, Kennedy Airport was one of the busiest airports in the world.")
b("Cargo of every kind came through it. And sometimes, shipments of American cash.",
  [P("LH05", "A 747 AT JFK · 1973"), A("l_cargo", cash=True, caption="AND SOMETIMES, CASH")])
b("For organised crime in New York, the airport was a gold mine. Trucks were hijacked. Cargo went missing.",
  [A("realmap", map="lh_jfk", pins={"jfk": "JFK AIRPORT", "cargo": "CARGO AREA"}, caption="NEW YORK'S AIRPORT"), P("LH04", "NEW YORK · 1973", dt=2.2), A("l_truck", caption="TRUCKS HIJACKED", dt=4.4), A("l_cargo", missing=True, caption="CARGO WENT MISSING", dt=6.0)])
b("One of the men who worked in the Lufthansa cargo terminal was Louis Werner.",
  A("l_cargo", who="LOUIS WERNER", caption="LOUIS WERNER · LUFTHANSA CARGO"))
b("Werner was a cargo supervisor. He was also a gambler, and he was losing.",
  [A("l_cargo", who="LOUIS WERNER", caption="A CARGO SUPERVISOR"), A("l_bookie", caption="A GAMBLER", dice=True)])
b("He owed his bookmaker, Martin Krugman, about twenty thousand dollars.",
  [A("l_bookie", debt=20000, caption="BOOKMAKER MARTIN KRUGMAN")], cap="He owed his bookmaker, Martin Krugman, about $20,000.")
b("So Werner offered Krugman something more valuable than money. Information.",
  [A("l_bookie", whisper=True, caption="SOMETHING MORE VALUABLE"), A("big", text="INFORMATION", bg=A("l_bookie"), at=1)])
b("He knew exactly when the cash shipments came in, where they were kept, and how the vault worked.",
  [A("l_vault", plan=True, caption="WHEN · WHERE · HOW")])
b("The idea did not start with him alone. Investigators said a co-worker, Peter Gruenwald, had worked on the plan too.",
  [A("l_chain", n=2, names=["PETER GRUENWALD", "LOUIS WERNER"], caption="TWO CARGO WORKERS")])
b("Two years earlier, the pair had already stolen about twenty-two thousand dollars in foreign currency from Lufthansa, and got away with it.",
  [P("LH06", "A LUFTHANSA 747 · 1970"), A("l_cargo", cash=True, caption="1976 · ABOUT $22,000 IN FOREIGN CURRENCY", dt=4.3)], cap="Two years earlier, the pair had already stolen about $22,000 in foreign currency from Lufthansa, and got away with it.")
b("Krugman passed the tip to a gangster he knew, named Henry Hill.",
  [A("l_chain", n=3, names=["WERNER", "KRUGMAN", "HENRY HILL"], caption="THE TIP TRAVELS")])
b("And Hill took it to the man he worked for. James Burke.",
  [A("l_chain", n=4, names=["WERNER", "KRUGMAN", "HILL", "JAMES BURKE"], hi=3, caption="THE MAN AT THE TOP")])
b("They called him Jimmy the Gent. He was an associate of the Lucchese crime family, and he ran his crew out of a bar in Ozone Park, Queens, called Robert's Lounge.",
  [A("l_bar", caption="JIMMY 'THE GENT' BURKE"), A("realmap", map="lh_queens", pins={"lounge": "ROBERT'S LOUNGE", "jfk": "JFK"}, caption="ROBERT'S LOUNGE · OZONE PARK, QUEENS")])
b("Burke liked the job. He picked a crew, and planned it around one simple estimate.",
  [A("l_bar", table=True, caption="HE PICKED A CREW")])
b("They expected to find about two million dollars.",
  A("num", value=2000000, prefix="$", caption="WHAT THEY EXPECTED", bg=A("l_bar", dim=1)), cap="They expected to find about $2 million.")
b("Werner would get a cut. The six men inside would split the rest with the bosses above them.",
  [A("l_split", caption="EVERYONE GETS A CUT")])
b("The Gambino crime family was promised a share too, and sent one of its own men, Paolo LiCastri, to join the crew.",
  A("l_bar", table=True, caption="THE GAMBINO FAMILY'S MAN: PAOLO LiCASTRI"))
b("Nobody planned for what would happen if there was far more.",
  A("l_vault", open=1, glow=True, caption="WHAT IF THERE WAS MORE?"), pause=0.8)

# ---------------- CH2 ----------------
ch(2, "Sixty-Four Minutes", "Intended Force", "action")
b("On the night of the robbery, the cash was sitting in the vault.",
  [A("l_airport", plane=True, land=True, caption="MONDAY, DECEMBER 11 · BEFORE DAWN")])
b("Just after three a.m., the black Ford van pulled up to Building two sixty-one.",
  [A("l_van", caption="A BLACK FORD ECONOLINE"), A("l_van", stop=True, caption="BUILDING 261")],
  cap="Just after 3 a.m., the black Ford van pulled up to Building 261.")
b("Someone cut the padlock on the gate with bolt cutters.",
  A("l_gate", cut=True, caption="BOLT CUTTERS"))
b("Several of the men, in ski masks and gloves, slipped inside and climbed the stairs.",
  [A("l_stairs", caption="SKI MASKS · GLOVES")])
b("The first worker they grabbed was a senior cargo agent, John Murray.",
  A("l_lunch", mode="grab", caption="JOHN MURRAY · SENIOR CARGO AGENT"))
b("They marched him to the lunchroom, where other employees were on their break.",
  [A("l_lunch", mode="enter", caption="THE LUNCHROOM")])
b("The men had guns. The workers were held at gunpoint, and handcuffed.",
  [A("l_lunch", mode="hands", caption="AT GUNPOINT"), A("l_lunch", mode="cuffs", caption="HANDCUFFED")])
b("Outside, a cargo agent named Kerry Whalen came back from a delivery. He was struck with a gun, and forced into the van.",
  [A("l_van", stop=True, caption="KERRY WHALEN · CARGO AGENT"), A("l_van", stop=True, hostage=True, caption="FORCED INTO THE VAN")])
b("Another worker, Rolf Rebmann, heard a noise, went to look, and was taken too.",
  A("l_stairs", look=True, caption="ROLF REBMANN"))
b("Now they needed the one man who could open the vault. The night shift cargo manager, Rudi Eirich.",
  [A("l_lure", caption="THE NIGHT SHIFT MANAGER"), A("l_lure", walk=True, caption="RUDI EIRICH")])
b("Murray was made to call him upstairs. When Eirich walked in, he found himself staring at the masked men.",
  [A("l_lure", phone=True, caption="A CALL UPSTAIRS"), A("l_lure", walk=True, guns=True, caption="AN AMBUSH")])
b("At gunpoint, they took him to the vault.",
  A("l_vault", walkers=True, caption="TO THE VAULT"))
b("And this is where the inside information mattered.",
  A("l_vault", plan=True, caption="THE INSIDE INFORMATION"), pause=0.4)
b("The vault had a double-door system. The first door led into a room about ten feet by twenty.",
  [A("l_vault", open=1, caption="DOOR ONE"), A("l_vault", open=1, room=True, caption="ABOUT 10 × 20 FEET")],
  cap="The vault had a double-door system. The first door led into a room about 10 feet by 20.")
b("But open the second door the wrong way, and an alarm would go straight to the Port Authority Police.",
  [A("l_vault", open=2, alarm=True, caption="DOOR TWO = ALARM")], sfx="alarm")
b("The robbers knew. And they made Eirich do it the right way.",
  A("l_vault", open=1, walkers=True, caption="THEY KNEW"))
b("Inside were cartons of cash. Seventy-two of them, about fifteen pounds each.",
  [A("l_cartons", n=72, caption="72 CARTONS"), A("l_cartons", n=72, carry=True, caption="ABOUT 15 POUNDS EACH")],
  cap="Inside were cartons of cash. 72 of them, about 15 pounds each.")
b("The money was untraceable. There was no record of the serial numbers.",
  [A("l_bills", caption="UNTRACEABLE")])
b("One by one, the cartons were carried out and loaded into the van.",
  A("l_cartons", n=72, load=True, caption="INTO THE VAN"))
b("At four twenty-one, the van pulled out, with a second car, a Buick, close behind.",
  [A("clock", time="4:21 AM", label="THE VAN PULLS OUT"), A("l_van", leave=True, buick=True, caption="A BUICK 'CRASH CAR' BEHIND")],
  cap="At 4:21, the van pulled out, with a second car, a Buick, close behind.")
b("The workers were told not to call the police until four thirty. That was exactly when the first call came in.",
  [A("l_lunch", mode="cuffs", clock="4:21", caption="'WAIT UNTIL 4:30'"), A("clock", time="4:30 AM", label="THE FIRST CALL TO POLICE")],
  cap="The workers were told not to call the police until 4:30. That was exactly when the first call came in.")
b("Sixty-four minutes, from start to finish. And nobody was killed.",
  [A("num", value=64, caption="MINUTES", bg=A("l_airport", dim=1)), A("l_lunch", mode="free", caption="NOBODY KILLED")],
  cap="64 minutes, from start to finish. And nobody was killed.")
b("Then the count came in. About five million dollars in cash. And jewellery worth close to a million more.",
  [A("money", value=5000000, caption="CASH"), A("l_jewels", caption="JEWELLERY WORTH CLOSE TO $1 MILLION")],
  cap="Then the count came in. About $5 million in cash. And jewellery worth close to $1 million more.", sfx="boom")
b("Nearly three times what they expected.",
  A("big", text="$2 MILLION", strike=True, text2="NEARLY $6 MILLION", bg=A("l_cartons", n=72)))
b("It was the perfect crime. Except for one loose end.",
  A("l_van", parked=True, caption="ONE LOOSE END"), pause=0.8)

# ---------------- CH3 ----------------
ch(3, "The Van", "Night Vigil", "tense")
b("The crew drove to an auto repair shop in Canarsie, Brooklyn. Burke was waiting.",
  [A("realmap", map="lh_canarsie", route=["jfk", "canarsie"], pins={"jfk": "JFK", "canarsie": "CANARSIE, BROOKLYN"}, caption="JFK → CANARSIE, BROOKLYN"), A("l_garage", caption="AN AUTO REPAIR SHOP")])
b("The cartons went into the trunks of two cars, and the cars drove off.",
  A("l_garage", load=True, caption="INTO TWO CARS"))
b("That left the van. It had been used in the robbery, and it could tie them all to it.",
  A("l_van", parked=True, inside=True, caption="THE VAN"))
b("The job of getting rid of it went to Parnell Edwards, known as Stacks. A small-time crook who ran errands for Burke's crew.",
  [A("l_bar", one="STACKS EDWARDS", caption="PARNELL 'STACKS' EDWARDS")])
b("He was told to drive it to a junkyard in New Jersey, where it would be crushed.",
  [A("realmap", map="lh_nj", route=["canarsie", "nj"], pins={"canarsie": "CANARSIE", "nj": "NEW JERSEY"}, caption="TO A JUNKYARD IN NEW JERSEY"), A("l_crusher", caption="TO BE CRUSHED")])
b("He never did.",
  A("big", text="HE NEVER DID", bg=A("l_crusher", idle=True)), sfx="thud", pause=0.6)
b("Instead, Edwards drove to his girlfriend's place, and left the van parked in front of a fire hydrant.",
  [A("l_hydrant", caption="IN FRONT OF A FIRE HYDRANT")])
b("Two days after the robbery, police found it.",
  [A("l_hydrant", police=True, caption="TWO DAYS LATER")])
b("The plates were stolen. But inside, they found fingerprints. Edwards' fingerprints.",
  [A("l_hydrant", police=True, plates=True, caption="STOLEN PLATES"), A("l_prints", caption="FINGERPRINTS")])
b("Within days, the FBI had a very good idea who was behind the robbery.",
  [AR("LH07", "FBI SPECIAL AGENT BADGE"), A("l_board", n=8, marks=0, caption="BURKE'S CREW", dt=2.8)])
b("Agents watched the crew, and listened in on their conversations.",
  [A("l_fbi", listen=True, caption="SURVEILLANCE"), A("l_bar", bug=True, caption="LISTENING IN")])
b("Knowing who did it was one thing. Proving it was another. They needed someone to talk.",
  A("big", text="KNOWING", strike=True, text2="PROVING", bg=A("l_fbi", dim=1)))
b("And Stacks Edwards was the obvious weak link.",
  A("l_board", n=8, hi=0, marks=0, caption="THE WEAK LINK"))
b("On December eighteenth, one week after the heist, Edwards was shot dead in his apartment.",
  [A("calendar", **{"from": 1978, "to": 1978}, caption="DECEMBER 18, 1978", head="DEC 18"), A("l_board", n=8, hi=0, marks=1, caption="ONE WEEK AFTER THE HEIST")],
  cap="On December 18, one week after the heist, Edwards was shot dead in his apartment.", sfx="boom", pause=0.6)
b("According to Henry Hill, Burke ordered it, and two members of the robbery crew carried it out: Tommy DeSimone and Angelo Sepe.",
  [A("l_board", n=8, hi=0, marks=1, names=True, caption="ACCORDING TO HENRY HILL")])
b("He was the first.",
  A("big", text="THE FIRST", bg=A("l_board", n=8, marks=1)), pause=1.0)

# ---------------- CH4 ----------------
ch(4, "Loose Ends", "Oppressive Gloom", "dark")
b("According to Henry Hill, Burke had warned his crew. Don't spend the money. Don't draw attention. Wait.",
  [A("l_bar", table=True, caption="THE WARNING"), A("list", title="BURKE'S RULES", items=["DON'T SPEND IT", "DON'T DRAW ATTENTION", "WAIT"], bg=A("l_bar"), at=1)])
b("Not everyone listened. Louis Cafora, one of the robbers, is said to have bought his wife a brand new pink Cadillac.",
  [A("l_spend", caption="NOT EVERYONE LISTENED"), A("l_spend", pink=True, caption="LOUIS CAFORA'S PINK CADILLAC")])
b("And the shares they were owed never seemed to arrive. Decades later, one gangster was caught on tape complaining, Jimmy kept everything.",
  [A("l_split", stall=True, caption="THE SHARES NEVER CAME"), A("letter", lines=["\"We never got our right", "money ... Jimmy kept", "everything.\""], tag="VINCENT ASARO, ON A RECORDING PLAYED IN COURT · AS REPORTED BY AP/CBS", at=1)])
b("According to Hill, Martin Krugman, the bookmaker who had passed on the tip, kept pressing for his share.",
  A("l_bookie", ask=True, caption="MARTIN KRUGMAN WANTED HIS SHARE"))
b("On January sixth, nineteen seventy-nine, Krugman disappeared. His body has never been found.",
  [A("calendar", **{"from": 1979, "to": 1979}, caption="JANUARY 6, 1979", head="JAN 6"), A("l_missing", name="MARTIN KRUGMAN", caption="NEVER FOUND")],
  cap="On January 6, 1979, Krugman disappeared. His body has never been found.")
b("Years later, he was declared legally dead.",
  A("calendar", **{"from": 1979, "to": 1986}, head="1986", caption="DECLARED LEGALLY DEAD"))
b("Henry Hill later said Burke had him killed.",
  A("l_fbi", hill=True, caption="HILL: BURKE HAD HIM KILLED"))
b("That same month, Tommy DeSimone vanished too.",
  [A("l_missing", name="TOMMY DESIMONE", caption="JANUARY 1979")])
b("He was a hot-headed member of the robbery crew. He was never seen again. Many accounts say he was killed by another crime family, over old killings that had nothing to do with the airport.",
  [A("l_board", n=8, marks=3, caption="NEVER SEEN AGAIN"), A("l_shadow", caption="KILLED BY OTHER MOBSTERS?")])
b("Meanwhile, the investigation was closing in on the inside man.",
  A("l_fbi", caption="CLOSING IN"))
b("Louis Werner's co-worker, Peter Gruenwald, agreed to testify against him.",
  [A("l_court", witness=True, caption="PETER GRUENWALD TESTIFIES")])
b("In nineteen seventy-nine, Werner was convicted and sentenced to fifteen years in prison. He refused to name the others.",
  [A("l_court", stamp="GUILTY", caption="LOUIS WERNER · 1979"), A("num", value=15, caption="YEARS IN PRISON", bg=A("l_court")), A("l_court", silent=True, caption="HE NAMED NO ONE")],
  cap="In 1979, Werner was convicted and sentenced to 15 years in prison. He refused to name the others.")
b("He would be the only person ever convicted for the robbery itself.",
  A("l_court", stamp="THE ONLY ONE", caption="THE ONLY CONVICTION FOR THE HEIST"), pause=0.6)
b("Then the bodies kept coming.",
  A("l_tape", caption="1979"), pause=0.6)
b("In the spring, Louis Cafora and his wife, Joanna, disappeared. They have never been found.",
  [A("l_spend", pink=True, gone=True, caption="SPRING 1979"), A("l_missing", name="LOUIS & JOANNA CAFORA", caption="NEVER FOUND")])
b("In May, two more of the robbers, Joe Manri and Robert McMahon, were found shot dead in a parked car.",
  [A("l_tape", caption="MAY 1979"), A("l_board", n=8, marks=6, from_=4, caption="JOE MANRI · ROBERT McMAHON")])
b("In June, the body of Paolo LiCastri, who had been on the crew for the Gambino family, was found on a burning trash heap.",
  [A("l_tape", fire=True, caption="JUNE 1979"), A("l_board", n=8, marks=7, caption="PAOLO LiCASTRI")])
b("Others who were close to the crew died too. Richard Eaton, a man who had business dealings with Burke, was found frozen in the back of a refrigerated truck.",
  [A("l_tape", truck=True, caption="RICHARD EATON · JANUARY 1979"), A("l_board", n=8, marks=8, caption="RICHARD EATON", at=1)])
b("By the summer of nineteen seventy-nine, at least eight people connected to the robbery were dead or missing.",
  [A("num", value=8, caption="DEAD OR MISSING BY SUMMER 1979", bg=A("l_board", n=8, marks=8))], cap="By the summer of 1979, at least eight people connected to the robbery were dead or missing.")
b("No one has ever been convicted of most of those killings.",
  A("l_fbi", caption="MOST NEVER SOLVED"))
b("But investigators believed they knew why it was happening. Every dead man was one less witness. And one less share.",
  [A("l_split", shrink=True, caption="ONE LESS WITNESS"), A("matchcut", word="ONE LESS SHARE", big="ONE LESS SHARE", sub="WHAT INVESTIGATORS BELIEVED", at=1)], sfx="boom", pause=1.0)
b("Only a handful of people could still connect Jimmy Burke to the Lufthansa heist. And one of them was very much alive.",
  A("l_board", n=8, marks=8, hill=True, caption="ONE WAS STILL ALIVE"), pause=0.8)

# ---------------- CH5 ----------------
ch(5, "The Witness", "The Descent", "tense")
b("In April nineteen eighty, Henry Hill was arrested on drug charges.",
  [A("l_arrest", caption="APRIL 1980 · NARCOTICS ARREST")], cap="In April 1980, Henry Hill was arrested on drug charges.")
b("He was facing a long prison sentence. And he had heard enough on the street to believe Burke might have him killed.",
  [A("l_prison", young=True, caption="A LONG SENTENCE"), A("l_bar", bug=True, caption="WAS HE NEXT?")])
b("So Henry Hill did the one thing men in his world swore they would never do.",
  A("big", text="HE TALKED", bg=A("l_arrest", dim=1)), sfx="thud")
b("He became a government witness, and he and his family entered the Witness Protection Program.",
  [A("l_fbi", hill=True, caption="A GOVERNMENT WITNESS"), P("LH08", "U.S. MARSHALS GUARD A PROTECTED WITNESS · 1994", at=1)])
b("His testimony helped send Burke to prison. First, for fixing college basketball games, in a point-shaving scheme at Boston College.",
  [A("l_court", stamp="GUILTY", caption="JAMES BURKE"), A("l_hoops", caption="BOSTON COLLEGE POINT-SHAVING")])
b("Then, in nineteen eighty-five, for the murder of Richard Eaton.",
  [A("l_court", stamp="MURDER", caption="1985 · THE KILLING OF RICHARD EATON")], cap="Then, in 1985, for the murder of Richard Eaton.")
b("Jimmy Burke was never charged with the Lufthansa heist. He died in prison in nineteen ninety-six.",
  [A("l_prison", caption="NEVER CHARGED FOR LUFTHANSA"), A("calendar", **{"from": 1985, "to": 1996}, caption="DIED IN PRISON", head="1996", at=1)],
  cap="Jimmy Burke was never charged with the Lufthansa heist. He died in prison in 1996.")
b("Hill's testimony also helped convict his old boss, the Lucchese captain Paul Vario. Vario died in prison too.",
  [A("l_court", stamp="GUILTY", caption="PAUL VARIO · LUCCHESE CAPTAIN"), A("l_prison", old=True, caption="DIED IN PRISON")])
b("Meanwhile, Hill's story became a book. Wiseguy, by the journalist Nicholas Pileggi.",
  [A("l_book", caption="WISEGUY · NICHOLAS PILEGGI")])
b("And in nineteen ninety, the book became a film by Martin Scorsese. Goodfellas.",
  [A("l_cinema", caption="GOODFELLAS · 1990")], cap="And in 1990, the book became a film by Martin Scorsese. Goodfellas.")
b("The film barely shows the robbery itself. What it lingers on is what came after. The bodies, turning up one by one.",
  [A("l_cinema", reel=True, caption="THE HEIST, OFF-SCREEN"), A("l_tape", caption="WHAT CAME AFTER", at=1)])
b("Henry Hill spent the rest of his life as a strange kind of celebrity, the gangster who talked. He died in twenty twelve, at the age of sixty-nine.",
  [A("l_witsec", caption="THE GANGSTER WHO TALKED"), A("calendar", **{"from": 1990, "to": 2012}, head="2012", caption="HENRY HILL DIES, AGED 69")],
  cap="Henry Hill spent the rest of his life as a strange kind of celebrity, the gangster who talked. He died in 2012, at the age of 69.")
b("For millions of people, that was the end of the story. It wasn't.",
  A("l_cinema", lightsup=True, caption="THE END?"), pause=0.8)

# ---------------- CH6 ----------------
ch(6, "The Last Man", "Lightless Dawn", "reflective")
b("On January twenty-third, twenty fourteen, the FBI arrested a seventy-eight-year-old man in New York. Vincent Asaro.",
  [A("calendar", **{"from": 1978, "to": 2014}, caption="JANUARY 23, 2014", head="36 YEARS"), AR("LH09", "FEDERAL BUREAU OF INVESTIGATION", dt=2.6), A("l_raid", caption="VINCENT ASARO · AGE 78", dt=5.2)],
  cap="On January 23, 2014, the FBI arrested a 78-year-old man in New York. Vincent Asaro.")
b("Prosecutors said he was a captain in the Bonanno crime family, and that he had taken part in the Lufthansa robbery.",
  [A("letter", lines=["Bonanno family captain", "charged with participation", "in the 1978 robbery at", "the Lufthansa Terminal"], tag="PARAPHRASE · U.S. ATTORNEY, EASTERN DISTRICT OF N.Y. · 2014")])
b("The key witness was Asaro's own cousin, Gaspare Valenti. He said he had been on the crew that night.",
  [A("l_court", witness=True, caption="GASPARE VALENTI · ASARO'S COUSIN")])
b("In court, he described the moment the crew saw the money. We thought there was going to be two million dollars in cash, he said. And there was six million.",
  [P("LH10", "FEDERAL COURT · BROOKLYN"), A("letter", lines=["\"We thought there was going", "to be $2 million in cash,", "and there was $6 million.\""], tag="GASPARE VALENTI · TRIAL TESTIMONY, AS REPORTED BY AP/CBS", at=1)],
  cap="In court, he described the moment the crew saw the money. \"We thought there was going to be $2 million in cash,\" he said. \"And there was $6 million.\"")
b("The defence called the government's witnesses liars, who would say anything to save themselves.",
  A("l_court", defence=True, caption="'ACCOMPLISHED LIARS' · THE DEFENCE"))
b("On November twelfth, twenty fifteen, the jury gave its verdict. Not guilty.",
  [A("calendar", **{"from": 2015, "to": 2015}, caption="NOVEMBER 12, 2015", head="NOV 12"), P("LH11", "FEDERAL COURT · BROOKLYN", dt=1.8), A("l_court", stamp="NOT GUILTY", caption="VINCENT ASARO", dt=4.3)],
  cap="On November 12, 2015, the jury gave its verdict. Not guilty.", sfx="boom", pause=0.8)
b("Vincent Asaro, by then eighty years old, walked out of court a free man.",
  A("l_court", defence=True, caption="FREE AT 80"))
b("So after almost four decades, the score stands like this.",
  A("calendar", **{"from": 1978, "to": 2015}, head="37 YEARS", caption="THE SCORE"))
b("One man convicted for the robbery: the inside man, Louis Werner.",
  A("l_court", stamp="1", caption="LOUIS WERNER"))
b("A trail of the dead and the missing, most of them never solved.",
  A("l_board", n=8, marks=8, q=True, caption="MOSTLY UNSOLVED"))
b("And the killing went on for years. Angelo Sepe, one of the men Hill said shot Stacks Edwards, was murdered in nineteen eighty-four. Burke's own son, Frank, was shot dead in nineteen eighty-seven.",
  [A("calendar", **{"from": 1979, "to": 1987}, head="YEARS LATER", caption="THE KILLING WENT ON"), A("l_tape", caption="1984 · ANGELO SEPE"), A("l_shadow", caption="1987 · FRANK BURKE")],
  cap="And the killing went on for years. Angelo Sepe, one of the men Hill said shot Stacks Edwards, was murdered in 1984. Burke's own son, Frank, was shot dead in 1987.")
b("And the money? Almost none of it was ever recovered.",
  [A("l_vault", open=1, empty=True, caption="ALMOST NONE RECOVERED")], pause=0.6)
b("Burke took the answer with him when he died. So did most of the men who carried those cartons out of Building two sixty-one.",
  [A("l_prison", old=True, caption="1996"), A("l_cartons", n=72, carry=True, ghost=True, caption="BUILDING 261")],
  cap="Burke took the answer with him when he died. So did most of the men who carried those cartons out of Building 261.")
b("They pulled off the biggest cash robbery America had ever seen. And for most of them, it was the last job they ever did.",
  [A("l_van", leave=True, caption="THE BIGGEST CASH ROBBERY OF ITS TIME"), P("LH12", "JFK AIRPORT FROM ABOVE · 1994", at=1)], pause=0.8)
b("So where do you think the Lufthansa money went? Tell us in the comments. And for more cases like this, subscribe to The Fileroom.",
  A("end"))

ep = {"voice": "am_michael", "beats": B, "intro_music": "Gathering Darkness", "intro_mood": "suspense", "drone_chapters": [3, 4]}
os.makedirs('/tmp/fr/lufthansa-heist', exist_ok=True)
json.dump(ep, open('/tmp/fr/lufthansa-heist/episode.json', 'w'), indent=1)
words = sum(len(x['say'].split()) for x in B if 'say' in x)
print(len(B), 'beats', words, 'words ≈', round(words / 145, 1), 'min')
from collections import Counter
c = Counter()
for x in B:
    for v in x.get('v', []): c[v['t']] += 1
print(c.most_common())
