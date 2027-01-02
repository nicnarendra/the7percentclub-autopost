# Writes post.json for the Great Train Robbery episode (chapters from e_timings.json). usage: python post_ep.py <queue folder>
import json, sys, os
tm = json.load(open("/tmp/fr/train/e_timings.json")); q = sys.argv[1]
fmt = lambda s: f"{int(s // 60)}:{int(s % 60):02d}"
ch = ["0:00 A red light at 3 a.m."] + [f"{fmt(b['start'])} {b['title']}" for b in tm["beats"] if b.get("chapter")]
music = []
for x in [tm.get("intro_music")] + [b.get("music") for b in tm["beats"] if b.get("music")]:
    if x and x not in music: music.append(x)
credits = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "credits.txt")).read().strip()
desc = f"""At 3 a.m. on 8 August 1963, a Royal Mail train racing through Buckinghamshire stopped at a red light. The light was a fake: a glove over the green lamp, a battery wired to the red. Within half an hour, a gang of about fifteen men had taken more than £2.5 million.

This is the full story of the Great Train Robbery: the travelling post office and its spare money carriage with no alarms, the inside man they called the Ulsterman, the attack on driver Jack Mills, the human chain at Bridego Bridge, the Monopoly game at Leatherslade Farm that left fingerprints behind, the 30-year sentences, the escapes of Charlie Wilson and Ronnie Biggs, and the money that was never found. It is also the story of the driver from Crewe who never got over that night.

Disputed points are told as disputed: accounts differ on what Jack Mills was struck with, and on who the Ulsterman was.

So were they daring outlaws, or just violent thieves? Tell us in the comments.

CHAPTERS
""" + "\n".join(ch) + """

SOURCES
The National Archives (UK) blog, "The Great Train Robbery"
British Transport Police, "Our history: the Great Train Robbery"
Wikipedia, "Great Train Robbery (1963)" (timeline, train and staff, police figure of £2,595,997 in 636 packages, arrests, escapes, the Ulsterman)
Crime+Investigation UK, "The Great Train Robbery: six decades later"
PA / Yahoo News, "On this day: Great Train Robbers sentenced" (16 April 1964; Mr Justice Edmund Davies)
ITV News (8 Aug 2013), "50 years on: what happened to the Great Train Robbers?"
The Postal Museum, "The Great Train Robbery: Crime & The Post"
Milton Keynes Heritage, "The Great Train Robbery"
Sources differ on the total (press £2.63m, police £2.6m) and its value today; this film says "tens of millions".

Some scenes are illustrations and are labelled on screen. Maps: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright

MUSIC
""" + ", ".join(f'"{m}"' for m in music) + """ by Kevin MacLeod (incompetech.com), CC BY 4.0

IMAGES (Wikimedia Commons)
""" + credits + """

#GreatTrainRobbery #TrueCrime #Heist #Documentary #TheFileroom"""
post = {"format": "long", "publish_at": "2027-01-06T15:00:00-05:00", "platforms": ["youtube"], "approved": False,
        "youtube": {"title": "The Great Train Robbery: 15 Men and a Stolen Train", "description": desc,
                    "tags": ["great train robbery", "1963", "ronnie biggs", "bruce reynolds", "jack mills", "bridego bridge", "leatherslade farm", "heist documentary", "true crime documentary", "the fileroom"],
                    "categoryId": "27", "privacy": "public", "playlist": "heists", "synthetic": False},
        "comment": "Case file question: daring outlaws, or violent thieves? And where do you think the rest of the money went?"}
os.makedirs(q, exist_ok=True); json.dump(post, open(f"{q}/post.json", "w"), indent=1); print(len(desc), "chars"); print("\n".join(ch))
