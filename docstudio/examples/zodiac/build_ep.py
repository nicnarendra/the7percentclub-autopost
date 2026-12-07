import json, os, sys
B = []
P = lambda img, label=None, **k: dict(t="photo", img=img, label=label, **k)
A = lambda t, **k: dict(t=t, **k)
def b(say, v, cap=None, **k):
    x = {"say": say, "v": v if isinstance(v, list) else [v]}
    if cap: x["cap"] = cap
    x.update(k); B.append(x)
def ch(n, title, music): B.append({"chapter": n, "title": title, "music": music})

# ---------------- COLD OPEN ----------------
b("December, twenty twenty. In a house in Virginia, a computer screen fills with words that nobody has read in fifty-one years.",
  [A("z_coder", place="VIRGINIA · DECEMBER 2020", glow=1), A("z_decode", plain="IHOPEYOUAREHAVINGLOTSOFFUN", caption="51 YEARS UNREAD", dt=4.2)],
  cap="December 2020. In a house in Virginia, a computer screen fills with words that nobody has read in 51 years.", sfx="thud")
b("They were written in nineteen sixty-nine, by a serial killer who called himself the Zodiac.",
  [A("calendar", **{"from": 2020, "to": 1969}, caption="SAN FRANCISCO, 1969", head="1969"), A("z_symbol", caption="HE CALLED HIMSELF THE ZODIAC", dt=2.6)],
  cap="They were written in 1969, by a serial killer who called himself the Zodiac.")
b("He mailed them to a San Francisco newspaper, hidden inside a grid of three hundred and forty strange symbols.",
  [A("z_mail3", one=True, caption="TO THE SAN FRANCISCO CHRONICLE"), A("evidence", img="Z01", tag="THE 340 CIPHER · NOV. 1969", dt=3.0)],
  cap="He mailed them to a San Francisco newspaper, hidden inside a grid of 340 strange symbols.")
b("He dared anyone to read it. For half a century, nobody could.",
  [A("z_grid", caption="THE 340"), A("calendar", **{"from": 1969, "to": 2020}, caption="UNSOLVED", head="STILL")])
b("Not the FBI's codebreakers. Not the thousands of amateurs who tried.",
  [A("z_fbi", caption="FBI CRYPTANALYSTS · 1969"), A("z_crowd", caption="THOUSANDS OF AMATEURS")])
b("And then three strangers, on three continents, cracked it.",
  A("z_globe", caption="VIRGINIA · MELBOURNE · BELGIUM"), pause=0.6)
b("The first words to come out of the machine were these. Trying to catch me.",
  [A("z_compute", value=650000, found=True), A("z_reveal", words=["TRYING TO CATCH ME"])], sfx="boom", pause=0.9)
b("This is the story of how the Zodiac's last great cipher was cracked, what it says, and what it still doesn't tell us.",
  [A("big", text="THE ZODIAC", text2="CIPHER", sub="CRACKED AFTER 51 YEARS", bg=A("z_grid", dim=1))], pause=0.8)

# ---------------- CH1 ----------------
ch(1, "A Summer of Fear", "Oppressive Gloom")
b("Between December nineteen sixty-eight and October nineteen sixty-nine, a gunman terrorised the San Francisco Bay Area.",
  [A("z_bay", caption="THE SAN FRANCISCO BAY AREA · 1968–1969"), A("z_bay", pins=["VALLEJO", "LAKE BERRYESSA", "SAN FRANCISCO"], dt=4.0)],
  cap="Between December 1968 and October 1969, a gunman terrorised the San Francisco Bay Area.")
b("His targets were young couples, parked in quiet places at night.",
  A("z_road", caption="ILLUSTRATION"))
b("The first attack came in December nineteen sixty-eight, on Lake Herman Road, outside Vallejo. The next, in July nineteen sixty-nine, at a parking lot called Blue Rock Springs.",
  [A("z_road", caption="LAKE HERMAN ROAD · DECEMBER 1968"), A("z_road", lot=True, caption="BLUE ROCK SPRINGS · JULY 1969")],
  cap="The first attack came in December 1968, on Lake Herman Road, outside Vallejo. The next, in July 1969, at a parking lot called Blue Rock Springs.")
