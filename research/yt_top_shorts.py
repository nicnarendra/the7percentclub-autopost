"""Read-only research: most-viewed Indian trading/finance Shorts of the last months,
plus audience retention curves for our own Shorts. Writes research/out/*.json."""
import json, os, re, requests
from datetime import datetime, timedelta, timezone
os.makedirs("research/out", exist_ok=True)
tok = requests.post("https://oauth2.googleapis.com/token", data={
    "client_id": os.environ["YT_CLIENT_ID"], "client_secret": os.environ["YT_CLIENT_SECRET"],
    "refresh_token": os.environ["YT_REFRESH_TOKEN"], "grant_type": "refresh_token"}, timeout=30).json()["access_token"]
H = {"Authorization": f"Bearer {tok}"}
API = "https://www.googleapis.com/youtube/v3"
after = (datetime.now(timezone.utc) - timedelta(days=150)).strftime("%Y-%m-%dT00:00:00Z")
queries = ["trading #shorts", "stock market #shorts hindi", "price action #shorts", "option trading #shorts",
           "intraday trading #shorts", "trading psychology #shorts", "share market #shorts", "trader #shorts",
           "scalping #shorts", "candlestick pattern #shorts", "stock market facts #shorts", "trading strategy hindi #shorts"]
ids, src = [], {}
for q in queries:
    r = requests.get(f"{API}/search", headers=H, params={"part": "id", "q": q, "type": "video", "videoDuration": "short",
        "regionCode": "IN", "relevanceLanguage": "hi", "order": "viewCount", "publishedAfter": after, "maxResults": 50}, timeout=30)
    if r.status_code != 200:
        print("search failed", q, r.status_code, r.text[:300]); continue
    for it in r.json().get("items", []):
        v = it["id"]["videoId"]
        if v not in src: ids.append(v); src[v] = q
vids = []
for i in range(0, len(ids), 50):
    r = requests.get(f"{API}/videos", headers=H, params={"part": "snippet,statistics,contentDetails", "id": ",".join(ids[i:i+50])}, timeout=30).json()
    for v in r.get("items", []):
        d = v["contentDetails"]["duration"]
        m = re.match(r"PT(?:(\d+)M)?(?:(\d+)S)?$", d)
        secs = (int(m.group(1) or 0) * 60 + int(m.group(2) or 0)) if m else None
        s = v["statistics"]
        vids.append({"id": v["id"], "title": v["snippet"]["title"], "channel": v["snippet"]["channelTitle"],
            "channelId": v["snippet"]["channelId"], "published": v["snippet"]["publishedAt"][:10], "secs": secs,
            "views": int(s.get("viewCount", 0)), "likes": int(s.get("likeCount", 0)), "comments": int(s.get("commentCount", 0)),
            "lang": v["snippet"].get("defaultAudioLanguage"), "desc": v["snippet"].get("description", "")[:200],
            "tags": v["snippet"].get("tags", [])[:10], "thumb": v["snippet"]["thumbnails"].get("high", {}).get("url"), "q": src[v["id"]]})
vids.sort(key=lambda x: -x["views"])
chs = list({v["channelId"] for v in vids[:120]})
chinfo = {}
for i in range(0, len(chs), 50):
    r = requests.get(f"{API}/channels", headers=H, params={"part": "snippet,statistics", "id": ",".join(chs[i:i+50])}, timeout=30).json()
    for c in r.get("items", []):
        chinfo[c["id"]] = {"title": c["snippet"]["title"], "subs": c["statistics"].get("subscriberCount"),
            "videos": c["statistics"].get("videoCount"), "country": c["snippet"].get("country"), "desc": c["snippet"].get("description", "")[:200]}
json.dump({"after": after, "videos": vids, "channels": chinfo}, open("research/out/top_shorts.json", "w"), ensure_ascii=False, indent=1)
print("top shorts", len(vids))
# retention curves for our own Shorts
ours = ["NQ3SbPlTn8g", "tKUve82iP7g", "i2fugX2E_l0", "hPSYvc7XsXs", "MySh2kVoCZM", "42eqHPEd2_8", "XsH0kzf2D0c", "nKWz_rqt6Pw", "LzDHoKfWxao"]
mine = requests.get(f"{API}/search", headers=H, params={"part": "id", "forMine": "true", "type": "video", "maxResults": 50, "order": "date"}, timeout=30).json()
for it in mine.get("items", []):
    if it["id"]["videoId"] not in ours: ours.append(it["id"]["videoId"])
live = {}
for i in range(0, len(ours), 50):
    r = requests.get(f"{API}/videos", headers=H, params={"part": "snippet,statistics,contentDetails", "id": ",".join(ours[i:i+50])}, timeout=30).json()
    for v in r.get("items", []):
        live[v["id"]] = {"title": v["snippet"]["title"], "published": v["snippet"]["publishedAt"], "views": v["statistics"].get("viewCount"), "dur": v["contentDetails"]["duration"]}
ret = {}
for v in ours:
    r = requests.get("https://youtubeanalytics.googleapis.com/v2/reports", headers=H, params={"ids": "channel==MINE",
        "startDate": "2026-11-01", "endDate": datetime.now(timezone.utc).strftime("%Y-%m-%d"), "metrics": "audienceWatchRatio,relativeRetentionPerformance",
        "dimensions": "elapsedVideoTimeRatio", "filters": f"video=={v}"}, timeout=30)
    ret[v] = r.json().get("rows") if r.status_code == 200 else {"error": r.status_code, "text": r.text[:200]}
    r2 = requests.get("https://youtubeanalytics.googleapis.com/v2/reports", headers=H, params={"ids": "channel==MINE",
        "startDate": "2026-11-01", "endDate": datetime.now(timezone.utc).strftime("%Y-%m-%d"), "metrics": "views,engagedViews,averageViewPercentage",
        "filters": f"video=={v}"}, timeout=30)
    live.setdefault(v, {})["engaged"] = r2.json().get("rows") if r2.status_code == 200 else r2.text[:200]
json.dump({"live": live, "retention": ret}, open("research/out/ours.json", "w"), ensure_ascii=False, indent=1)
print("ours", len(live))
