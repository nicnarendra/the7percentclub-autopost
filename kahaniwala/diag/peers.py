"""Read-only: what Hindi kids videos are getting views now (titles, length, made-for-kids), plus our own search terms. Prints no secrets."""
import json, os, requests, datetime as dt
API = "https://www.googleapis.com/youtube/v3"; AN = "https://youtubeanalytics.googleapis.com/v2/reports"
tok = requests.post("https://oauth2.googleapis.com/token", data={"client_id": os.environ["YT_CLIENT_ID"].strip(), "client_secret": os.environ["YT_CLIENT_SECRET"].strip(),
      "refresh_token": os.environ["YT_REFRESH_TOKEN_KW"].strip(), "grant_type": "refresh_token"}, timeout=30).json()["access_token"]
H = {"Authorization": f"Bearer {tok}"}
def g(path, **p):
    x = requests.get(f"{API}/{path}", params=p, headers=H, timeout=30); return x.json() if x.ok else {"error": x.status_code, "text": x.text[:300]}
out = {"at": dt.datetime.utcnow().isoformat() + "Z", "queries": {}}
after = (dt.datetime.utcnow() - dt.timedelta(days=30)).strftime("%Y-%m-%dT%H:%M:%SZ")
Q = [("hindi kahani", "short"), ("cartoon kahani hindi", "short"), ("moral stories in hindi", "medium"), ("jungle ki kahani", "short"), ("bedtime stories hindi", "medium"), ("hindi rhymes for kids", "medium")]
ids = {}
for q, dur in Q:
    r = g("search", part="snippet", q=q, type="video", regionCode="IN", relevanceLanguage="hi", videoDuration=dur, publishedAfter=after, order="viewCount", maxResults=15)
    out["queries"][q] = [i["id"]["videoId"] for i in r.get("items", [])] if "items" in r else r
    for i in r.get("items", []): ids[i["id"]["videoId"]] = q
vl = list(ids)
vids = []
for k in range(0, len(vl), 50):
    r = g("videos", part="snippet,statistics,contentDetails,status", id=",".join(vl[k:k+50]))
    for i in r.get("items", []):
        s = i["snippet"]
        vids.append({"id": i["id"], "q": ids[i["id"]], "channel": s["channelTitle"], "channelId": s["channelId"], "title": s["title"], "published": s["publishedAt"][:10],
                     "views": int(i["statistics"].get("viewCount", 0)), "dur": i["contentDetails"]["duration"], "mfk": i["status"].get("madeForKids"),
                     "cat": s.get("categoryId"), "tags": s.get("tags", [])[:12], "desc": s.get("description", "")[:200]})
chs = list({v["channelId"] for v in vids})
subs = {}
for k in range(0, len(chs), 50):
    r = g("channels", part="statistics,snippet", id=",".join(chs[k:k+50]))
    for i in r.get("items", []): subs[i["id"]] = (int(i["statistics"].get("subscriberCount", 0)), i["snippet"].get("publishedAt", "")[:10])
for v in vids: v["subs"], v["ch_created"] = subs.get(v["channelId"], (None, None))
out["videos"] = sorted(vids, key=lambda v: -v["views"])
def rep(name, **p):
    x = requests.get(AN, params={"ids": "channel==MINE", "startDate": "2025-06-01", "endDate": dt.date.today().isoformat(), **p}, headers=H, timeout=60)
    out.setdefault("ours", {})[name] = x.json().get("rows") if x.ok else x.text[:300]
rep("search_terms", dimensions="insightTrafficSourceDetail", filters="insightTrafficSourceType==YT_SEARCH", metrics="views", sort="-views", maxResults=40)
rep("search_terms_new", dimensions="insightTrafficSourceDetail", filters="insightTrafficSourceType==YT_SEARCH", metrics="views", sort="-views", maxResults=40, startDate="2026-12-20")
rep("age", dimensions="ageGroup", metrics="viewerPercentage")
json.dump(out, open("kahaniwala/diag/peers.json", "w"), indent=1, ensure_ascii=False)
print(len(vids), "videos")