b("In September, he struck in daylight, at the shore of Lake Berryessa.",
  [P("Z08", "LAKE BERRYESSA, NAPA COUNTY · SEPTEMBER 1969", kb=[1.0, 1.14, [0, 0], [-1, 0]])])
b("And in October, in San Francisco, he shot a taxi driver.",
  A("z_taxi", caption="SAN FRANCISCO · OCTOBER 1969"))
b("Five people were killed. Two survived.",
  [A("z_candles", n=5, caption="FIVE PEOPLE KILLED"), A("z_candles", n=5, plus=2, caption="TWO SURVIVED", at=1)], pause=0.6)
b("And he wanted the world to know about it.",
  A("z_typer", caption="HE STARTED WRITING LETTERS"))
b("His letters would become infamous. Several of them opened with the same words. This is the Zodiac speaking.",
  [A("z_typer", caption="HIS LETTERS"), A("letter", lines=["This is the Zodiac", "speaking."], tag="HOW SEVERAL OF HIS LETTERS BEGAN", at=1)])
b("On July thirty-first, nineteen sixty-nine, letters went out to three newspapers. The San Francisco Chronicle, the San Francisco Examiner, and the Vallejo Times-Herald.",
  [A("calendar", **{"from": 1969, "to": 1969}, caption="JULY 31, 1969", head="JULY 31"), A("z_mail3", caption="THREE NEWSPAPERS")],
  cap="On July 31, 1969, letters went out to three newspapers. The San Francisco Chronicle, the San Francisco Examiner, and the Vallejo Times-Herald.")
b("Each one held a third of a coded message.",
  [A("z_three", caption="ONE THIRD EACH · JULY 1969")])
b("Publish it, he warned, or he would kill again.",
  [A("z_newsroom", bubble="PUBLISH IT... OR ELSE.", caption="ILLUSTRATION · THE THREAT, AS REPORTED")])
b("All three newspapers printed it.",
  A("z_press", head="CODED LETTER", sub="CAN YOU BREAK IT?"))
b("In later letters, he gave himself a name. The Zodiac. And he signed with a symbol: a circle, with a cross through it.",
  [A("z_typer", caption="LATER LETTERS"), A("z_symbol", caption="THE ZODIAC"), A("z_symbol", draw=True, caption="A CIRCLE WITH A CROSS")])
b("Police released a sketch of the man they were looking for. Tips poured in. But nobody knew who he was.",
  [A("evidence", img="Z06", tag="SFPD COMPOSITE SKETCH · 1969"), A("z_phones", caption="TIPS POUR IN"), A("z_board", caption="IDENTITY UNKNOWN")])
b("In one letter, he even threatened to attack a school bus. Across the Bay Area, parents were frightened, and bus drivers were given special instructions.",
  [A("z_bus", caption="A THREAT AGAINST A SCHOOL BUS"), A("z_bus", caption="BUS DRIVERS GIVEN SPECIAL INSTRUCTIONS", at=1)])
b("Some people hoped the answer was hidden in the code.",
  A("z_grid", n=408, caption="THE FIRST CIPHER · 408 SYMBOLS"), pause=0.8)

# ---------------- CH2 ----------------
ch(2, "The First Code", "Crypto")
b("The first cipher had four hundred and eight symbols.",
  [A("num", value=408, caption="SYMBOLS", bg=A("z_grid", n=408, dim=1))], cap="The first cipher had 408 symbols.")
b("Some were ordinary letters. Some were letters written backwards. Others were triangles, circles, dots and crosses.",
  [A("z_glyphs", kind="letters"), A("z_glyphs", kind="backwards"), A("z_glyphs", kind="shapes")])
b("It was what codebreakers call a homophonic cipher. Each letter of the alphabet could be written with several different symbols.",
  [A("z_homo", letter="E", caption="A HOMOPHONIC CIPHER"), A("z_homo", letter="E", fan=True, caption="ONE LETTER, MANY SYMBOLS")])
b("That hides the usual giveaway. In English, E is the most common letter. Spread it across several symbols, and the pattern disappears.",
  [A("z_freq", caption="LETTER FREQUENCY IN ENGLISH"), A("z_freq", mark="E"), A("z_freq", flat=True, caption="SPREAD ACROSS SYMBOLS")])
b("But the killer made mistakes. He reused symbols in patterns, and the message was long.",
  [A("z_grid", n=408, hl="repeat", caption="REPEATED PATTERNS")])
