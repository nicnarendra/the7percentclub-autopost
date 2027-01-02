# The Great Train Robbery: 15 Men and a Stolen Train. Full episode (Wed 6 Jan 2027, 3 PM ET). Look: noir (fast/train.mjs, t_ scenes).
# Long version of the great-train-robbery Short (rxtPAwCSqRA, 1,324 views by 2 Jan 2027; 21 Dec rule).
# Facts checked 2 Jan 2027:
#  The National Archives blog "The Great Train Robbery" (train stopped 3.03 am at the Sears Crossing signal; glove over the green
#  light, battery for the red; Leatherslade found 13 Aug 1963; Monopoly with real money; 12 men on trial by Jan 1964);
#  British Transport Police history page (fifteen-strong gang; glove and six-volt battery; 120 sacks; human chain; Biggs escaped
#  Wandsworth in a furniture van, to Australia and Brazil, returned May 2001; Edwards' flower stall at Waterloo);
#  Wikipedia "Great Train Robbery (1963)" (Up Special left Glasgow Central 18:50 on 7 Aug, due Euston 04:00; 12 carriages,
#  72 Post Office staff; HVP coach second behind the engine; Mills 58 and Whitby 26, both of Crewe; Bridego Bridge; all but 8 of
#  128 sacks; police figure £2,595,997 in 636 packages; Leatherslade bought two months earlier, 27 miles away; herdsman's tip;
#  prints on a ketchup bottle and the Monopoly set; Tommy Butler's Train Robbery Squad from 12 Aug; the Ulsterman never identified;
#  bulk of the money never recovered; Reynolds arrested Torquay 8 Nov 1968; Wilson escaped Winson Green 12 Aug 1964;
#  Biggs escaped 8 Jul 1965, returned 7 May 2001, released 2009, died 18 Dec 2013; Mills light duties, retired 1967, died 1970 of an
#  unrelated illness, "never overcame the trauma");
#  Crime+Investigation "The Great Train Robbery: six decades later" (police radio "they've stolen the train!"; burning the farm failed);
#  Yahoo/PA "On this day" (sentenced 16 Apr 1964 by Mr Justice Edmund Davies; seven men 30 years; the judge's words quoted here;
#  Mills "struck over the head"; "it was never revealed who was responsible"); ITV News (2013, what happened to the robbers).
# Disputed points are told as disputed: the weapon used on Mills (cosh or iron bar); who the Ulsterman was; the exact total
# (press £2.63m, police £2.6m); the modern value ("tens of millions"). No gore; Mills' injury is not shown.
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
b("At three in the morning on the eighth of August, nineteen sixty-three, a mail train was racing south through the English night, towards London.",
  [A("t_train", mode="run"), A("realmap", map="gt_uk", route=["glasgow", "crewe", "rugby", "ledburn", "euston"], pins={"glasgow": "GLASGOW", "euston": "LONDON EUSTON"}, dt=5.2)],
  cap="At 3 in the morning on 8 August 1963, a mail train was racing south through the English night, towards London.", amb="wind")
b("In the cab, the driver saw the signal ahead showing red.", [A("t_cab", mode="mills"), A("t_signal", mode="red", dt=1.8)])
b("He did what any driver would do. He stopped.", A("t_train", mode="stop"), sfx="thud")
b("The red light was a fake. A glove hid the green lamp. A battery lit the red one.",
  [A("t_signal", mode="red"), A("t_signal", mode="glove", at=1), A("t_signal", mode="battery", at=2)])
b("Within half an hour, a gang of about fifteen men had taken more than two and a half million pounds in cash.",
  A("num", value=2595997, prefix="£", caption="8 AUGUST 1963 · POLICE FIGURE", bg=A("t_chain")), cap="Within half an hour, a gang of about 15 men had taken more than £2.5 million in cash.")
