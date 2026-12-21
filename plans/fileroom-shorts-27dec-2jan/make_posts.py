# Builds the post.json drafts for the 7 standalone Fileroom Shorts (27 Dec 2026 to 2 Jan 2027, 7 PM ET).
# They stay here with "approved": false until Narendra approves them; only then do they move into channels/fr/queue.
import json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); DS = os.path.join(D, '../../docstudio/examples')
IMG = {
 "T01": "Bridego Bridge near Ledburn: Spborthwick, CC BY-SA 3.0 (File:Train Robbers' Bridge.jpg)",
 "T02": "The signal at Sears Crossing: Nick Powell, CC BY-SA 2.0 (File:Red Light at Sears Crossing - geograph.org.uk - 1302.jpg)",
 "T03": "Memorial plaque to Jack Mills and David Whitby, Crewe: Iantresman, CC BY-SA 4.0 (File:Jack Mills and David Whitby memorial plaque.jpg)",
 "P01": "Pascal Payet, 2019: Terry Nguyen, CC BY-SA 4.0 (File:Pascal payet.jpg)",
 "P02": "The prison at Luynes: Dominique PIPET, CC BY-SA 2.0 (File:La Maison d'Arrêt de Luynes.jpg)",
 "B01": "Wimpole Street, London: Philafrenzy, CC BY-SA 4.0 (File:Wimpole Street looking south.jpg)",
 "D01": "Clinton Prison, Dannemora, aerial view, 1929: Public domain (File:Opstanden in de gevangenis in Dannemora (New York), SFA022820234.jpg)",
 "D02": "CBP search team, June 2015: U.S. Customs and Border Protection, Public domain (File:CBP Supports Manhunt (18655295593).jpg)",
 "F01": "Banco Central do Brasil, Fortaleza: Mateuz TUF, CC BY-SA 3.0 (File:Banco Central do Brasil de Fortaleza..jpg)",
 "F02": "Banco Central do Brasil, Fortaleza: Joelkaula, CC BY-SA 4.0 (File:Banco Central do Brasil de Fortaleza 07.jpg)",
 "F03": "Centro, Fortaleza: aerson, CC BY 3.0 (File:Centro, Fortaleza - State of Ceará, Brazil - panoramio.jpg)",
 "I01": "An armored truck (not Dunbar's): Noah Wulf, CC BY-SA 3.0 (File:Garda Ford E-350 Cash in Transit on N Rancho Dr.jpg)",
 "W01": "Lake County Jail, Crown Point, 1935 postcard: Steve Shook, CC BY 2.0 (File:Lake County Jail, 1935 - Crown Point, Indiana (4906840857).jpg)",
 "W02": "John Dillinger mug shot: FBI, Public domain (File:John Dillinger mug shot.jpg)",
 "W03": "FBI wanted notice for John Dillinger, 1934: Public domain (File:John Dillinger FBI wanted poster.jpg)",
 "W04": "Lake County Sheriff's House and Jail marker: Chris Light, CC BY-SA 4.0 (File:Lake County Sheriff's House and Jail 2015-04-24 019.jpg)",
}
P = [
 dict(case="trainrobbery", date="2026-12-27", slug="train-robbery", title="15 men stopped a train with a glove and a battery #shorts",
  summary="On 8 August 1963 a gang of 15 rigged a signal at Sears Crossing, stopped the Glasgow to London mail train, moved it to Bridego Bridge and took about £2.6 million. Fingerprints at Leatherslade Farm, on a Monopoly board and a ketchup bottle, sent most of them to prison for 30 years. Ronnie Biggs went over the Wandsworth wall in 1965, and most of the money was never found.",
  sources="BBC History; Encyclopaedia Britannica, \"Great Train Robbery\"; Thames Valley Police history; Wikipedia, \"Great Train Robbery (1963)\" and \"Ronnie Biggs\".",
  tags=["great train robbery", "1963", "ronnie biggs", "bruce reynolds", "heist", "true crime", "the fileroom"], hashtags="#shorts #GreatTrainRobbery #Heist #TrueCrime #TheFileroom",
  comment="Case file question: why was most of the money never found? Tell us below."),
 dict(case="payet", date="2026-12-28", slug="payet-helicopter", title="He escaped prison by helicopter. Then did it again #shorts",
  summary="Pascal Payet, serving 30 years for murder, escaped from Luynes prison by helicopter in 2001 and helped three others do the same in 2003. In July 2007 four masked men hijacked a helicopter, landed on the roof of Grasse prison and freed him again in minutes. He was caught near Barcelona two months later.",
  sources="BBC News (15 Jul and 22 Sep 2007); The Guardian (16 Jul 2007); France 24 / AFP; Wikipedia, \"Pascal Payet\".",
  tags=["pascal payet", "helicopter escape", "prison escape", "grasse", "france", "true crime", "the fileroom"], hashtags="#shorts #PrisonEscape #Helicopter #TrueCrime #TheFileroom",
  comment="Case file question: why didn't prisons stop the second helicopter? Tell us below."),
 dict(case="bakerstreet", date="2026-12-29", slug="baker-street", title="A radio ham heard a bank robbery as it happened #shorts",
  summary="In September 1971 a gang tunnelled from a leather shop under a restaurant into the vault of Lloyds Bank on Baker Street, London. A radio ham on Wimpole Street picked up their walkie-talkie talk and called the police, who checked about 750 banks but missed this one. 268 boxes were emptied and most of the haul was never recovered.",
  sources="Wikipedia, \"Baker Street robbery\"; BBC News (2008); The Guardian archive; Metropolitan Police history.",
  tags=["baker street robbery", "1971", "lloyds bank", "tunnel heist", "london", "true crime", "the fileroom"], hashtags="#shorts #BakerStreet #Heist #TrueCrime #TheFileroom",
  comment="Case file question: what was really in those 268 boxes? Tell us below."),
 dict(case="dannemora", date="2026-12-30", slug="dannemora-escape", title="Two killers vanished from a maximum-security prison #shorts",
  summary="In June 2015 Richard Matt and David Sweat cut their way out of Clinton Correctional Facility in Dannemora, New York, with blades and bits a prison worker smuggled in. They crawled through a steam pipe, came up through a manhole and left a note: have a nice day. After three weeks Matt was shot dead and Sweat was caught near the Canadian border.",
  sources="New York State Inspector General report (June 2016); AP and NBC News (June 2015); Wikipedia, \"2015 Clinton Correctional Facility escape\".",
  tags=["dannemora escape", "richard matt", "david sweat", "clinton correctional", "prison escape", "true crime", "the fileroom"], hashtags="#shorts #Dannemora #PrisonEscape #TrueCrime #TheFileroom",
  comment="Case file question: how did nobody notice? Tell us below."),
 dict(case="fortaleza", date="2026-12-31", slug="fortaleza-tunnel", title="They dug a 78-metre tunnel into a central bank #shorts",
  summary="In August 2005 a gang rented a shop near the Banco Central do Brasil in Fortaleza, posed as a synthetic-grass firm and dug a 78-metre tunnel, with lights and air conditioning, into the vault. Over a weekend they took almost R$165 million in R$50 notes. Much of it was never recovered, though more than 100 people were convicted.",
  sources="Agência Brasil (Aug 2005); InfoMoney; Wikipedia, \"Banco Central burglary at Fortaleza\".",
  tags=["fortaleza bank robbery", "banco central", "brazil", "tunnel heist", "2005", "true crime", "the fileroom"], hashtags="#shorts #Fortaleza #Heist #TrueCrime #TheFileroom",
  comment="Case file question: where did the rest of the money go? Tell us below."),
 dict(case="insider", date="2027-01-01", slug="dunbar-inside-job", title="$18.9 million gone, and not one shot fired #shorts",
  summary="In September 1997 Allen Pace, a safety inspector for Dunbar Armored, used what he knew about the cameras at its Los Angeles depot and his own keys to let five friends in. They tied up the guards on their break and drove off with $18.9 million, then the biggest cash robbery in US history. Two years later bills still in bank straps gave them away. Pace got 24 years, and more than $13 million was never found.",
  sources="Wikipedia, \"Dunbar Armored robbery\"; Los Angeles Times coverage (1997 to 2001); FBI.",
  tags=["dunbar armored robbery", "allen pace", "inside job", "los angeles", "1997", "true crime", "the fileroom"], hashtags="#shorts #InsideJob #Heist #TrueCrime #TheFileroom",
  comment="Case file question: where is the missing money? Tell us below."),
 dict(case="woodengun", date="2027-01-02", slug="dillinger-wooden-gun", title="He broke out of jail with a wooden gun #shorts",
  summary="On 3 March 1934 John Dillinger escaped from the Lake County jail in Crown Point, Indiana, waving a pistol he had carved from wood. He locked guards and prisoners in, took two machine guns and the sheriff's own Ford, and crossed into Illinois. That stolen car over a state line was a federal crime, and four months later federal agents shot him dead outside a Chicago cinema.",
  sources="FBI history, \"John Dillinger\"; Division of Investigation wanted notice (12 Mar 1934); Wikipedia, \"John Dillinger\".",
  tags=["john dillinger", "wooden gun", "crown point", "jail escape", "1934", "true crime", "the fileroom"], hashtags="#shorts #JohnDillinger #JailEscape #TrueCrime #TheFileroom",
  comment="Case file question: was the gun really wood? Tell us below."),
]
sys.path.insert(0, DS)
for p in P:
    c = p["case"]; src = open(f"{DS}/{c}/build_shorts.py").read(); sc = open(f"{DS}/{c}/score.py").read()
    imgs = sorted(set(re.findall(r'img="(\w\d\d)', src))); imgs = [i[:3] for i in imgs]
    tracks = list(dict.fromkeys(re.findall(r'C\("([^"]+)"', sc)))
    maps = 'realmap' in src
    hook = p["title"].replace(" #shorts", "")
    desc = (f"{hook}.\n\n{p['summary']}\n\nSOURCES: {p['sources']}\n\nSome scenes are illustrations.\n\n"
            f"MUSIC: " + ", ".join(f'"{t}"' for t in tracks) + " by Kevin MacLeod (incompetech.com), CC BY 4.0\n\n"
            "IMAGES (Wikimedia Commons): " + "; ".join(IMG[i] for i in sorted(set(imgs))) +
            ("\n\nMaps: © OpenStreetMap contributors" if maps else "") + f"\n\n{p['hashtags']}")
    post = {"format": "short", "publish_at": f"{p['date']}T19:00:00-05:00", "platforms": ["youtube"], "approved": False,
            "youtube": {"title": p["title"], "description": desc, "tags": p["tags"], "categoryId": "27", "privacy": "public", "playlist": "shorts", "synthetic": False},
            "comment": p["comment"]}
    od = f"{D}/{p['date']}-1900-short-{p['slug']}"; os.makedirs(od, exist_ok=True)
    json.dump(post, open(f"{od}/post.json", "w"), indent=2, ensure_ascii=False); print(od.split('/')[-1], len(desc), tracks)