b("In Salinas, a schoolteacher named Donald Harden and his wife, Bettye, spread the newspaper out at home, and went to work.",
  [A("z_kitchen", caption="SALINAS, CALIFORNIA"), A("z_kitchen", caption="DONALD AND BETTYE HARDEN", dt=3.6)])
b("They guessed that a killer this proud would write about himself, and about killing.",
  [A("z_kitchen", bubble="I ...", caption="THE FIRST GUESS"), A("z_kitchen", bubble="KILL", dt=3.0)])
b("Think about the word KILL. Even in code, a word that a killer uses again and again starts to leave a trail.",
  [A("z_homo", word="KILL", caption="THE WORD 'KILL'"), A("z_homo", word="KILL", fan=True, caption="SEVERAL SYMBOLS PER LETTER", at=1), A("z_grid", n=408, hl="trail", caption="BUT REPEATS LEAVE A TRAIL", dt=4.6)])
b("With pencils and scrap paper, they tested guesses, crossed them out, and tried again.",
  [A("z_kitchen", caption="PENCIL AND PAPER"), A("z_scratch", caption="GUESS. CROSS OUT. AGAIN.", dt=2.4)])
b("So they hunted for the word kill.",
  A("z_grid", n=408, hl="kill", caption="HUNTING FOR 'KILL'"))
b("It fit. Letter by letter, the message came apart.",
  [A("z_decode", n=408, plain="ILIKEKILLINGPEOPLEBECAUSEITISSOMUCHFUN", caption="THE HARDENS' SOLUTION")])
b("On August eighth, nineteen sixty-nine, the Chronicle received their solution.",
  [A("calendar", **{"from": 1969, "to": 1969}, caption="AUGUST 8, 1969", head="AUG 8"), A("z_kitchen", stamp="SOLVED", dt=2.6)],
  cap="On August 8, 1969, the Chronicle received their solution.")
b("Eight days, from the mailbox to the answer.",
  A("num", value=8, caption="DAYS", bg=A("z_kitchen")))
b("The message boasted about killing. He wrote that the people he killed would become his slaves in the afterlife.",
  [A("letter", lines=["Boasts about killing."], tag="PARAPHRASE OF THE 408 CIPHER"), A("letter", lines=["Boasts about killing.", "His victims, he wrote,", "would become his slaves", "in the afterlife."], tag="PARAPHRASE OF THE 408 CIPHER")])
b("And there was one more line. I will not give you my name.",
  [A("letter", lines=["I WILL NOT GIVE", "YOU MY NAME"], tag="FROM THE 408 CIPHER, AS SOLVED · 1969")], sfx="thud")
b("No name. Just a taunt.",
  A("big", text="NO NAME", bg=A("z_grid", n=408, dim=1)))
b("Three months later, he sent the Chronicle something much harder.",
  A("z_mail3", one=True, caption="NOVEMBER 1969"), pause=0.8)

# ---------------- CH3 ----------------
ch(3, "Three Hundred and Forty", "Night Vigil")
b("On November eighth, nineteen sixty-nine, an envelope was mailed to the San Francisco Chronicle.",
  [P("Z09", "THE SAN FRANCISCO CHRONICLE BUILDING", kb=[1.0, 1.12, [0, 0], [0, -1]]), A("z_newsroom", envelope=True, caption="NOVEMBER 1969", dt=3.4)],
  cap="On November 8, 1969, an envelope was mailed to the San Francisco Chronicle.")
b("Inside was a greeting card, and a new cipher. Three hundred and forty symbols, in twenty rows of seventeen.",
  [A("evidence", img="Z01", tag="THE 340 · MAILED NOV. 8, 1969"), A("z_grid", count=True, caption="20 ROWS × 17 COLUMNS")],
  cap="Inside was a greeting card, and a new cipher. 340 symbols, in 20 rows of 17.")
b("It used more than sixty different symbols. And it was shorter than the first one. Less text meant fewer patterns to grab onto.",
  [A("z_glyphs", kind="all", caption="MORE THAN 60 DIFFERENT SYMBOLS"), A("z_grid", hl="sparse", caption="FEWER PATTERNS")], cap="It used more than 60 different symbols. And it was shorter than the first one. Less text meant fewer patterns to grab onto.")
b("The card asked the paper to print it on the front page.",
  A("z_press", head="A NEW CIPHER", sub="FROM THE ZODIAC"))
