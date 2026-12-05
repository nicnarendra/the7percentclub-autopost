import json
P=lambda img,label=None,**k: dict(t="photo",img=img,label=label,**k)
A=lambda t,**k: dict(t=t,**k)
M={
0:[P("A01","ALCATRAZ ISLAND · SAN FRANCISCO BAY"),A("island",caption="JUNE 12, 1962"),P("A09","THE CELLHOUSE")],
1:[A("a_count",caption="THE MORNING COUNT"),A("cell"),A("a_pillow")],
2:[A("a_reach",caption="THE PRISONER WON'T WAKE UP")],
3:[A("a_reach",mode="fall"),A("a_headfloor",dt=2.6)],
4:[P("A02","FOUND IN FRANK MORRIS'S BED · FBI PHOTO",focus=[0.5,0.42,0.16]),A("a_sculpt",caption="A SCULPTED HEAD"),A("materials",items=["SOAP","TOILET PAPER","CONCRETE DUST","REAL HAIR"],icons=[0,3,2,5],dt=5.0)],
5:[A("a_alarm",caption="THREE CELLS EMPTY"),A("evidence",img="A03",tag="FRANK MORRIS",stamp="MISSING"),A("evidence",img="A04",tag="JOHN ANGLIN",stamp="MISSING"),A("evidence",img="A05",tag="CLARENCE ANGLIN",stamp="MISSING")],
6:[A("big",text="ESCAPE-PROOF",sub="THE PRISON EVERYONE SAID",strike=True,text2="ESCAPED",bg=A("island")),A("a_paddle",fog=0.7,dt=3.2)],
7:[A("calendar",**{"from":1962,"to":2026},caption="NEVER FOUND",head="MISSING"),A("a_marshals",caption="STILL WANTED",dt=3.6)],
8:[A("big",text="ESCAPE FROM",text2="ALCATRAZ",bg=A("island",fog=0.6))],
10:[A("baymap",caption="SAN FRANCISCO BAY"),P("A01","1.25 MILES OUT IN THE BAY",kb=[1.15,1.3,[0,0],[1,0]],dt=3.0)],
11:[A("a_arrival",caption="FEDERAL PENITENTIARY · 1934"),P("A09","THE CELLHOUSE",dt=3.8)],
12:[A("a_cells4",labels=["AL CAPONE"],hi=0),A("a_cells4",labels=["CAPONE","MACHINE GUN KELLY","THE BIRDMAN"])],
13:[A("a_count",caption="ABOUT 12 COUNTS A DAY"),A("roof",caption="GUN TOWERS"),A("island",caption="SEARCHLIGHTS")],
14:[A("island",fog=0.7),A("baymap",caption="THE REAL GUARD")],
15:[A("baymap",route="delft",caption="TIDES AND CURRENTS"),A("a_paddle",fog=0.9,caption="COLD WATER, STRONG CURRENTS",dt=3.8)],
16:[A("num",value=36,caption="MEN TRIED TO ESCAPE",bg=A("a_alarm")),A("num",value=14,caption="ESCAPE ATTEMPTS",bg=A("island"),dt=3.2)],
17:[A("a_alarm",caption="CAUGHT, OR DEAD")],
18:[A("a_arrival",caption="1960 · A NEW PRISONER")],
20:[P("A03","FRANK LEE MORRIS · FBI",kb=[1.0,1.12,[0,0],[0,-2]]),A("a_cells4",labels=["FRANK MORRIS"],hi=0,caption="BANK ROBBERY · BURGLARY",dt=3.6)],
21:[A("a_stack",mode="fence",caption="HE HAD ESCAPED BEFORE"),A("num",value=133,prefix="I.Q. ",caption="'SUPERIOR INTELLIGENCE'",bg=A("a_interview")),A("evidence",img="A03",tag="FRANK MORRIS · I.Q. 133")],
22:[A("evidence",img="A04",tag="JOHN ANGLIN · BANK ROBBER · 1960"),A("evidence",img="A05",tag="CLARENCE ANGLIN · 1961")],
23:[A("people",n=3,labels=["MORRIS","J. ANGLIN","C. ANGLIN"],caption="OLD ACQUAINTANCES"),A("a_cells4",labels=["MORRIS","J. ANGLIN","C. ANGLIN"],caption="NEIGHBOURING CELLS")],
24:[A("people",n=4,hi=3,labels=["MORRIS","J. ANGLIN","C. ANGLIN","ALLEN WEST"],caption="THE FOURTH MAN"),A("a_cells4",hi=3)],
25:[A("a_blades",caption="DECEMBER 1961 · OLD SAW BLADES"),A("calendar",**{"from":1961,"to":1961},caption="THE PLAN BEGINS",head="DEC")],
26:[A("big",text="NOT THE BARS",strike=True,text2="THE VENT",bg=A("cell")),P("A10","AN ALCATRAZ CELL VENT",focus=[0.5,0.5,0.18])],
27:[P("A07","THE UTILITY CORRIDOR BEHIND THE CELLS",kb=[1.0,1.15,[0,0.5],[0,-1]]),A("big",text="UNGUARDED",bg=P("A07"),dt=2.9)],
29:[A("a_dig",caption="THEY STARTED DIGGING",hole=0.2),A("a_dig",caption="SHARPENED SPOONS",hole=0.45)],
30:[A("spoon",caption="DAMP, CRUMBLING CONCRETE")],
31:[A("a_dig",mode="drill",caption="A HOMEMADE DRILL",hole=0.6),A("materials",items=["A VACUUM CLEANER MOTOR"],icons=[4],dt=2.6)],
32:[A("a_music",caption="MUSIC HOUR")],
33:[A("a_grille",caption="FAKE VENT GRILLES"),P("A08","A FAKE GRILLE LEFT BY THE ESCAPEES · 1962",focus=[0.5,0.5,0.2],dt=3.4)],
34:[A("a_periscope",caption="THE LOOKOUT")],
35:[A("a_pillow"),A("a_sculpt",caption="THE HEADS",dt=2.8)],
36:[A("a_sculpt",caption="SOAP · TOILET PAPER · CONCRETE DUST"),A("materials",items=["FLESH-TONE PAINT"],icons=[4]),P("A02","REAL HAIR · FBI PHOTO",focus=[0.5,0.3,0.2],kb=[1.1,1.3,[0,-1],[0,-2]])],
37:[A("cell"),A("a_count",caption="COUNTED, AND PASSED BY")],
38:[A("a_squeeze",caption="THROUGH THE VENT HOLE"),A("a_climb",caption="UP THE PIPES",dt=2.8),A("a_workshop",caption="A SECRET WORKSHOP",at=1)],
39:[A("a_workshop",count=50,caption="RAINCOATS FROM OTHER PRISONERS")],
40:[A("a_workshop",caption="INSTRUCTIONS FROM MAGAZINES"),A("raft",caption="A RAFT ABOUT 6 BY 14 FEET",dt=4.5)],
41:[A("a_steam",caption="SEAMS SEALED ON HOT STEAM PIPES")],
42:[A("materials",items=["WOODEN PADDLES"],icons=[4]),A("a_pump",caption="A CONCERTINA, TURNED INTO A PUMP")],
43:[A("a_vent",caption="THE VENTILATOR · ABOUT 30 FEET UP"),A("materials",items=["A BOLT MADE OF SOAP"],icons=[0])],
44:[A("calendar",**{"from":1962,"to":1962},caption="JUNE 1962",head="READY")],
46:[A("clock",time="10:30 PM",label="ABOUT 10:30 PM · JUNE 11, 1962"),A("a_lightsout",clock="JUNE 11 · NIGHT",caption="THE HEADS GO INTO THE BEDS",dt=2.8)],
47:[A("a_squeeze",caption="OUT THROUGH THE VENTS"),P("A06","AN ESCAPE CELL · THE VENT HOLE",focus=[0.5,0.62,0.2],dt=2.9)],
48:[A("a_west")],
49:[A("spoon",caption="THE GRILLE WON'T COME FREE"),A("big",text="LEFT",text2="BEHIND",bg=A("a_west"))],
50:[A("a_roofrun",caption="ACROSS THE ROOF")],
51:[A("a_stack",caption="DOWN THE BAKERY SMOKESTACK"),A("a_stack",mode="fence",caption="OVER THE FENCE",dt=2.4),A("baymap",caption="THE NORTHEAST SHORE",dt=4.8)],
52:[A("a_launch",caption="INFLATING THE RAFT"),A("a_launch",mode="push",caption="INTO THE BAY",dt=2.4)],
53:[A("a_paddle",fade=True,fog=0.9)],
55:[A("cell",mode="reveal"),A("a_alarm",caption="LOCKDOWN",dt=2.4)],
56:[A("a_boats",caption="THE SEARCH"),A("baymap",caption="THE SEARCH AREA",dt=3.5)],
57:[A("a_packet",caption="A PACKET OF LETTERS, SEALED IN RUBBER"),A("letter",lines=["Names, addresses","and photographs","of the Anglins'","relatives"],tag="ILLUSTRATION · CONTENTS AS REPORTED")],
58:[A("a_boats",day=True,caption="WOOD AND SCRAPS OF RUBBER")],
59:[A("a_beach",item="vest",caption="A LIFE VEST · CRONKHITE BEACH"),A("a_beach",item="paddle",caption="A PADDLE · ANGEL ISLAND")],
60:[A("big",text="NO RAFT.",bg=A("a_boats")),A("big",text="NO BODIES.",bg=A("island",fog=0.8))],
61:[A("a_interview",caption="ALLEN WEST TALKS")],
62:[A("baymap",route="angel",caption="THE PLAN, ACCORDING TO WEST"),A("a_interview",bubble="ANGEL ISLAND... THEN MARIN.",caption="WEST'S ACCOUNT",dt=4.3)],
63:[A("a_carclothes",caption="NEVER CONFIRMED")],
64:[A("a_closing",caption="1963 · ALCATRAZ CLOSES")],
66:[A("a_files",n=17,caption="17 YEARS OF FBI WORK"),A("big",text="NO CREDIBLE",text2="EVIDENCE",sub="THE FBI'S CONCLUSION",bg=A("a_files"))],
67:[A("matchcut",word="PRESUMED DROWNED",big="PRESUMED DROWNED",sub="NO BODIES WERE EVER FOUND")],
68:[A("a_files",n=17,stamp="CLOSED",caption="DECEMBER 31, 1979")],
69:[A("island",fog=0.6)],
70:[A("a_testraft",caption="2003 · A RAINCOAT RAFT, TESTED ON TV"),A("big",text="IT REACHED",text2="LAND",bg=A("a_testraft"),dt=5.6)],
71:[A("a_scientists",caption="DELFT UNIVERSITY · DELTARES · 2014"),A("baymap",caption="THE NIGHT OF JUNE 11, MODELLED",dt=5.2)],
72:[A("baymap",route="delft",caption="BEFORE 11:30 PM"),A("a_paddle",fog=0.8,caption="OUT UNDER THE GOLDEN GATE",dt=4.6)],
73:[A("baymap",route="delft",caption="11:30 PM – MIDNIGHT"),A("raft",caption="A BEACH NORTH OF THE BRIDGE",dt=3.9)],
74:[A("big",text="POSSIBLE.",bg=A("baymap")),A("big",text="NOT PROOF.",bg=A("a_scientists"))],
76:[A("a_files",n=20,caption="ONE AGENCY NEVER CLOSED IT"),A("big",text="U.S. MARSHALS",sub="THE CASE IS STILL OPEN",bg=A("a_marshals"))],
77:[A("a_marshals",caption="STILL ON THE WANTED LIST")],
78:[A("big",text="BRAZIL, 1975?",sub="A PHOTO THE FAMILY SAYS SHOWS THE BROTHERS",bg=A("island",fog=0.4)),A("big",text="NEVER",text2="VERIFIED",bg=A("a_lab"))],
79:[A("a_mail",caption="2013")],
80:[A("a_mail"),A("letter",lines=["My name is John Anglin."]),A("letter",lines=["My name is John Anglin.","I escape from Alcatraz in","June 1962 with my brother","Clarence and Frank Morris."])],
81:[A("letter",lines=["I'm 83 years old and in","bad shape. I have cancer."]),A("letter",lines=["Yes we all made it that","night but barely!"],at=2)],
82:[A("a_lab",caption="FINGERPRINTS · DNA · HANDWRITING"),A("a_lab",stamp="INCONCLUSIVE")],
83:[A("big",text="NO MERIT",sub="THE U.S. MARSHALS",bg=A("a_marshals"))],
84:[A("island",fog=0.5)],
85:[A("a_dig"),A("a_roofrun",dt=2.4),A("a_paddle",dt=4.8)],
86:[A("list",title="WHAT WAS FOUND",items=["A LIFE VEST","A PADDLE","A PACKET OF LETTERS"],bg=A("a_beach",item="vest")),A("big",text="THEY",text2="NEVER DID.",bg=A("a_paddle",fade=True))],
87:[A("a_paddle",fade=True,fog=0.9),A("evidence",img="A02",tag="ALCATRAZ · JUNE 1962",stamp="UNSOLVED")],
88:[A("end")],
}
for f in ['/tmp/fr/alcatraz/e_timings.json','/tmp/fr/alcatraz/episode.json']:
    d=json.load(open(f)); 
    for i,b in enumerate(d['beats']):
        if b.get('chapter'): continue
        if i not in M: print('missing',i); continue
        b['v']=M[i]
    json.dump(d,open(f,'w'),indent=1)
# stats: share of screen time by scene type
d=json.load(open('/tmp/fr/alcatraz/e_timings.json')); from collections import Counter; cnt=Counter(); B=d['beats']
for j,b in enumerate(B):
    if b.get('chapter'): continue
    end=B[j+1]['start'] if j+1<len(B) else d['total']; vs=b['v']; ss=b['sents']
    starts=[]
    for k,x in enumerate(vs):
        if k==0: starts.append(b['start'])
        elif 'dt' in x: starts.append(b['start']+x['dt'])
        else: starts.append(ss[x.get('at',k)][0] if x.get('at',k)<len(ss) else b['start']+k)
    for k,x in enumerate(vs): cnt[x['t']]+= (starts[k+1] if k+1<len(vs) else end)-starts[k]
tot=sum(cnt.values())
for k,v in cnt.most_common(): print(f"{k:12s} {v/tot*100:5.1f}%")
