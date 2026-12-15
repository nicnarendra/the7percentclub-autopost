# The Somerton Man, full episode (Sat 19 Dec 2026). Look: painted. Facts checked 15 Dec 2026:
# ABC News 6 Jul 2026 and 21 Nov 2022; Smithsonian (8 Aug 2022; 2011 feature updated Feb 2025); Derek Abbott, IEEE Spectrum 20 Mar 2023;
# InDaily and UPI 27 Jul 2022; Wikipedia "Somerton Man" for the inquest, suitcase and dates.
# The coroner has NOT confirmed the name: always "researchers say" / "they named him", never "officially identified".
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
b("On a summer morning in nineteen forty-eight, a man was found dead on an Australian beach.",
  [A("s_beach", mode="wide"), AR("S01", "WHERE HE WAS FOUND (X) · POLICE PHOTO · 1948", focus=[0.22, 0.91, 0.06], dt=3.2)], cap="On a summer morning in 1948, a man was found dead on an Australian beach.", amb="wind")
b("He wore a good suit, and his shoes had just been polished.", A("s_shoes"))
b("But there was no wallet. No name. And someone had cut the labels out of his clothes.", [A("s_suit"), A("s_labels", at=2)])
b("Hidden in his trousers was a tiny scrap of paper, with two printed words.",
  [A("s_pocket", scrap=True), EV("S03", "THE SCRAP · POLICE PHOTO · 1949", dt=3.0)])
b("Tamam Shud. It is finished.", A("s_book", mode="words"), cap="Tamám Shud. It is finished.", sfx="boom", pause=0.9)
b("Police sent his fingerprints around the world. Nobody knew him.", [A("s_records", mode="prints"), A("s_records", mode="none", at=1)])
b("Some said he was a spy. Some said a jilted lover. He was buried without a name.",
  [A("s_spy", mode="lamp"), A("s_hotel", mode="alone", at=1), AR("S07", "HIS BURIAL · WEST TERRACE CEMETERY · JUNE 1949", at=2)])
b("Then, seventy-four years later, a few hairs caught in a plaster mask led two researchers to a name.",
  [A("s_cast", mode="hairs"), A("s_tree", mode="one", dt=4.2)], cap="Then, 74 years later, a few hairs caught in a plaster mask led two researchers to a name.", sfx="thud")
b("And the man they found was not who anyone expected.", A("s_road", mode="back"))
b("This is the story of the Somerton Man, and of the person he may have been all along.",
  A("big", text="THE SOMERTON", text2="MAN", sub="ADELAIDE · 1948", bg=A("s_beach", mode="empty")), pause=0.9)

# ---------------- CH1 ----------------
ch(1, "The Man on the Beach", "Dark Fog", "suspense")
b("It begins the evening before. November thirtieth, nineteen forty-eight. A Tuesday, in Adelaide, South Australia.",
  [P("S15", "NORTH TERRACE, ADELAIDE · 1938"), A("realmap", map="sm_adelaide", pins={"station": "ADELAIDE", "somerton": "SOMERTON BEACH"}, at=1)],
  cap="It begins the evening before. November 30, 1948. A Tuesday, in Adelaide, South Australia.")
b("On evenings like that, people went to the sea.", P("S12", "HENLEY BEACH, ADELAIDE · JANUARY 1948", kb=[1.0, 1.12, [0, 0], [0, 0]]))
b("About seven o'clock, a jeweller named John Lyons was walking along Somerton beach with his wife.",
  A("s_prom", mode="walk"))
b("They noticed a well-dressed man lying on the sand, with his head against the seawall.", A("s_beach", mode="night"))
b("He lifted his right arm, as high as it would go. Then he let it fall.", A("s_prom", mode="arm"))
b("They thought he was drunk, and walked on.", A("s_prom", mode="leave"))
b("Half an hour later, another couple saw him too. He did not seem to move.", A("s_prom", mode="lamp"))
b("The next morning, just after half past six, John Lyons came back from a swim.", [A("s_swim"), A("clock", time="6:30 AM", label="WEDNESDAY, DECEMBER 1, 1948", dt=3.4)],
  cap="The next morning, just after 6:30, John Lyons came back from a swim.")