b("Tens of millions, in today's money.", A("t_cash", mode="pile"))
b("The newspapers called it the crime of the century. The judge would call it something else.", [A("t_papers"), A("t_court", mode="shadow", at=1)], pause=0.8)
b("This is the story of the Great Train Robbery. And of the driver who never got over it.",
  A("big", text="THE GREAT", text2="TRAIN ROBBERY", sub="BUCKINGHAMSHIRE · 8 AUGUST 1963", bg=A("t_train", mode="run")), pause=1.0)

# ---------------- CH1 ----------------
ch(1, "The Up Special", "Crypto", "curious")
b("Every night, a special train carried the Royal Mail from Glasgow to London.", [A("t_tpo", mode="outside"), A("realmap", map="gt_uk", route=["glasgow", "crewe", "rugby", "ledburn", "euston"], pins={"glasgow": "GLASGOW CENTRAL", "euston": "EUSTON"}, dt=2.4)])
b("It was a travelling post office. Inside, postal workers sorted letters while the country rushed past the windows.", [A("t_tpo", mode="outside"), A("t_tpo", mode="sort", at=1)])
b("On Wednesday, the seventh of August, the Up Special left Glasgow Central at six fifty in the evening. It was due at Euston at four the next morning.",
  [A("t_station", mode="glasgow"), A("clock", time="6:50 PM", label="GLASGOW CENTRAL · WEDNESDAY 7 AUGUST 1963", at=0, dt=3.6), A("clock", time="4:00 AM", label="DUE AT LONDON EUSTON", at=1)],
  cap="On Wednesday, 7 August, the Up Special left Glasgow Central at 6:50 in the evening. It was due at Euston at 4 the next morning.")
b("Four hundred miles of track lay ahead. An all-night run.", A("realmap", map="gt_uk", route=["glasgow", "crewe", "rugby", "ledburn", "euston"], pins={"glasgow": "GLASGOW", "crewe": "CREWE", "rugby": "RUGBY", "euston": "LONDON"}), cap="400 miles of track lay ahead. An all-night run.")
b("Twelve carriages. Seventy-two Post Office staff.", A("t_tpo", mode="count"), cap="12 carriages. 72 Post Office staff.")
b("On the railway's paperwork, it was simply train one M forty-four.", A("t_tpo", mode="code"), cap="On the railway's paperwork, it was simply train 1M44.")
b("The second carriage behind the engine was different. It carried the high-value packages.", A("t_hvp", mode="sacks"))
b("Banknotes, in sealed sacks. And after a bank holiday weekend in Scotland, far more of them than usual.", [A("t_hvp", mode="sacks"), A("t_cash", mode="bundle", at=1)])
b("That night, the carriage was a spare. The regular money carriages had alarms and bars fitted, but they were out of service. This one had neither.", [A("t_hvp", mode="spare"), A("t_hvp", mode="spare2", at=2)])
b("Up front, in a big English Electric diesel, were two railwaymen from Crewe.",
  [A("archive", img="T14", tag="AN ENGLISH ELECTRIC TYPE 4, THE SAME CLASS AS THE ROBBED TRAIN'S ENGINE · 1967"), A("realmap", map="gt_uk", pins={"crewe": "CREWE"}, dt=3.0)])
b("The driver, Jack Mills, was fifty-eight. His second man, David Whitby, was twenty-six.", A("t_cab", mode="mills"), cap="The driver, Jack Mills, was 58. His second man, David Whitby, was 26.")
b("Neither of them knew that, somewhere in London, a gang already knew which carriage held the money.", A("t_gang", mode="board"), pause=0.8, loop=True)

# ---------------- CH2 ----------------
ch(2, "The Gang", "Dark Walk", "tense")
b("The gang's leader was Bruce Reynolds, a career criminal from London.", A("t_gang", mode="reynolds"))
b("Around him: Gordon Goody, Charlie Wilson, Buster Edwards, Roy James, a racing driver, and about ten more.", A("t_gang", mode="crew"))
b("Their tip came from an inside man they only ever called the Ulsterman.", A("t_ulster"))
b("Who he really was has never been proved.", A("t_ulster", mode="q"), pause=0.5)
b("They also brought in a small-time thief named Ronnie Biggs. He knew a retired train driver who could move the train for them.",
  [A("evidence", img="T08", tag="RONNIE BIGGS · BUCKINGHAMSHIRE CONSTABULARY MUGSHOT · 1960s", focus=[0.5, 0.35, 0.28]), A("t_gang", mode="driver", at=1)])