b("By then, the taxi driver had been killed, just a few weeks earlier.",
  A("z_taxi", dark=True, caption="OCTOBER 11, 1969"))
b("And something strange had happened on live television.",
  A("z_tv", caption="KGO-TV · A.M. SAN FRANCISCO"))
b("A man claiming to be the Zodiac phoned the morning show of host Jim Dunbar, and talked on air with the famous lawyer Melvin Belli.",
  [A("z_tv", ring=True, caption="A CALLER CLAIMING TO BE THE ZODIAC"), A("z_tv", bubble="THIS IS THE ZODIAC...", caption="JIM DUNBAR AND MELVIN BELLI", dt=4.0)])
b("Police later traced the caller, and ruled him out. He was not the Zodiac.",
  [A("z_tv", stamp="NOT THE ZODIAC", caption="THE CALLER WAS RULED OUT")])
b("Everyone expected the new cipher to fall as fast as the first one.",
  A("z_kitchen", caption="EVERYONE TRIED AGAIN"))
b("It didn't.",
  A("big", text="IT DIDN'T", bg=A("z_grid", dim=1)), sfx="boom", pause=0.9)
b("When people used the same method, swapping symbols for letters, all they got was gibberish.",
  [A("z_decode", plain="HERPLAVTPKILTGDNOAXTFBYZKRHJWQSMUEV", bad=True, caption="GIBBERISH")])
b("The police sent it to the FBI. Its cryptanalysts couldn't read it either.",
  [A("z_fbi", caption="FBI CRYPTANALYSIS · 1969"), A("z_fbi", stamp="UNSOLVED", dt=2.4)])
b("It would stay that way for fifty-one years.",
  A("calendar", **{"from": 1969, "to": 2020}, caption="51 YEARS", head="UNSOLVED"), cap="It would stay that way for 51 years.", pause=0.8)

# ---------------- CH4 ----------------
ch(4, "Fifty-One Years", "Ether Vox")
b("After nineteen sixty-nine, no more killings were confirmed as his. But the letters kept coming, into the nineteen seventies.",
  [A("z_candles", n=5, caption="NO MORE CONFIRMED KILLINGS"), A("z_typer", caption="BUT THE LETTERS KEPT COMING", at=1)],
  cap="After 1969, no more killings were confirmed as his. But the letters kept coming, into the 1970s.")
b("In April nineteen seventy, he sent a cipher of just thirteen symbols. It began with three words. My name is.",
  [A("z_z13", caption="APRIL 1970 · 13 SYMBOLS"), A("z_z13", lead=True, caption="MY NAME IS —")],
  cap="In April 1970, he sent a cipher of just 13 symbols. It began with three words. My name is.")
b("Police looked at suspect after suspect. The best known, Arthur Leigh Allen, was never charged, and died in nineteen ninety-two.",
  [A("z_board", caption="SUSPECT AFTER SUSPECT"), A("z_board", items=["ARTHUR LEIGH ALLEN"], one=True, stamp="NEVER CHARGED", caption="THE BEST-KNOWN SUSPECT")],
  cap="Police looked at suspect after suspect. The best known, Arthur Leigh Allen, was never charged, and died in 1992.")
b("And the three-forty became one of the most famous unsolved codes in the world.",
  A("z_grid", glow=1, caption="ONE OF THE MOST FAMOUS UNSOLVED CODES"), cap="And the 340 became one of the most famous unsolved codes in the world.")
b("In two thousand seven, the director David Fincher made a film about the case, called Zodiac. A whole new generation joined the hunt.",
  [A("z_cinema", caption="ZODIAC · 2007"), A("z_crowd", caption="A NEW GENERATION", dt=4.6)], cap="In 2007, the director David Fincher made a film about the case, called Zodiac. A whole new generation joined the hunt.")
b("Thousands of people tried. Some announced they had solved it. None of their answers held up.",
  [A("z_crowd", caption="THOUSANDS TRIED"), A("z_crowd", claims=True, caption="'SOLVED!'"), A("z_crowd", claims=True, stamp="REJECTED")])
b("Professional cryptographers, mathematicians and computer scientists all took a turn. Some began to wonder whether it was a hoax, with no real message inside at all.",
  [A("z_fbi", modern=True, caption="EXPERTS TOOK A TURN"), A("big", text="A HOAX?", sub="NO MESSAGE AT ALL?", bg=A("z_grid", dim=1), at=1)])