b("The man was still there. In the same place. And now he was cold.", [A("s_beach", mode="find"), AR("S01", "POLICE PHOTO · DECEMBER 1948", focus=[0.22, 0.91, 0.06], at=1)], sfx="thud", pause=0.7)
b("There were no marks of violence. A half-smoked cigarette rested on his collar.", [A("s_cop"), A("s_cig", at=1)])
b("In his pockets, police found a train ticket he had never used, and a bus ticket that had brought him to the coast.",
  [A("s_pockets", n=2), A("realmap", map="sm_tickets", pins={"station": "ADELAIDE", "henley": "HENLEY BEACH", "somerton": "SOMERTON"}, dt=4.6)])
b("A comb. Some chewing gum. Matches. Cigarettes of one brand, inside the packet of another.", A("s_pockets", n=6))
b("And nothing at all to say who he was.", A("s_pockets", n=6, empty=True), pause=0.5)
b("Doctors judged him to be in his forties, tall, and fit. They thought he had worked with his mind, and not with his hands.",
  [A("s_exam", mode="height"), A("s_exam", mode="hands", at=1)])
b("The pathologist, John Dwyer, was convinced that the death was not natural.", A("s_exam", mode="write"))
b("He suspected poison. But every test came back with the same answer. Nothing.", [A("s_lab"), A("s_lab", stamp=True, at=2)])
b("So now there were two questions. How did he die? And who was he?", A("list", title="DECEMBER 1948", items=["HOW DID HE DIE?", "WHO WAS HE?"], bg=A("s_beach", mode="empty")), pause=0.9)

# ---------------- CH2 ----------------
ch(2, "The Brown Suitcase", "Crypto", "curious")
b("The newspapers printed his picture. People came to look at him, hoping, and dreading, that he was theirs.",
  [A("s_news", head="WHO IS THIS MAN?", sub="BODY FOUND ON SOMERTON BEACH"), A("s_viewers", at=1)])
b("A missing husband. A brother. An old workmate. Each time, it was somebody else.", A("s_viewers", shake=True))
b("His fingerprints went out across Australia, and then overseas.", [A("s_records", mode="prints"), A("realmap", map="sm_aus", pins={"adelaide": "ADELAIDE", "melbourne": "MELBOURNE", "sydney": "SYDNEY", "perth": "PERTH"}, dt=2.2)])
b("No match, anywhere.", A("s_records", mode="none"))
b("Then in January, six weeks later, the staff at Adelaide railway station made a discovery.",
  [P("S09", "ADELAIDE RAILWAY STATION · 1928"), A("s_cloak", mode="shelf", dt=3.0)])
b("A brown suitcase. It had been left in the cloakroom on the morning of November thirtieth, and nobody had ever come back for it.",
  [EV("S02", "THE SUITCASE · POLICE PHOTO · 1949", rot=1.5), P("S10", "ADELAIDE RAILWAY STATION · 1935", at=1), A("s_cloak", mode="drop", dt=4.6)], cap="A brown suitcase. It had been left in the cloakroom on the morning of November 30, and nobody had ever come back for it.", sfx="thud")
b("Detectives opened it. Pyjamas. Slippers. A dressing gown. Shaving things.", A("s_case", mode="open"))
b("A cut-down table knife, scissors, and a stencilling brush. The tools of someone who worked with care.", A("s_case", mode="tools"))
b("And a card of orange thread, of a kind that was not sold in Australia.",
  [EV("S06", "THE THREAD · POLICE PHOTO · 1949", focus=[0.5, 0.5, 0.3]), AR("S14", "A BARBOUR THREAD CARD · 19TH CENTURY", dt=3.4)])
b("The same thread had been used to mend a pocket in the dead man's trousers.", A("s_sew"))
b("The suitcase was his.", A("big", text="IT WAS HIS", bg=A("s_case", mode="open")), sfx="thud", pause=0.5)
b("Here, too, the labels were gone. But three pieces of clothing still carried a name. Keane.",
  [A("s_labels"), A("s_case", mode="names", at=1), EV("S05", "LAUNDRY MARKS FROM THE CLOTHES · POLICE PHOTO · 1949", at=2)])
b("Police searched for a missing T. Keane in Australia, and across the English-speaking world.", [A("s_search2"), A("s_records", mode="keane", dt=3.4)], cap="Police searched for a missing T. Keane in Australia, and across the English-speaking world.")
b("There wasn't one.", A("s_records", mode="none"))
b("So they decided that the name was a false trail. It would be more than seventy years before anyone learned that it might not be.",
  [A("s_file", mode="close"), A("s_case", mode="names", dim=1, at=1)], cap="So they decided that the name was a false trail. It would be more than 70 years before anyone learned that it might not be.", pause=0.9)