b("The plan was simple to say, and hard to do.", A("t_plan", mode="board"))
b("Stop the train with a fake signal. Uncouple the engine and the money carriage. Then drive them a little way down the line, to a bridge where a lorry could wait below.",
  [A("t_plan", mode="signal"), A("t_plan", mode="uncouple", at=1), A("realmap", map="gt_line", route=["sears", "bridge"], pins={"sears": "SEARS CROSSING", "bridge": "BRIDEGO BRIDGE"}, at=2)])
b("The bridge was Bridego Bridge, near the village of Ledburn, in Buckinghamshire.",
  [A("photo", img="T05", label="BRIDEGO BRIDGE, NEAR LEDBURN · PHOTO 2013", kb=[1.04, 1.14, [0, 0], [0, -2]]), A("realmap", map="gt_bucks", pins={"bridge": "BRIDEGO BRIDGE", "leighton": "LEIGHTON BUZZARD", "cheddington": "CHEDDINGTON"}, dt=3.6)])
b("Just up the line was a signal at a spot called Sears Crossing.", A("evidence", img="T07", tag="THE MAIN LINE AT SEARS CROSSING · PHOTO 2003"))
b("For a hiding place, they bought an old farm twenty-seven miles away. Leatherslade Farm.",
  [A("realmap", map="gt_bucks", route=["bridge", "aylesbury", "farm"], pins={"bridge": "BRIDEGO BRIDGE", "farm": "LEATHERSLADE FARM"}), A("t_farm", mode="house", at=1)],
  cap="For a hiding place, they bought an old farm 27 miles away. Leatherslade Farm.")
b("The purchase went through a solicitor's office. A clerk there, Brian Field, was in on the plan.", A("t_gang", mode="field"))
b("Then they waited for the right night.", A("t_farm", mode="wait"), pause=0.8, loop=True)

# ---------------- CH3 ----------------
ch(3, "Sears Crossing", "Night Vigil", "tense")
b("Late on the seventh of August, the gang drove out to the line in two Land Rovers and a lorry.", A("t_lorry", mode="arrive"))
b("At Sears Crossing, they climbed up to the signals.", A("t_signal", mode="work"))
b("A leather glove went over the green light. A battery was wired to the red.", [A("t_signal", mode="glove"), A("t_signal", mode="battery", at=1)])
b("Then they cut the wires to the trackside telephones.", A("t_signal", mode="cut"))
b("At about three minutes past three, the Up Special came round the bend.", [A("clock", time="3:03 AM", label="THURSDAY 8 AUGUST 1963 · SEARS CROSSING"), A("t_train", mode="run", dt=2.4)],
  cap="At about 3:03, the Up Special came round the bend.")
b("Jack Mills saw the red light. He brought the train to a stop.", [A("t_cab", mode="brake"), A("t_train", mode="stop", at=1)])
b("David Whitby climbed down to ring the signalman from the trackside phone. The line was dead.", [A("t_phone", mode="walk"), A("t_phone", mode="dead", at=1)], pause=0.5)
b("Men came out of the dark and grabbed him.", A("t_phone", mode="grab"), sfx="thud")
b("Up in the cab, Jack Mills fought back.", A("t_cab", mode="fight"))
b("He was struck over the head from behind. Some accounts say with a cosh, others with an iron bar.", A("t_cab", mode="strike"), sfx="boom", pause=0.6)
b("It was never proved which of the men struck Jack Mills.", A("t_cab", mode="empty"), pause=1.0, loop=True)