b("The trouble was, it might not be one puzzle. It might be two.",
  A("big", text="ONE PUZZLE?", strike=True, text2="TWO", bg=A("z_grid", dim=1)))
b("If the symbols had also been shuffled, written in some unusual order, then even the right alphabet would give you nonsense.",
  [A("z_scramble", caption="WHAT IF THE ORDER WAS SHUFFLED?"), A("z_decode", plain="TSEHMVOLUACIYGRANPDKBEWTFHOI", bad=True, caption="RIGHT ALPHABET, WRONG ORDER", dt=4.4)])
b("Here's a simple way to picture it. Write a sentence into a grid, row by row. Then copy it out in a different order, say, column by column.",
  [A("z_transpose", caption="WRITE IT IN ROWS"), A("z_transpose", cols=True, caption="COPY IT OUT BY COLUMNS", at=1)])
b("Every letter is still there. But the words are gone. Now swap every letter for a symbol, and you have two locks on one door.",
  [A("z_transpose", cols=True, mixed=True, caption="THE WORDS ARE GONE"), A("z_transpose", cols=True, mixed=True, sym=True, caption="TWO LOCKS ON ONE DOOR", at=2)])
b("And the number of possible orders was enormous.",
  A("big", text="BILLIONS", sub="OF POSSIBLE READING ORDERS", bg=A("z_scramble")), cap="And the number of possible orders was enormous.")
b("Cracking it would take computers, patience, and three people who had never met.",
  [A("z_globe", caption="THREE PEOPLE · THREE COUNTRIES")], pause=0.8)

# ---------------- CH5 ----------------
ch(5, "Three Strangers", "Volatile Reaction")
b("David Oranchak was a software developer in Roanoke, Virginia, who had spent years on the three-forty.",
  [A("z_coder", place="DAVID ORANCHAK · ROANOKE, VIRGINIA", who=0)], cap="David Oranchak was a software developer in Roanoke, Virginia, who had spent years on the 340.")
b("Sam Blake was an applied mathematician in Melbourne, Australia.",
  A("z_coder", place="SAM BLAKE · MELBOURNE, AUSTRALIA", who=1, mode="math"))
b("Jarl Van Eycke was a warehouse worker and programmer in Belgium. He had written a code-breaking program called A Z decrypt.",
  [A("z_coder", place="JARL VAN EYCKE · BELGIUM", who=2, mode="warehouse"), A("z_coder", place="AZDECRYPT", who=2, mode="program", at=1)],
  cap="Jarl Van Eycke was a warehouse worker and programmer in Belgium. He had written a code-breaking program called AZdecrypt.")
b("They worked together online, across three time zones.",
  A("z_globe", links=True, caption="WORKING TOGETHER ONLINE"))
b("Blake generated hundreds of thousands of different ways to read the grid.",
  [A("z_scramble", many=True, caption="HUNDREDS OF THOUSANDS OF READINGS")])
b("In one batch, there were more than six hundred and fifty thousand. Van Eycke's program attacked every one of them.",
  [A("z_compute", value=650000, caption="ONE BATCH"), A("z_compute", value=650000, scan=True, caption="AZDECRYPT TESTS EACH ONE", at=1)],
  cap="In one batch, there were more than 650,000. Van Eycke's program attacked every one of them.")
b("Each reading gave a different string of symbols. The program tried to solve each one as a substitution cipher, and scored how much the result looked like English.",
  [A("z_compute", value=650000, scan=True, caption="EACH READING, A NEW STRING"), A("z_score", caption="HOW MUCH DOES IT LOOK LIKE ENGLISH?")])
b("Almost all of them came out as nonsense.",
  A("z_score", junk=True, caption="NONSENSE. AGAIN AND AGAIN."))
b("In early December twenty twenty, one of them came back with words.",
  [A("z_compute", value=650000, found=True, caption="EARLY DECEMBER 2020")], cap="In early December 2020, one of them came back with words.")
b("Trying to catch me. Gas chamber.",
  [A("z_reveal", words=["TRYING TO CATCH ME"]), A("z_reveal", words=["TRYING TO CATCH ME", "GAS CHAMBER"])], sfx="boom", pause=0.9)