# ---------------- CH3 ----------------
ch(3, "Two Words", "Ghost Story", "eerie")
b("The police had the body embalmed, to give them time.", A("s_exam", mode="cover"))
b("Months after he was found, a professor named John Cleland went over the clothes again.", A("s_prof"))
b("In the waistband of the trousers he found a tiny pocket that everyone had missed.", A("s_pocket"))
b("Inside was a piece of paper, rolled up tight. Two words, in an elegant print.",
  [A("s_pocket", scrap=True), EV("S03", "THE SCRAP · POLICE PHOTO · 1949", at=1)], sfx="boom", pause=0.6)
b("A newspaper reporter knew what they were. They were Persian, and they came from a book of poems.",
  [A("s_reporter"), A("s_book", mode="open", at=1)])
b("The Rubaiyat of Omar Khayyam. Verses about living well, because life is short.", [AR("S16", "AN EDITION OF THE RUBAIYAT · 1910 · NOT HIS COPY"), A("s_poem", at=1)])
b("Tamam Shud are the last words on the last page.", A("s_book", mode="open"), cap="Tamám Shud are the last words on the last page.")
b("Somewhere, there was a copy with a hole in it.", A("s_book", mode="torn"), pause=0.5)
b("But in June, before it was found, they had to bury him.", A("calendar", **{"from": 1949, "to": 1949}, head="JUNE 14", caption="BURIED WITHOUT A NAME"), music="Dark Times", mood="sad", story="buried as an unknown man")
b("First, they made a plaster cast of his head and shoulders, so that a face, at least, would remain.", A("s_cast", mode="make"))
b("The Salvation Army held the service. Local bookmakers paid, so that he would not have a pauper's grave.",
  [A("s_grave", mode="service"), AR("S07", "THE BURIAL · WEST TERRACE CEMETERY · JUNE 14, 1949", at=1)])
b("His headstone said only this. Here lies the unknown man, who was found at Somerton beach.",
  [AR("S08", "THE GRAVE · WEST TERRACE CEMETERY · 2008", focus=[0.4, 0.18, 0.22])], pause=1.0)
b("A month later, a man walked into a police station with a book.", A("s_desk"), music="Ossuary 6 - Air", mood="eerie", story="the torn book and the code")
b("He said he had found it in his car, parked near the beach at Glenelg, around the time the man died.",
  [A("realmap", map="sm_beach", pins={"jettyrd": "GLENELG", "somerton": "WHERE HE WAS FOUND"}), A("s_car", dt=3.0)])
b("The end of the last page was torn away. The paper matched.", [A("s_book", mode="torn"), A("s_fit", at=1)], sfx="thud")
b("And on the back cover, faint under a special light, were five lines of capital letters.",
  [A("s_uv"), EV("S04", "THE LETTERS · POLICE PHOTO · 1949", dt=4.0)])
b("Navy codebreakers tried to read them. They failed. So has everyone since.", [A("s_navy"), A("s_code", at=1)])
b("But there was something else in the back of that book. Something much easier to read.", A("s_book", mode="closed"))
b("A telephone number.", A("s_phone"), sfx="thud", pause=1.0)

# ---------------- CH4 ----------------
ch(4, "The Nurse", "Night Vigil", "tense")
b("The number belonged to a young nurse. She lived in Glenelg, a short walk from where he died.",
  [A("s_phone"), A("realmap", map="sm_beach", pins={"somerton": "WHERE HE WAS FOUND", "jettyrd": "GLENELG"}, at=1)])
b("She told the police that she did not know him, and could not say why he had her number.", [A("s_door"), A("s_door", deny=True, dt=2.6)])
b("She had once owned a copy of the same book. In nineteen forty-five, she gave it to an army lieutenant called Alf Boxall.",
  [A("s_hotel", mode="book"), A("s_hotel", mode="give", at=1)], cap="She had once owned a copy of the same book. In 1945, she gave it to an army lieutenant called Alf Boxall.")
b("For a moment, detectives thought they had it. The dead man had to be Boxall.", [A("s_board", mode="boxall")])
b("Then they found Alf Boxall. He was alive and well, in Sydney. And his copy still had its last page.",
  [A("s_boxall", mode="door"), A("s_boxall", mode="page", at=2)], sfx="thud", pause=0.6)
