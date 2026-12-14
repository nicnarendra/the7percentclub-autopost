"""Print what YouTube shows for the given video ids (status, processing, restrictions)
and whether the public oEmbed lookup works. Changes nothing unless FIX_EMBED=yes."""
import json, os, sys, requests
ids = [i for i in os.environ.get("VIDEO_IDS", "").split() if i]
r = requests.post("https://oauth2.googleapis.com/token", data={
    "client_id": os.environ["YT_CLIENT_ID"], "client_secret": os.environ["YT_CLIENT_SECRET"],
    "refresh_token": os.environ["YT_REFRESH_TOKEN"], "grant_type": "refresh_token"}, timeout=30)
r.raise_for_status(); tok = r.json()["access_token"]
v = requests.get("https://www.googleapis.com/youtube/v3/videos", headers={"Authorization": f"Bearer {tok}"}, timeout=30,
                 params={"part": "status,contentDetails,processingDetails,statistics,snippet", "id": ",".join(ids)}).json()
FIX = os.environ.get("FIX_EMBED") == "yes"
if FIX:  # owner's yes, 14 Dec: turn embedding and public stats back on, keeping everything else as it is
    for it in v.get("items", []):
        st = it["status"]
        if st.get("privacyStatus") != "public": print("FIX skipped, not public:", it["id"]); continue
        body = {"id": it["id"], "status": {"privacyStatus": "public", "embeddable": True, "publicStatsViewable": True,
                "license": st.get("license", "youtube"), "selfDeclaredMadeForKids": st.get("madeForKids", False)}}
        u = requests.put("https://www.googleapis.com/youtube/v3/videos", params={"part": "status"}, json=body,
                         headers={"Authorization": f"Bearer {tok}"}, timeout=30)
        print("FIX", it["id"], u.status_code, json.dumps(u.json().get("status", u.text[:200]) if u.status_code < 300 else u.text[:300]))
    v = requests.get("https://www.googleapis.com/youtube/v3/videos", headers={"Authorization": f"Bearer {tok}"}, timeout=30,
                     params={"part": "status,contentDetails,processingDetails,statistics,snippet", "id": ",".join(ids)}).json()
found = {}
for it in v.get("items", []):
    found[it["id"]] = 1
    out = {"id": it["id"], "title": it["snippet"]["title"][:60], "publishedAt": it["snippet"].get("publishedAt"),
           "status": it.get("status"), "processing": it.get("processingDetails", {}).get("processingStatus"),
           "regionRestriction": it.get("contentDetails", {}).get("regionRestriction"),
           "contentRating": it.get("contentDetails", {}).get("contentRating"), "statistics": it.get("statistics")}
    print("VIDEO", json.dumps(out))
for i in ids:
    if i not in found: print("VIDEO", i, "NOT RETURNED BY API", json.dumps(v.get("error"))[:300])
    for u in (f"https://www.youtube.com/watch?v={i}", f"https://www.youtube.com/shorts/{i}"):
        o = requests.get("https://www.youtube.com/oembed", params={"url": u, "format": "json"}, timeout=30)
        print("OEMBED", i, u.split("/")[3][:6], o.status_code, o.text[:120].replace("\n", " "))
