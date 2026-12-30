# Writes post.json for the Hoffa episode (chapters from e_timings.json). usage: python post_ep.py <queue folder>
import json, sys, os
tm = json.load(open("/tmp/fr/hoffa/e_timings.json")); q = sys.argv[1]
fmt = lambda s: f"{int(s // 60)}:{int(s % 60):02d}"
ch = ["0:00 A phone call from a parking lot"] + [f"{fmt(b['start'])} {b['title']}" for b in tm["beats"] if b.get("chapter")]
music = []
for x in [tm.get("intro_music")] + [b.get("music") for b in tm["beats"] if b.get("music")]:
    if x and x not in music: music.append(x)
desc = f"""On July 30, 1975, Jimmy Hoffa called his wife from a pay phone outside the Machus Red Fox restaurant near Detroit. The men he had come to meet hadn't shown up, he said. He'd be home by four. He never came home.

From a teenager who led a strike over a truckload of strawberries, to the most powerful union boss in America, to his feud with Robert Kennedy, prison, and the fight to win his union back: this is the story of the man who vanished from a parking lot. The foster son and the maroon car, the hair in the back seat, the farms, fields and landfills the FBI dug up, and the men who claimed they knew. 51 years later there is still no body, and no one has ever been charged.

Every confession in this film is told as a claim, with who made it and when. None has been proven.

What do you think happened to Jimmy Hoffa? Tell us in the comments.

CHAPTERS
""" + "\n".join(ch) + """

SOURCES
Associated Press, "Events in the disappearance of Jimmy Hoffa" (chronology, 21 Jul 2022)
CBS News Detroit, "50 years after Jimmy Hoffa was last seen" (30 Jul 2025)
NPR, Jimmy Hoffa disappearance at 50 (30 Jul 2025)
Detroit Historical Society, Encyclopedia of Detroit, "Hoffa, Jimmy"
Indiana Historical Bureau, marker "James R. 'Jimmy' Hoffa" (Kroger strike, 1931)
PBS American Experience, "RFK: James R. 'Jimmy' Hoffa"
Biography.com, "Jimmy Hoffa" and "Where is Jimmy Hoffa buried?"
Wikipedia, "Jimmy Hoffa" (convictions, Lewisburg, commutation, witnesses in the lot, the Mercury)
Fox News (18 Jul 2026), the Hoffa family's letter to the FBI; WHMI / Fox (30 Jul 2026), FBI: the case "remains ongoing and active"
Sources differ on the Teamsters' size under Hoffa (1.3 to 2 million members); this film says "well over a million". The 2001 hair match was reported by The Detroit News; the FBI never announced it.

Some scenes are illustrations and are labelled on screen. No one named in this film has been charged in connection with Hoffa's disappearance. Maps: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright

MUSIC
""" + ", ".join(f'"{m}"' for m in music) + """ by Kevin MacLeod (incompetech.com), CC BY 4.0

IMAGES
Library of Congress, Prints & Photographs Division (U.S. News & World Report Magazine Collection, no known restrictions): Hoffa at the Senate Rackets Committee, Aug 1957; Hoffa sworn in before the Senate Select Committee, 24 Jan 1961; Hoffa faces reporters after testifying, 1 Feb 1963; Hoffa at a press conference, 6 Nov 1963; Hoffa at a bargaining session, 17 Jan 1967
Library of Congress, New York World-Telegram & Sun Collection (no known restrictions): James P. Hoffa with his father, 1965
Wikimedia Commons: Jimmy Hoffa, 1965: John Bottega, New York World-Telegram & Sun, Public domain (File:Jimmy Hoffa.jpg); Jimmy Hoffa after his arraignment, 1962: Charles Kelly, Public domain (File:Jimmy Hoffa waves after arraignment 1962.jpg); Jimmy Hoffa with his son James P. Hoffa, 1965: John Bottega, NYWT&S, Public domain (File:James R. Hoffa and James P. Hoffa NYWTS.jpg); Jimmy Hoffa (cropped): Garam, CC0 (File:James R. Hoffa NYWTS (cropped).jpg); Giants Stadium aerial, 2006: dsearls (Flickr), CC BY-SA 2.0 (File:Giants Stadium aerial.jpg); Giants Stadium and its replacement, 2008: Agardk, CC BY-SA 3.0 (File:Giant's Stadium Old and New.jpg)LAKEORION

#JimmyHoffa #TrueCrime #Unsolved #Documentary #TheFileroom"""
lake = os.environ.get("LAKE_CREDIT", "")
desc = desc.replace("LAKEORION", ("; " + lake) if lake else "")
post = {"format": "long", "publish_at": "2027-01-03T15:00:00-05:00", "platforms": ["youtube"], "approved": False,
        "youtube": {"title": "Jimmy Hoffa: The Man Who Vanished From a Parking Lot", "description": desc,
                    "tags": ["jimmy hoffa", "hoffa disappearance", "teamsters", "machus red fox", "robert kennedy", "unsolved mystery", "true crime documentary", "the fileroom", "the irishman", "frank sheeran"],
                    "categoryId": "27", "privacy": "public", "playlist": "unsolved", "synthetic": False},
        "comment": "Case file question: Hoffa told his wife he'd be home by four. What do you think happened after that phone call?"}
os.makedirs(q, exist_ok=True); json.dump(post, open(f"{q}/post.json", "w"), indent=1); print(len(desc), "chars"); print("\n".join(ch))