b("So the police showed the nurse the plaster cast.", A("s_cast", mode="show"))
b("The detective who was there said that she looked completely taken aback, as if she were about to faint.", A("s_cast", mode="faint"))
b("The man who made the cast remembered that she looked once, then looked away, and would not look again.", A("s_cast", mode="away"))
b("She said it again. She did not know him.", A("s_cast", mode="deny"), pause=0.5)
b("She asked for her name to be kept out of the records, and for decades, it was.", A("s_file", mode="black"))
b("She died in two thousand and seven. Years later, her daughter said on television that she believed her mother had known who he was.",
  [A("calendar", **{"from": 1949, "to": 2007}, head="THE NURSE", caption="SHE NEVER EXPLAINED"), A("s_tv", at=1)], cap="She died in 2007. Years later, her daughter said on television that she believed her mother had known who he was.")
b("If she did, she never told anyone who could prove it.", A("s_door", deny=True, shut=True), pause=1.0)

# ---------------- CH5 ----------------
ch(5, "The Theories", "Covert Affair", "suspense")
b("With no facts to hold it down, the story grew.", A("s_board", mode="theories"))
b("It was the start of the Cold War. Rockets were being tested in the South Australian desert. So perhaps he was a spy.",
  [A("s_spy", mode="walk"), A("realmap", map="sm_woomera", pins={"woomera": "WOOMERA ROCKET RANGE", "adelaide": "ADELAIDE"}, at=1), A("s_spy", mode="lamp", at=2)])
b("The letters could be a secret code. The missing labels, a professional's habit.", [A("s_code"), A("s_labels", at=1)])
b("No evidence ever proved it.", A("s_spy", mode="gone"), pause=0.5)
b("In nineteen seventy-eight, government codebreakers looked at the letters again. There were too few of them, they said, to ever find an answer.",
  [A("calendar", **{"from": 1949, "to": 1978}, head="THE CODE", caption="TRIED AGAIN"), A("s_navy", old=True, at=1)], cap="In 1978, government codebreakers looked at the letters again. There were too few of them, they said, to ever find an answer.")
b("The suitcase was thrown away in the nineteen eighties. Witnesses died. The case went cold.",
  [A("s_bin"), A("s_file", mode="dust", at=1), AR("S08", "THE GRAVE · 2008", focus=[0.4, 0.18, 0.22], at=2)], cap="The suitcase was thrown away in the 1980s. Witnesses died. The case went cold.")
b("Then, in the late two thousands, it caught the attention of Derek Abbott, an electrical engineer at the University of Adelaide.",
  [AR("S19", "THE UNIVERSITY OF ADELAIDE"), A("s_abbott", mode="read", dt=3.6)], cap="Then, in the late 2000s, it caught the attention of Derek Abbott, an electrical engineer at the University of Adelaide.", music="Movement Proposition", mood="curious", story="an engineer takes up the case")
b("He gave it about ten hours a week. For fifteen years.", [A("s_abbott", mode="night"), A("num", value=15, caption="YEARS", bg=A("s_abbott", mode="night"), at=1)], cap="He gave it about 10 hours a week. For 15 years.")
b("His students counted the letters in that code. Their best guess was that each one was the first letter of a word. Not a cipher. A note to himself.",
  [A("s_abbott", mode="students"), A("s_code", hint=True, at=1), A("s_horse", at=3)])
b("And Abbott noticed something in the photographs. The dead man had unusual ears, and he was missing two teeth that most people have.",
  [A("s_abbott", mode="photo"), A("s_ear", at=1)])
b("The nurse had a son. He had the same ears, and the same missing teeth.", [A("s_boy"), A("s_ear", two=True, at=1)], sfx="thud")
b("Had Abbott found the dead man's family?", A("s_boy", q=True))
b("The son had died by then. But he had a daughter, Rachel. Abbott wrote to her, and they met. By the end of the next day, they had decided to marry.",
  [A("s_rachel", mode="letter", at=1), A("s_rachel", mode="meet", at=3)])
b("For years, it looked as if the professor had married the Somerton Man's granddaughter.", A("s_rachel", mode="tree"))
b("To know for certain, he would need DNA. And the man had been in the ground for sixty years.", [A("s_dna", mode="idea"), P("S13", "WEST TERRACE CEMETERY · 2015", at=1)], cap="To know for certain, he would need DNA. And the man had been in the ground for 60 years.", pause=1.0)