# ---------------- CH4 ----------------
ch(4, "Bridego Bridge", "Intended Force", "tense")
b("The gang's own driver was meant to take the train on. But he couldn't work the controls of the big new diesel.", [A("t_cab", mode="lost"), A("archive", img="T11", tag="A CLASS 40 DIESEL LIKE THE ONE THEY COULDN'T DRIVE · 1982", at=1)])
b("So they made Jack Mills do it. Hurt and dazed, he drove the engine and the first two carriages down to the bridge.", [A("t_cab", mode="forced"), A("t_train", mode="uncouple", at=1)])
b("The rest of the train, with most of the postal workers, was left behind in the dark.", A("t_train", mode="left"))
b("At Bridego Bridge, the gang broke into the money carriage.", [A("archive", img="T02", tag="BRIDEGO BRIDGE, VIEW EASTWARDS · PHOTO 2008"), A("t_hvp", mode="raid", dt=2.0)])
b("In charge in there was Frank Dewhurst, with Leslie Penn, Joseph Ware, John O'Connor, and assistant inspector Thomas Kett.", A("t_hvp", mode="staff"))
b("Inside, four postal workers and their inspector tried to hold them off. Two of the men were hit with coshes.", [A("t_hvp", mode="hold"), A("t_hvp", mode="raid", at=1)])
b("Then the gang formed a human chain, down the embankment, to the lorry.", [A("archive", img="T04", tag="UNDER BRIDEGO BRIDGE (BRIDGE 127) · PHOTO 2008"), A("t_chain", dt=2.4)])
b("Sack after sack after sack.", A("t_chain", mode="fast"))
b("British Transport Police say the sacks weighed about two and a half tons.", A("t_chain", mode="fast"), cap="British Transport Police say the sacks weighed about 2.5 tons.")
b("One hundred and twenty of them.", A("num", value=120, suffix=" SACKS", caption="8 WERE LEFT BEHIND", bg=A("t_chain")), cap="120 of them.")
b("Eight were left behind. There was no time.", A("t_hvp", mode="left"), cap="8 were left behind. There was no time.")
b("About half an hour after the train had stopped, they were gone.", A("t_lorry", mode="leave"), pause=0.6)
b("At about twenty past four, a police radio crackled. A robbery had been committed, it said, and you'll never believe it. They've stolen the train.",
  A("t_police", mode="radio"), cap="At about 4:20, a police radio crackled. \"A robbery has been committed and you'll never believe it... they've stolen the train!\"")
b("Buckinghamshire police were at the scene by five. Within days, the case went to Scotland Yard.", [A("t_police", mode="scene"), A("t_yard", mode="office", at=1)])
b("The Postmaster General offered a reward of ten thousand pounds.", A("t_papers", mode="reward"), cap="The Postmaster General offered a reward of £10,000.")
b("By the police count, the money came to two million, five hundred and ninety-five thousand pounds. In six hundred and thirty-six packages.",
  A("num", value=2595997, prefix="£", caption="636 PACKAGES · 120 MAILBAGS", bg=A("t_cash", mode="pile")), cap="By the police count, the money came to £2,595,997. In 636 packages.", sfx="thud")
b("It was the biggest robbery Britain had ever seen. And now, every policeman in the country was looking for them.", A("t_police", mode="roadblock"), pause=0.8, loop=True)

