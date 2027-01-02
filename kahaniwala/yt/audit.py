"""Kahani Wala read-only audit: channel settings, every upload, lifetime analytics. Writes out/audit.json. Prints no secrets."""
import json, os, datetime as dt, requests
API = "https://www.googleapis.com/youtube/v3"; AN = "https://youtubeanalytics.googleapis.com/v2/reports"
r = requests.post("https://oauth2.googleapis.com/token", data={"client_id": os.environ["YT_CLIENT_ID"].strip(),
    "client_secret": os.environ["YT_CLIENT_SECRET"].strip(), "refresh_token": os.environ["YT_REFRESH_TOKEN_KW"].strip(),
    "grant_type": "refresh_token"}, timeout=30); r.raise_for_status()
H = {"Authorization": "Bearer " + r.json()["access_token"]}
def get(path, **p):
    x = requests.get(f"{API}/{path}", headers=H, params=p, timeout=60)
    return x.json() if x.status_code == 200 else {"error": x.status_code, "text": x.text[:300]}
out = {"at": dt.datetime.utcnow().isoformat() + "Z"}
ch = get("channels", part="snippet,brandingSettings,status,statistics,contentDetails,localizations,topicDetails", mine="true")["items"][0]
out["channel"] = ch
up = ch["contentDetails"]["relatedPlaylists"]["uploads"]; ids = []; tok = None
while True:
    j = get("playlistItems", part="contentDetails", playlistId=up, maxResults=50, **({"pageToken": tok} if tok else {}))
    ids += [i["contentDetails"]["videoId"] for i in j.get("items", [])]; tok = j.get("nextPageToken")
    if not tok: break
vids = []
for k in range(0, len(ids), 50):
    for v in get("videos", part="snippet,statistics,contentDetails,status,topicDetails", id=",".join(ids[k:k+50])).get("items", []):
        sn = v["snippet"]
        vids.append({"id": v["id"], "title": sn["title"], "published": sn["publishedAt"], "description": sn.get("description", "")[:600],
                     "tags": sn.get("tags", []), "lang": sn.get("defaultLanguage"), "audio_lang": sn.get("defaultAudioLanguage"),
                     "category": sn.get("categoryId"), "duration": v["contentDetails"]["duration"], "stats": v.get("statistics", {}),
                     "status": v.get("status", {})})
out["videos"] = vids
out["playlists"] = [{"id": p["id"], "title": p["snippet"]["title"], "count": p["contentDetails"]["itemCount"], "privacy": p["status"]["privacyStatus"]}
                    for p in get("playlists", part="snippet,contentDetails,status", mine="true", maxResults=50).get("items", [])]
start = ch["snippet"]["publishedAt"][:10]; end = dt.date.today().isoformat()
def rep(name, **p):
    x = requests.get(AN, headers=H, timeout=60, params={"ids": "channel==MINE", "startDate": start, "endDate": end, **p})
    out.setdefault("analytics", {})[name] = x.json() if x.status_code == 200 else {"error": x.status_code, "text": x.text[:300]}
M = "views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained"
rep("by_video", dimensions="video", metrics=M, sort="-views", maxResults=200)
rep("by_month", dimensions="month", metrics="views,estimatedMinutesWatched,subscribersGained,subscribersLost")
rep("traffic", dimensions="insightTrafficSourceType", metrics="views,estimatedMinutesWatched", sort="-views")
rep("search_terms", dimensions="insightTrafficSourceDetail", filters="insightTrafficSourceType==YT_SEARCH", metrics="views", sort="-views", maxResults=25)
rep("suggested_from", dimensions="insightTrafficSourceDetail", filters="insightTrafficSourceType==RELATED_VIDEO", metrics="views", sort="-views", maxResults=25)
rep("country", dimensions="country", metrics="views,estimatedMinutesWatched", sort="-views", maxResults=15)
rep("device", dimensions="deviceType", metrics="views,estimatedMinutesWatched", sort="-views")
rep("playback", dimensions="insightPlaybackLocationType", metrics="views", sort="-views")
rep("age_gender", dimensions="ageGroup,gender", metrics="viewerPercentage")
rep("shorts_vs_long", dimensions="creatorContentType", metrics="views,estimatedMinutesWatched,averageViewPercentage")
os.makedirs("out", exist_ok=True); json.dump(out, open("out/audit.json", "w"), indent=1, ensure_ascii=False)
print("videos", len(vids), "analytics", {k: ("ok" if "rows" in v else v.get("error")) for k, v in out["analytics"].items()})
print("AUDIT_JSON_BEGIN"); print(json.dumps(out, ensure_ascii=False)); print("AUDIT_JSON_END")