# ---------------- CH6 ----------------
ch(6, "Four Thousand Names", "Rising Tide", "suspense")
b("The answer had been sitting in a police museum the whole time.", A("s_museum"))
b("When the plaster cast was made, in nineteen forty-nine, a few of the man's hairs were caught in it.", [A("s_cast", mode="make"), A("s_cast", mode="hairs", dt=3.0)], cap="When the plaster cast was made, in 1949, a few of the man's hairs were caught in it.")
b("With permission from the police, Abbott's team drew them out, one strand at a time.", A("s_hair", mode="pull"))
b("The first tests gave very little. The hair was old, and the DNA was in pieces.", [A("s_dna", mode="broken")])
b("It took another ten years for the science to catch up.", A("calendar", **{"from": 2012, "to": 2022}, head="WAITING", caption="TEN YEARS OF SCIENCE"))
b("In twenty twenty-one, the police dug up the grave themselves, to run their own tests.", [A("s_grave", mode="dig"), AR("S18", "WEST TERRACE CEMETERY · 1937", dt=3.0)], cap="In 2021, the police dug up the grave themselves, to run their own tests.")
b("But Abbott already had his hairs. He was working with Colleen Fitzpatrick, an American who uses DNA and family trees to name the dead.",
  [A("s_lab2", mode="bench"), A("s_lab2", mode="call", at=1)])
b("One strand, five centimetres long, with no root, gave them two million markers.", [A("s_hair", mode="measure"), A("num", value=2000000, caption="DNA MARKERS FROM ONE HAIR", bg=A("s_dna", mode="run"), dt=3.4)],
  cap="One strand, 5 centimetres long, with no root, gave them 2 million markers.", sfx="boom")
b("They put it into a public database, where ordinary people upload their own DNA to find lost relatives.", A("s_lab2", mode="upload"))
b("The closest match was a distant cousin, in the state of Victoria.", [A("s_match", mode="one"), A("realmap", map="sm_aus", pins={"adelaide": "ADELAIDE", "melbourne": "VICTORIA"}, dt=2.4)])
b("So they began to build his family tree. Backwards, and then forwards again. Parents. Cousins. Second cousins. Four thousand people.",
  [A("s_tree", mode="grow"), A("s_tree", mode="count", at=2)], cap="So they began to build his family tree. Backwards, and then forwards again. Parents. Cousins. Second cousins. 4,000 people.")
b("They looked for someone of the right age, whose life simply stopped. A birth, and no death.", [A("s_cards", mode="flip"), A("s_cards", mode="nodeath", at=1)])
b("There was one man. Born in Melbourne in nineteen oh five. Last heard of in nineteen forty-seven.", [A("s_tree", mode="one"), A("s_cards", mode="webb", at=1)], cap="There was one man. Born in Melbourne in 1905. Last heard of in 1947.")
b("To test it, they traced a relative on his mother's side, who agreed to give a sample.", A("s_match", mode="two"))
b("In July twenty twenty-two, the result came in. It matched.", [A("s_lab2", mode="wait"), A("s_match", mode="yes", at=1)], cap="In July 2022, the result came in. It matched.", sfx="boom", pause=1.0)
b("After seventy-four years, they had a name. Carl Webb. His family called him Charles.",
  [A("s_reveal"), A("big", text="CARL WEBB", text2="\"CHARLES\"", sub="THE NAME THE RESEARCHERS FOUND", bg=A("s_beach", mode="wide"), at=1)], cap="After 74 years, they had a name. Carl Webb. His family called him Charles.", pause=1.0)

# ---------------- CH7 ----------------
ch(7, "Charles", "Lightless Dawn", "sad")
b("He was not a spy. He was a baker's son.", [A("s_spy", mode="gone"), A("s_family", mode="shop", at=1)])
b("Charles Webb was born in Footscray, in Melbourne, the youngest of six children.", [A("realmap", map="sm_melb", pins={"footscray": "FOOTSCRAY", "springvale": "SPRINGVALE", "southyarra": "SOUTH YARRA"}), A("s_family", mode="six", dt=3.2)])
b("The family ran a bakery. He studied at a technical college, played football, and learned to make instruments.", [A("s_family", mode="bake"), A("s_football", at=1)])
b("He worked with small tools and steady hands, just as the suitcase had said.", [A("s_bench"), A("s_case", mode="tools", dt=2.8)])
b("And Keane? That was the name of his brother-in-law. The clothes may simply have been handed down.", [A("s_case", mode="names"), A("s_handdown", at=1)], sfx="thud", pause=0.6)
b("The war took a brother, who died as a prisoner in Asia, and a nephew, who was lost serving with the air force.", [A("s_family", mode="gone"), A("s_telegram", dt=3.2)])
b("In nineteen forty-one, he married Dorothy, a pharmacist. They lived in a small flat in South Yarra.", [A("s_wedding"), A("s_flat", mode="home", at=1)], cap="In 1941, he married Dorothy, a pharmacist. They lived in a small flat in South Yarra.")
b("It was not a happy home. In her divorce papers, Dorothy described a man with no close friends, who was in bed by seven each night.",
  [A("s_flat", mode="apart"), A("s_flat", mode="bed", at=1)])