# ---------------- CH5 ----------------
ch(5, "Leatherslade Farm", "Ghost Story", "suspense")
b("By dawn, the gang was back at Leatherslade Farm.", [A("archive", img="T01", tag="THE WEST COAST MAIN LINE AT THE ROBBERY SITE · PHOTO 2008"), A("t_farm", mode="dawn", dt=2.2)])
b("They tipped out the sacks and counted.", A("t_farm", mode="count"))
b("A full share came to about a hundred and fifty thousand pounds.", A("t_cash", mode="share"), cap="A full share came to about £150,000.")
b("They had planned to lie low there for days. Instead, they cleared out early, and left the farm to be cleaned up behind them.", [A("t_farm", mode="leave"), A("t_farm", mode="house", at=1)])
b("While they waited, some of them passed the time with a game of Monopoly. Played with real money.", A("t_farm", mode="monopoly"))
b("An associate was meant to come back and burn the place down. It never happened.", A("t_farm", mode="unburnt"), pause=0.5)
b("Charlie Wilson later confronted Brian Field about it. Field admitted the job had never been done.", A("t_gang", mode="confront"))
b("On the thirteenth of August, a herdsman who used the next field told the police about the farm.", A("t_farm", mode="herdsman"), cap="On 13 August, a herdsman who used the next field told the police about the farm.")
b("Inside, officers found mail sacks, banknote wrappers, bedding, food, and a lorry, hastily painted yellow.", [A("t_farm", mode="search"), A("t_farm", mode="yard", at=1)])
b("And fingerprints. On a ketchup bottle. And on the Monopoly board.", A("t_prints"), sfx="thud", pause=0.5)
b("At Scotland Yard, Detective Chief Superintendent Tommy Butler led a new Train Robbery Squad.", A("t_yard", mode="butler"))
b("Print by print, the names came in.", A("matchcut", word="LEATHERSLADE FARM", big="IDENTIFIED", sub="FINGERPRINTS · AUGUST 1963"))
b("Roger Cordrey was caught within a week, with a fortune in cash.", A("t_arrest", mode="cordrey"))
b("Then Biggs, Wizbee, Hussy, Welch, Wilson, Goody. By December, Roy James too.",
  A("list", title="ARRESTED · 1963", items=["RONNIE BIGGS", "TOMMY WISBEY", "JIM HUSSEY", "BOB WELCH", "CHARLIE WILSON", "GORDON GOODY", "ROY JAMES"], bg=A("t_yard", mode="board")), cap="Then Biggs, Wisbey, Hussey, Welch, Wilson, Goody. By December, Roy James too.")
b("Roy James, the gang's getaway driver, was traced through a single print left at the farm.", A("t_prints", mode="james"))
b("But three men had vanished. Bruce Reynolds. Buster Edwards. And Jimmy White.", A("t_yard", mode="wanted"), pause=0.9, loop=True)

# ---------------- CH6 ----------------
ch(6, "Thirty Years", "The Descent", "dark")
b("In January, nineteen sixty-four, the trial opened in Aylesbury.", [A("realmap", map="gt_bucks", pins={"aylesbury": "AYLESBURY", "bridge": "BRIDEGO BRIDGE"}), A("t_court", mode="room", dt=2.6)],
  cap="In January 1964, the trial opened in Aylesbury.")
b("It lasted into the spring. Hundreds of witnesses, hundreds of exhibits.", A("t_court", mode="exhibits"))
b("One man, John Daly, was freed. The judge ruled there was no case for him to answer.", A("t_court", mode="freed"))
b("On the sixteenth of April, the judge, Mr Justice Edmund Davies, passed sentence.", A("t_court", mode="judge"), cap="On 16 April, the judge, Mr Justice Edmund Davies, passed sentence.")
b("Let us clear out of the way any romantic notions of daredevilry, he said. This is nothing less than a sordid crime of violence, inspired by vast greed.",
  A("t_court", mode="quote"), cap="\"Let us clear out of the way any romantic notions of daredevilry. This is nothing less than a sordid crime of violence inspired by vast greed.\"", pause=0.6)
