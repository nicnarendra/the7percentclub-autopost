"""Read-only research (24 Dec): Hindi trading Shorts that went viral in the last 45 days, and our own Shorts' numbers.
Writes research/out/feb_top.json and research/out/feb_ours.json."""
import json, os, re, requests
from datetime import datetime, timedelta, timezone
os.makedirs("research/out", exist_ok=True)
tok = requests.post("https://oauth2.googleapis.com/token", data={
    "client_id": os.environ["YT_CLIENT_ID"], "client_secret": os.environ["YT_CLIENT_SECRET"],
    "refresh_token": os.environ["YT_REFRESH_TOKEN"], "grant_type": "refresh_token"}, timeout=30).json()["access_token"]
H = {"Authorization": f"Bearer {tok}"}
API = "https://www.googleapis.com/youtube/v3"
now = datetime.now(timezone.utc)
after = (now - timedelta(days=30)).strftime("%Y-%m-%dT00:00:00Z")
queries = ["trading tips hindi #shorts", "stock market hindi #shorts", "share market #shorts", "option trading hindi #shorts", "trading rules #shorts", "trap trading #shorts", "liquidity sweep #shorts", "breakout trading #shorts", "trend trading #shorts", "support resistance #shorts", "ema strategy #shorts", "moving average #shorts", "trading book #shorts", "trader mindset #shorts", ""trading #shorts hindi", "price action #shorts", "intraday trading #shorts", "trading psychology #shorts hindi",
           "scalping #shorts", "candlestick pattern #shorts", "trading strategy hindi #shorts", "option buying #shorts",
           "chart pattern #shorts", "indicator trading #shorts", "nifty trading #shorts", "trader story #shorts",
           "smart money concept #shorts", "swing trading #shorts"]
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
        m = re.match(r"PT(?:(\d+)M)?(?:(\d+)S)?$", v["contentDetails"]["duration"])
        secs = (int(m.group(1) or 0) * 60 + int(m.group(2) or 0)) if m else None
        s = v["statistics"]; pub = v["snippet"]["publishedAt"]
        age = max(1.0, (now - datetime.fromisoformat(pub.replace("Z", "+00:00"))).total_seconds() / 86400)
        vids.append({"id": v["id"], "title": v["snippet"]["title"], "channel": v["snippet"]["channelTitle"], "channelId": v["snippet"]["channelId"],
            "published": pub[:10], "age_days": round(age, 1), "secs": secs, "views": int(s.get("viewCount", 0)),
            "views_per_day": round(int(s.get("viewCount", 0)) / age), "likes": int(s.get("likeCount", 0)), "comments": int(s.get("commentCount", 0)),
            "lang": v["snippet"].get("defaultAudioLanguage"), "desc": v["snippet"].get("description", "")[:300],
            "tags": v["snippet"].get("tags", [])[:12], "q": src[v["id"]]})
vids.sort(key=lambda x: -x["views"])
chs = list({v["channelId"] for v in vids[:150]}); chinfo = {}
for i in range(0, len(chs), 50):
    r = requests.get(f"{API}/channels", headers=H, params={"part": "snippet,statistics", "id": ",".join(chs[i:i+50])}, timeout=30).json()
    for c in r.get("items", []):
        chinfo[c["id"]] = {"title": c["snippet"]["title"], "subs": c["statistics"].get("subscriberCount")}
json.dump({"after": after, "videos": vids, "channels": chinfo}, open("research/out/feb_top.json", "w"), ensure_ascii=False, indent=1)
print("top shorts", len(vids))
mine = requests.get(f"{API}/search", headers=H, params={"part": "id", "forMine": "true", "type": "video", "maxResults": 50, "order": "date"}, timeout=30).json()
ours = [it["id"]["videoId"] for it in mine.get("items", [])]
live = {}
for i in range(0, len(ours), 50):
    r = requests.get(f"{API}/videos", headers=H, params={"part": "snippet,statistics,contentDetails,status", "id": ",".join(ours[i:i+50])}, timeout=30).json()
    for v in r.get("items", []):
        live[v["id"]] = {"title": v["snippet"]["title"], "published": v["snippet"]["publishedAt"], "privacy": v["status"].get("privacyStatus"),
                         "views": v["statistics"].get("viewCount"), "likes": v["statistics"].get("likeCount"), "dur": v["contentDetails"]["duration"]}
for v in ours:
    r2 = requests.get("https://youtubeanalytics.googleapis.com/v2/reports", headers=H, params={"ids": "channel==MINE",
        "startDate": "2026-12-01", "endDate": now.strftime("%Y-%m-%d"), "metrics": "views,engagedViews,averageViewPercentage,averageViewDuration,subscribersGained,shares",
        "filters": f"video=={v}"}, timeout=30)
    live.setdefault(v, {})["analytics"] = r2.json().get("rows") if r2.status_code == 200 else r2.text[:200]
json.dump({"live": live}, open("research/out/feb_ours.json", "w"), ensure_ascii=False, indent=1)
print("ours", len(live))