b("She said that he could be moody, violent, and threatening. In nineteen forty-six, she left, with a few shillings in her purse.",
  [A("s_flat", mode="storm"), A("s_flat", mode="leave", at=1)], cap="She said that he could be moody, violent, and threatening. In 1946, she left, with a few shillings in her purse.")
b("And she said one more thing. He wrote poems. Most of them were about death.", A("s_poet"), pause=0.9)
b("In April nineteen forty-seven, Charles Webb moved out of the flat, and disappeared from every record.", A("s_road", mode="fade"), cap="In April 1947, Charles Webb moved out of the flat, and disappeared from every record.")
b("Nobody knows why he went to Adelaide. Or why he had that nurse's number in his book.", [A("s_train"), A("s_phone", at=1)])
b("But the tests did answer one question. The nurse's son was not his child. Rachel was not his granddaughter.", [A("s_dna", mode="run"), A("s_rachel", mode="tree", cut=True, at=1)], sfx="thud")
b("Without him, though, she and Abbott would never have met.", A("s_rachel", mode="meet"), pause=0.6)
b("And there was one more thing to find. In the back room of a family home, Charles's relatives opened an old photo album.", [A("s_album", mode="open")], music="Long Road Ahead B", mood="reflective", story="the family find his face, and he belongs to someone again")
b("Two of the pages were stuck together. They eased them apart.", A("s_album", mode="stuck"))
b("And there, above a family in their Sunday clothes, were the names. Grandpa. Grandma. Roy. And Charlie.", [A("s_album", mode="names")], sfx="thud", pause=0.8)
b("He had not been unknown at all. His sister left him money in her will. She believed that he was still alive.", [A("s_family", mode="six"), A("s_will", at=1)], pause=0.8)
b("The case is not closed. South Australian police are still finishing their report, and it is the coroner who will decide whether the name is right.",
  [A("s_coroner", mode="file"), A("s_coroner", mode="wait", at=1)], music="Long Note Four", mood="reflective", story="still officially open")
b("How he died has never been settled either. Several experts believe that he ended his own life. Nobody can say for certain.", [A("s_lab", stamp=False), A("s_beach", mode="empty", at=1)])
b("Derek Abbott says he is ninety-nine point nine nine per cent sure who he was. An electrical engineer, just like the man who found his name.", [A("s_abbott", mode="sure"), A("s_bench", at=1)], cap="Derek Abbott says he is 99.99 per cent sure who he was. An electrical engineer, just like the man who found his name.")
b("For seventy-four years, people looked at that beach and saw a spy, a lover, a mystery.", [A("s_beach", mode="wide"), A("s_board", mode="theories", dt=3.0)], cap="For 74 years, people looked at that beach and saw a spy, a lover, a mystery.")
b("It may only have been a lonely man, a long way from home, whose family never knew where he went.", [A("s_road", mode="back"), AR("S08", "WEST TERRACE CEMETERY, ADELAIDE", dt=4.2)], pause=1.0)
b("So what do you think the letters in the book meant? Tell us in the comments. And for more cases like this, subscribe to The Fileroom.",
  [A("s_code", hint=True), A("end", status="CASE STATUS: WAITING FOR THE CORONER", at=1)])

ep = {"voice": "am_michael", "beats": B, "intro_music": "Gathering Darkness", "intro_mood": "suspense", "drone_chapters": [3]}
if __name__ == "__main__":
    os.makedirs("/tmp/fr/somerton-man", exist_ok=True); json.dump(ep, open("/tmp/fr/somerton-man/episode.json", "w"), indent=1)
    words = sum(len(x["say"].split()) for x in B if "say" in x); print(len(B), "beats", words, "words ~", round(words / 140, 1), "min")
    from collections import Counter
    print(Counter(v["t"] for x in B for v in x.get("v", [])).most_common())
