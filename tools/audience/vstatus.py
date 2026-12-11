# Read-only: status of recent videos (privacy, embeddable, age restriction, region block), and oEmbed answer.
import os, sys, requests
tok = requests.post("https://oauth2.googleapis.com/token", data={"client_id": os.environ["YT_CLIENT_ID"], "client_secret": os.environ["YT_CLIENT_SECRET"],
      "refresh_token": os.environ[sys.argv[1]], "grant_type": "refresh_token"}, timeout=30).json()["access_token"]
ids = sys.argv[2].split(",")
r = requests.get("https://www.googleapis.com/youtube/v3/videos", params={"part": "status,contentDetails,snippet", "id": ",".join(ids)},
                 headers={"Authorization": f"Bearer {tok}"}, timeout=30).json()
seen = set()
for it in r.get("items", []):
    seen.add(it["id"]); s = it["status"]; c = it["contentDetails"]
    o = requests.get("https://www.youtube.com/oembed", params={"url": f"https://www.youtube.com/watch?v={it['id']}", "format": "json"}, timeout=15).status_code
    print(it["id"], s.get("privacyStatus"), "upload", s.get("uploadStatus"), "embeddable", s.get("embeddable"), "madeForKids", s.get("madeForKids"),
          "age", c.get("contentRating", {}).get("ytRating"), "region", c.get("regionRestriction"), "oembed", o, it["snippet"]["title"][:60])
for i in ids:
    if i not in seen: print(i, "NOT FOUND (deleted or not this channel)")
