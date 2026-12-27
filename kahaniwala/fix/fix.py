"""Kahani Wala channel fix (metadata only): public playlists for stories and rhymes, all public uploads added,
and a stories shelf on the channel home page. Safe to re-run: skips what already exists. Prints no secrets."""
import json, os, time, requests, datetime as dt
API = "https://www.googleapis.com/youtube/v3"
tok = requests.post("https://oauth2.googleapis.com/token", data={"client_id": os.environ["YT_CLIENT_ID"].strip(), "client_secret": os.environ["YT_CLIENT_SECRET"].strip(),
      "refresh_token": os.environ["YT_REFRESH_TOKEN_KW"].strip(), "grant_type": "refresh_token"}, timeout=30).json()["access_token"]
H = {"Authorization": f"Bearer {tok}"}
log = []
def call(m, path, **kw):
    r = requests.request(m, f"{API}/{path}", headers=H, timeout=60, **kw)
    if r.status_code >= 300: raise RuntimeError(f"{m} {path} {r.status_code} {r.text[:300]}")
    return r.json() if r.text else {}
ch = call("GET", "channels", params={"part": "snippet,contentDetails", "mine": "true"})["items"][0]
assert ch["snippet"].get("customUrl", "").lower() == "@kahaniwala-nps", "wrong channel"
cid = ch["id"]; up = ch["contentDetails"]["relatedPlaylists"]["uploads"]
items = call("GET", "playlistItems", params={"part": "contentDetails,status", "playlistId": up, "maxResults": 50})["items"]
pub = [i["contentDetails"]["videoId"] for i in items if i["status"]["privacyStatus"] == "public"]
RHYMES = {"0Fn37KHIr2E", "v66mbhljjOo"}
PL = {"stories": {"title": "Hindi Kahaniyan for Kids | बच्चों की हिंदी कहानियाँ | Moral Stories in Hindi",
                  "description": "बच्चों के लिए मज़ेदार हिंदी कहानियाँ: जंगल की कहानियाँ, जानवरों की कहानियाँ और सीख वाली कहानियाँ। Hindi moral stories and cartoon kahaniyan for kids. नई कहानी हर दिन शाम 7 बजे।",
                  "videos": [v for v in pub if v not in RHYMES]},
      "rhymes": {"title": "Hindi Nursery Rhymes | बच्चों की कविताएँ | Kids Songs",
                 "description": "बच्चों के लिए कविताएँ और गाने। Nursery rhymes and kids songs from Kahani Wala.",
                 "videos": [v for v in pub if v in RHYMES]}}
existing = {p["snippet"]["title"]: p["id"] for p in call("GET", "playlists", params={"part": "snippet", "mine": "true", "maxResults": 50}).get("items", [])}
ids = {}
for k, p in PL.items():
    pid = existing.get(p["title"])
    if not pid:
        pid = call("POST", "playlists", params={"part": "snippet,status"}, json={"snippet": {"title": p["title"], "description": p["description"], "defaultLanguage": "hi"},
                                                                                  "status": {"privacyStatus": "public"}})["id"]
        log.append(f"created playlist {k} {pid}")
    ids[k] = pid
    have = set()
    try:
        have = {i["contentDetails"]["videoId"] for i in call("GET", "playlistItems", params={"part": "contentDetails", "playlistId": pid, "maxResults": 50}).get("items", [])}
    except Exception as e:
        log.append(f"read {k} items skipped (new playlist): {str(e)[:60]}")
    for v in p["videos"]:
        if v in have: continue
        for t in range(4):
          try:
            call("POST", "playlistItems", params={"part": "snippet"}, json={"snippet": {"playlistId": pid, "resourceId": {"kind": "youtube#video", "videoId": v}}})
            log.append(f"added {v} to {k}"); break
          except Exception as e:
            if t == 3: log.append(f"add {v} to {k} FAILED {str(e)[:200]}")
            else: time.sleep(10)
secs = call("GET", "channelSections", params={"part": "snippet,contentDetails", "mine": "true"}).get("items", [])
if not any(ids["stories"] in s.get("contentDetails", {}).get("playlists", []) for s in secs):
    try:
        call("POST", "channelSections", params={"part": "snippet,contentDetails"}, json={"snippet": {"type": "singlePlaylist", "position": 0},
                                                                                         "contentDetails": {"playlists": [ids["stories"]]}})
        log.append("home shelf added: stories")
    except Exception as e:
        log.append(f"home shelf FAILED {e}")
time.sleep(5)
after = {k: call("GET", "playlists", params={"part": "status,contentDetails", "id": v})["items"][0] for k, v in ids.items()}
out = {"at": dt.datetime.utcnow().isoformat() + "Z", "playlists": ids, "log": log,
       "check": {k: (a["status"]["privacyStatus"], a["contentDetails"]["itemCount"]) for k, a in after.items()},
       "sections": [(s["snippet"]["type"], s.get("contentDetails", {}).get("playlists")) for s in call("GET", "channelSections", params={"part": "snippet,contentDetails", "mine": "true"}).get("items", [])]}
json.dump(out, open("kahaniwala/fix/result.json", "w"), indent=1, ensure_ascii=False); print(json.dumps(out, indent=1, ensure_ascii=False))