b("Seven men got thirty years each.", A("num", value=30, suffix=" YEARS", caption="SEVEN MEN · 16 APRIL 1964", bg=A("t_court", mode="shadow")), cap="7 men got 30 years each.", sfx="boom")
b("Biggs, Goody, Wilson, Wizbee, Welch, Hussy, and James.", A("t_court", mode="dock"), cap="Biggs, Goody, Wilson, Wisbey, Welch, Hussey, and James.")
b("The others got between three and twenty-five years.", A("t_papers", mode="sentences"), cap="The others got between 3 and 25 years.")
b("Brian Field and Lennie Field got twenty-five years each. On appeal, both sentences were cut to five.", A("t_court", mode="appeal"), cap="Brian Field and Lennie Field got 25 years each. On appeal, both sentences were cut to 5.")
b("One of them, Bill Boal, got twenty-four years. Many now believe he was innocent. He died in prison in nineteen seventy.", A("t_court", mode="boal"), cap="One of them, Bill Boal, got 24 years. Many now believe he was innocent. He died in prison in 1970.")
b("The gang's own solicitor, John Wheater, got three years.", A("t_court", mode="dock2"), cap="The gang's own solicitor, John Wheater, got 3 years.")
b("Back in Crewe, Jack Mills went back to work. But only on light duties.", [A("archive", img="T09", tag="CHEDDINGTON, ON THE SAME MAIN LINE · 1953"), A("t_mills", mode="depot", dt=3.0)])
b("He was never the same man, his family and workmates said.", A("t_mills", mode="light"))
b("He retired in nineteen sixty-seven.", A("t_mills", mode="home"), cap="He retired in 1967.")
b("In nineteen seventy, he died of an illness that had nothing to do with the robbery. But he had never got over that night.", A("t_mills", mode="chair"), cap="In 1970, he died of an illness that had nothing to do with the robbery. But he had never got over that night.", pause=0.6)
b("Today, a plaque at Crewe station remembers him, and his second man, David Whitby.", A("evidence", img="T06", tag="JACK MILLS AND DAVID WHITBY MEMORIAL PLAQUE · CREWE STATION · PHOTO 2019", focus=[0.5, 0.42, 0.22]))

b("It says both men showed extreme bravery at the controls of the Royal Mail train, in the early hours of that Thursday.", A("evidence", img="T06", tag="\"BOTH SHOWED EXTREME BRAVERY\" · CREWE STATION", focus=[0.5, 0.56, 0.3]), pause=1.0)
# ---------------- CH7 ----------------
b("For most of the robbers, prison was not the end of the story.", A("t_escape", mode="wall"))
ch(7, "Over the Wall", "Volatile Reaction", "action")
b("In August, nineteen sixty-four, Charlie Wilson was broken out of Winson Green prison, in Birmingham.", [A("archive", img="T12", tag="WINSON GREEN PRISON, BIRMINGHAM · POSTCARD, c. 1920"), A("t_escape", mode="wilson", dt=3.2)],
  cap="In August 1964, Charlie Wilson was broken out of Winson Green prison, in Birmingham.")
b("Less than a year later, Ronnie Biggs went over the wall at Wandsworth, in London, to a furniture van waiting outside.", [A("archive", img="T15", tag="HM PRISON WANDSWORTH, LONDON · PHOTO 2008"), A("t_escape", mode="biggs", dt=2.6), A("t_escape", mode="van", dt=5.2)])
b("He had served just fifteen months of his thirty years.", A("calendar", **{"from": 1964}, to=1965, head="RONNIE BIGGS", caption="15 MONTHS OF 30 YEARS"), cap="He had served just 15 months of his 30 years.")
b("He fled abroad. To Australia, and then to Brazil.", A("realmap", map="gt_world", route=["london", "melbourne", "rio"], pins={"london": "LONDON", "melbourne": "AUSTRALIA", "rio": "RIO DE JANEIRO"}))
b("In nineteen sixty-six, Buster Edwards gave himself up. He later ran a flower stall outside Waterloo station.", [A("t_arrest", mode="surrender"), A("t_flowers", at=1)], cap="In 1966, Buster Edwards gave himself up. He later ran a flower stall outside Waterloo station.")
b("Jimmy White was caught that year too.", A("t_arrest", mode="white"))
b("Bruce Reynolds was the last. He was arrested in Torquay, in November nineteen sixty-eight.", [A("realmap", map="gt_uk", pins={"torquay": "TORQUAY"}, zoom=1.5, at=[900, 760]), A("t_arrest", mode="reynolds", dt=2.8)], cap="Bruce Reynolds was the last. He was arrested in Torquay, in November 1968.")
b("He had spent five years on the run.", A("t_arrest", mode="run"))
b("He served about ten years.", A("t_return", mode="cell2"))
b("Charlie Wilson was recaptured in nineteen sixty-eight as well.", A("archive", img="T13", tag="HM PRISON BIRMINGHAM, WINSON GREEN · PHOTO 2024"), cap="Charlie Wilson was recaptured in 1968 as well.")
b("Years after his release, in nineteen ninety, he was shot dead at his home in Spain.", A("t_escape", mode="spain"), cap="Years after his release, in 1990, he was shot dead at his home in Spain.")
b("But Ronnie Biggs stayed out of reach, in Rio, for more than thirty years. He made himself famous for it.", A("t_rio"), cap="But Ronnie Biggs stayed out of reach, in Rio, for more than 30 years. He made himself famous for it.")
b("In May, two thousand and one, old and ill, he flew home to Britain. He was taken straight back to prison.", [A("t_return", mode="plane"), A("t_return", mode="cell", at=1)], cap="In May 2001, old and ill, he flew home to Britain. He was taken straight back to prison.")
b("He was freed in two thousand and nine, and died in December, twenty thirteen.", A("calendar", **{"from": 2001}, to=2013, head="RONNIE BIGGS", caption="FREED 2009 · DIED DECEMBER 2013"), cap="He was freed in 2009, and died in December 2013.", pause=0.8)