b("Not random letters. English.",
  A("big", text="NOT RANDOM", text2="ENGLISH", bg=A("z_compute", value=650000, found=True)))
b("The secret was in the order.",
  A("z_path", rows=9, caption="THE SECRET WAS THE ORDER"))
b("The grid had been cut into sections. In the first two, of nine rows each, the symbols had been written out in a stepping pattern. One row down, two columns across, like a knight moving on a chessboard.",
  [A("z_path", sections=True, caption="CUT INTO SECTIONS"), A("z_path", rows=9, caption="NINE ROWS"), A("z_path", rows=9, knight=True, caption="ONE DOWN, TWO ACROSS")])
b("The last rows were handled on their own.",
  A("z_path", sections=True, last=True, caption="THE LAST ROWS"))
b("Undo the steps, swap each symbol for its letter, and the message appears.",
  [A("z_decode", plain="IHOPEYOUAREHAVINGLOTSOFFUNINTRYINGTOCATCHME", caption="THE MESSAGE APPEARS")])
b("The first section came out readable. The rest took more work. By that weekend, they had a good idea of the full message.",
  [A("z_decode", plain="IHOPEYOUAREHAVINGLOTSOFFUN", partial=True, caption="SECTION ONE"), A("z_coder", place="DAYS OF WORK", who=0, glow=1)])
b("A real solution can't just produce a few lucky words. It has to read as plain English, from start to finish. This one did.",
  [A("z_score", caption="NOT JUST A FEW LUCKY WORDS"), A("z_message", lines=["I HOPE YOU ARE HAVING LOTS", "OF FUN IN TRYING TO", "CATCH ME ..."], caption="START TO FINISH", at=2)])
b("Oranchak sent the solution to the FBI. Within minutes, he said, the Bureau confirmed it.",
  [A("z_email", caption="TO: FBI"), A("z_email", sent=True, stamp="CONFIRMED", at=1)], pause=0.8)

# ---------------- CH6 ----------------
ch(6, "The Message", "Dark Fog")
b("On December eleventh, twenty twenty, the world heard what the Zodiac had written.",
  [A("calendar", **{"from": 2020, "to": 2020}, caption="DECEMBER 11, 2020", head="DEC 11"), A("z_news2020", dt=2.8)],
  cap="On December 11, 2020, the world heard what the Zodiac had written.")
b("The FBI said a cipher attributed to the Zodiac killer had been solved by private citizens.",
  A("letter", lines=["The FBI is aware that", "a cipher attributed to the", "Zodiac Killer was recently", "solved by private citizens."], tag="FBI SAN FRANCISCO STATEMENT · DECEMBER 2020"))
b("Oranchak later walked through the whole solution, step by step, in a video online.",
  A("z_coder", place="THE SOLUTION, EXPLAINED ONLINE", who=0, glow=1))
b("Within hours, the news was everywhere. For the three codebreakers, it was the end of years of work. For investigators, it was a new message from the killer, but no new lead.",
  [A("z_news2020", phones=True, caption="AROUND THE WORLD"), A("z_globe", links=True, caption="THE END OF YEARS OF WORK"), A("z_fbi", modern=True, caption="NO NEW LEAD")])
b("So what does it say?",
  A("z_grid", glow=1), pause=0.8)
b("It begins: I hope you are having lots of fun in trying to catch me.",
  A("z_message", lines=["I HOPE YOU ARE HAVING LOTS", "OF FUN IN TRYING TO", "CATCH ME"]))
b("Then: That wasn't me on the TV show. It seems to be a reference to the caller on Jim Dunbar's show.",
  [A("z_message", lines=["THAT WASNT ME ON", "THE TV SHOW"]), A("z_tv", stamp="NOT THE ZODIAC", caption="THE CALLER ON THE TV SHOW", at=1)])
b("He writes that he is not afraid of the gas chamber, because it will send him to paradise all the sooner.",
  [A("z_message", lines=["I AM NOT AFRAID OF THE", "GAS CHAMBER BECAUSE IT", "WILL SEND ME TO PARADICE", "ALL THE SOONER"])])
b("And he returns to the fantasy from his first cipher: that he now has enough slaves to work for him.",
  [A("z_message", lines=["BECAUSE I NOW HAVE", "ENOUGH SLAVES TO", "WORK FOR ME"])])
b("Spelling mistakes and all, it sounds just like his other letters.",
  A("z_message", lines=["...PARADICE..."], circle=True, caption="HIS SPELLING, AS ALWAYS"))
b("Taunts. Boasts. The same dark fantasy.",
  [A("big", text="TAUNTS.", bg=A("z_grid", dim=1)), A("big", text="BOASTS.", bg=A("z_grid", dim=1))])
b("And not one word about who he was.",
  A("matchcut", word="NO NAME", big="NO NAME", sub="THE MESSAGE DOES NOT IDENTIFY HIM"), sfx="boom", pause=1.0)
b("In twenty twenty-four, the three published a full technical paper, showing every step of the solution.",
  [A("z_paper", caption="THE SOLVERS' PAPER · 2024")], cap="In 2024, the three published a full technical paper, showing every step of the solution.")
b("After fifty-one years, the code was broken. The case was not.",
  [A("big", text="CODE: BROKEN", bg=A("z_grid", dim=1)), A("big", text="CASE: OPEN", bg=A("z_board"))], cap="After 51 years, the code was broken. The case was not.", pause=0.8)

# ---------------- CH7 ----------------
ch(7, "My Name Is", "Lightless Dawn")
b("The FBI says its investigation is ongoing. Out of respect for the victims and their families, it said it would not comment further.",
  [A("z_fbi", modern=True, caption="AN ONGOING INVESTIGATION"), A("z_candles", n=5, caption="OUT OF RESPECT FOR THE VICTIMS")])
b("Over the years, people have claimed again and again to have unmasked him. None of those claims has been confirmed by investigators.",
  [A("z_board", caption="'WE KNOW WHO HE WAS'"), A("z_board", stamp="NOT CONFIRMED", caption="NO CLAIM CONFIRMED", at=1)])
b("The Zodiac claimed thirty-seven victims. Investigators believe he killed five.",
  [A("num", value=37, caption="VICTIMS HE CLAIMED", bg=A("z_typer")), A("num", value=5, caption="KILLINGS INVESTIGATORS BELIEVE WERE HIS", bg=A("z_candles", n=5))],
  cap="The Zodiac claimed 37 victims. Investigators believe he killed five.")
b("And two of his ciphers are still unsolved. The short one that begins, my name is. And a thirty-two symbol code, sent with a map.",
  [A("z_z13", lead=True, caption="STILL UNSOLVED"), A("z_z13", lead=True, caption="'MY NAME IS'"), A("z_map32", caption="32 SYMBOLS AND A MAP")],
  cap="And two of his ciphers are still unsolved. The short one that begins, My name is. And a 32-symbol code, sent with a map.")
b("They are so short that many experts think they may never be solved for certain.",
  A("z_z13", lead=True, many=True, caption="TOO SHORT TO PROVE?"))
b("For fifty-one years, people said the same thing about the three-forty.",
  A("z_grid", glow=1, caption="THEY SAID THAT ABOUT THE 340"), cap="For 51 years, people said the same thing about the 340.")
b("Two ciphers, sent in nineteen sixty-nine. One broken in a week, by a couple at their kitchen table. The other, after half a century, by three strangers and a computer.",
  [A("z_kitchen", caption="1969 · ONE WEEK"), A("z_globe", links=True, caption="2020 · 51 YEARS", at=2)], cap="Two ciphers, sent in 1969. One broken in a week, by a couple at their kitchen table. The other, after half a century, by three strangers and a computer.")
b("If the Zodiac really did hide his name in those thirteen symbols, it's still there. In plain sight. Waiting for someone to read it.",
  [A("z_z13", lead=True, glow=True), A("z_z13", lead=True, glow=True, caption="WAITING")], pause=0.8)
b("So who do you think the Zodiac was? And will his last codes ever be cracked? Tell us in the comments. And for more cases like this, subscribe to The Fileroom.",
  A("end"))

ep = {"voice": "am_michael", "beats": B, "intro_music": "Gathering Darkness", "drone_chapters": [1, 6]}
os.makedirs('/tmp/fr/zodiac-cipher', exist_ok=True)
json.dump(ep, open('/tmp/fr/zodiac-cipher/episode.json', 'w'), indent=1)
words = sum(len(x['say'].split()) for x in B if 'say' in x)
print(len(B), 'beats', words, 'words ≈', round(words / 145, 1), 'min')