# ---------------- CH8 ----------------
ch(8, "The Money", "Long Note Four", "reflective")
b("And the money?", A("t_cash", mode="pile"), pause=0.6)
b("Most of it was never found.", A("t_money", mode="empty"), pause=0.6)
b("Some turned up in a wood in Surrey. Some was left in a telephone box.", [A("t_money", mode="wood"), A("t_money", mode="box", at=1)])
b("The rest was spent, hidden, or simply disappeared.", A("t_money", mode="empty"))
b("The money carriage itself was kept as evidence for seven years. Then it was burned, at a scrapyard in Norfolk.", A("t_hvp", mode="burn"))
b("The Ulsterman was never charged. Even now, people argue about who he was.", A("t_ulster", mode="q"))
b("In twenty fourteen, Gordon Goody named him as a Post Office worker from Salford called Patrick McKenna, who had died years before. Others doubt that story.", A("t_ulster", mode="named"), cap="In 2014, Gordon Goody named him as a Post Office worker from Salford called Patrick McKenna, who had died years before. Others doubt that story.")
b("Over the years, the robbers became celebrities. There were books, films, and interviews.", A("t_fame"))
b("Bruce Reynolds died in twenty thirteen, aged eighty-one. Gordon Goody died in twenty sixteen.", A("calendar", **{"from": 1963}, to=2016, head="THE ROBBERS", caption="REYNOLDS DIED 2013 · GOODY DIED 2016"), cap="Bruce Reynolds died in 2013, aged 81. Gordon Goody died in 2016.")
b("But in the money carriage, postal workers were hurt. And a train driver from Crewe never got his old life back.", [A("archive", img="T03", tag="BRIDEGO BRIDGE, VIEW WESTWARDS · PHOTO 2008"), A("t_mills", mode="chair", at=1)])
b("Bridego Bridge has since been renamed Mentmore Bridge. Sixty-three years later, it still carries trains to London every day.", A("t_train", mode="today"), cap="Bridego Bridge has since been renamed Mentmore Bridge. 63 years later, it still carries trains to London every day.", pause=0.8)
b("So were they daring outlaws, or just violent thieves? Tell us in the comments. And for more cases like this, subscribe to The Fileroom.",
  [A("t_train", mode="today"), A("end", status="CASE STATUS: SOLVED · MOST OF THE MONEY NEVER FOUND", at=1)])

ep = {"voice": "am_michael", "beats": B, "intro_music": "Gathering Darkness", "intro_mood": "suspense", "drone_chapters": [6]}
if __name__ == "__main__":
    os.makedirs("/tmp/fr/train", exist_ok=True); json.dump(ep, open("/tmp/fr/train/episode.json", "w"), indent=1)
    words = sum(len(x["say"].split()) for x in B if "say" in x); print(len([x for x in B if "say" in x]), "beats", words, "words ~", round(words / 145, 1), "min")
    from collections import Counter
    print(Counter(v["t"] for x in B for v in x.get("v", [])).most_common())
