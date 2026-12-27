"""Kahani Wala read-only diagnosis: why do recent uploads show 0 views? Prints no secrets. Writes kahaniwala/diag/result.json."""
import json, os, re, requests, datetime as dt
API = "https://www.googleapis.com/youtube/v3"; AN = "https://youtubeanalytics.googleapis.com/v2/reports"
out = {"checked_at": dt.datetime.utcnow().isoformat() + "Z"}
def save():
    json.dump(out, open("kahaniwala/diag/result.json", "w"), indent=1, ensure_ascii=False)
try:
    r = requests.post("https://oauth2.googleapis.com/token", data={
        "client_id": os.environ["YT_CLIENT_ID"].strip(), "client_secret": os.environ["YT_CLIENT_SECRET"].strip(),
        "refresh_token": os.environ["YT_REFRESH_TOKEN_KW"].strip(), "grant_type": "refresh_token"}, timeout=30)
    tok = r.json()["access_token"]; H = {"Authorization": f"Bearer {tok}"}
    def g(path, **p):
        x = requests.get(f"{API}/{path}", params=p, headers=H, timeout=30)
        return x.json() if x.status_code == 200 else {"error": x.status_code, "text": x.text[:400]}
    ch = g("channels", part="snippet,status,statistics,brandingSettings,contentDetails,topicDetails", mine="true")
    c = ch["items"][0]; cid = c["id"]
    out["channel"] = {"id": cid, "title": c["snippet"]["title"], "handle": c["snippet"].get("customUrl"),
                      "country": c["snippet"].get("country"), "status": c.get("status"), "statistics": c.get("statistics"),
                      "branding": {k: (v if k != "description" else len(v)) for k, v in c.get("brandingSettings", {}).get("channel", {}).items()},
                      "desc_len": len(c["snippet"].get("description", "")), "topics": c.get("topicDetails")}
    up = c["contentDetails"]["relatedPlaylists"]["uploads"]
    pl = g("playlistItems", part="contentDetails,status", playlistId=up, maxResults=20)
    ids = [i["contentDetails"]["videoId"] for i in pl.get("items", [])]
    out["uploads_playlist_order"] = [(i["contentDetails"]["videoId"], i["contentDetails"].get("videoPublishedAt"), i.get("status", {}).get("privacyStatus")) for i in pl.get("items", [])]
    v = g("videos", part="snippet,status,statistics,contentDetails,processingDetails,suggestions,recordingDetails,localizations,topicDetails", id=",".join(ids))
    vids = []
    for i in v.get("items", []):
        s = i["snippet"]
        vids.append({"id": i["id"], "title": s["title"], "publishedAt": s.get("publishedAt"), "categoryId": s.get("categoryId"),
                     "lang": s.get("defaultLanguage"), "audio": s.get("defaultAudioLanguage"), "tags": len(s.get("tags", [])),
                     "desc_len": len(s.get("description", "")), "desc_start": s.get("description", "")[:120],
                     "status": i.get("status"), "stats": i.get("statistics"),
                     "duration": i["contentDetails"].get("duration"), "contentRating": i["contentDetails"].get("contentRating"),
                     "regionRestriction": i["contentDetails"].get("regionRestriction"), "licensed": i["contentDetails"].get("licensedContent"),
                     "projection": i["contentDetails"].get("projection"),
                     "processing": i.get("processingDetails"), "suggestions": i.get("suggestions"), "topics": i.get("topicDetails")})
    out["videos"] = vids
    # Public checks from outside the account (no auth): oEmbed + watch page flags + public search
    pub = []
    for x in vids[:9]:
        vid = x["id"]; d = {"id": vid}
        try:
            o = requests.get("https://www.youtube.com/oembed", params={"url": f"https://www.youtube.com/watch?v={vid}", "format": "json"}, timeout=20)
            d["oembed"] = o.status_code
            w = requests.get(f"https://www.youtube.com/watch?v={vid}", headers={"Accept-Language": "en-US,en;q=0.9", "User-Agent": "Mozilla/5.0"}, timeout=20).text
            for k in ("isFamilySafe", "isUnlisted", "isShortsEligible", "viewCount", "isCrawlable"):
                m = re.search(r'"%s":"?([^",}]+)' % k, w); d[k] = m.group(1) if m else None
            m = re.search(r'"playabilityStatus":\{"status":"([A-Z_]+)"(?:,"reason":"([^"]+)")?', w); d["playability"] = m.groups() if m else None
            d["madeForKidsFlag"] = "isMadeForKids" in w or '"madeForKids":true' in w
        except Exception as e:
            d["err"] = str(e)[:120]
        pub.append(d)
    out["public_check"] = pub
    out["search_public_latest"] = [(i["id"].get("videoId"), i["snippet"]["title"][:50], i["snippet"]["publishedAt"]) for i in
                                   g("search", part="snippet", channelId=cid, order="date", type="video", maxResults=10).get("items", [])]
    out["search_hindi_kahani"] = [(i["snippet"]["channelTitle"], i["id"].get("videoId")) for i in
                                  g("search", part="snippet", q="बंदर बना जंगल का डाकिया", type="video", maxResults=10, regionCode="IN").get("items", [])]
    # Analytics
    end = dt.date.today().isoformat(); start = "2026-12-15"
    def rep(name, **p):
        x = requests.get(AN, params={"ids": "channel==MINE", "startDate": p.pop("startDate", start), "endDate": p.pop("endDate", end), **p}, headers=H, timeout=60)
        out.setdefault("analytics", {})[name] = x.json() if x.status_code == 200 else {"error": x.status_code, "text": x.text[:300]}
    NEW = [x["id"] for x in vids if x["publishedAt"] >= "2026-12-20"]
    OLD = ["XO0AjDkaNHQ", "MGzucRokFfA", "FysiitBHEpU", "P3ndWkgsJE8", "X8selI7UB9g"]
    for vid in NEW:
        rep(f"src_{vid}", dimensions="insightTrafficSourceType", filters=f"video=={vid}", metrics="views,averageViewPercentage,averageViewDuration", startDate="2026-12-20")
        rep(f"day_{vid}", dimensions="day", filters=f"video=={vid}", metrics="views,averageViewPercentage", startDate="2026-12-20")
        rep(f"country_{vid}", dimensions="country", filters=f"video=={vid}", metrics="views", startDate="2026-12-20", sort="-views", maxResults=5)
    for vid in OLD:
        rep(f"oldsrc_{vid}", dimensions="insightTrafficSourceType", filters=f"video=={vid}", metrics="views,averageViewPercentage", startDate="2025-07-01")
        rep(f"oldday_{vid}", dimensions="day", filters=f"video=={vid}", metrics="views", startDate="2025-07-01", endDate="2025-09-30")
    rep("new_by_video", dimensions="video", metrics="views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,subscribersGained", filters="video==" + ",".join(NEW), startDate="2026-12-20")
    out["playlists_mine"] = [(i["id"], i["snippet"]["title"], i["status"]["privacyStatus"], i["contentDetails"]["itemCount"]) for i in g("playlists", part="snippet,status,contentDetails", mine="true", maxResults=50).get("items", [])]
    rep("by_day", dimensions="day", metrics="views,estimatedMinutesWatched,subscribersGained")
    rep("by_video", dimensions="video", metrics="views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage", sort="-views", maxResults=50)
    rep("traffic", dimensions="insightTrafficSourceType", metrics="views")
    rep("impressions_by_video", dimensions="video", metrics="videoThumbnailImpressions,videoThumbnailImpressionsClickRate,views", sort="-views", maxResults=50)
    rep("impressions_by_day", dimensions="day", metrics="videoThumbnailImpressions,videoThumbnailImpressionsClickRate")
    rep("content_type", dimensions="creatorContentType", metrics="views")
    rep("lifetime_by_month", dimensions="month", metrics="views,subscribersGained", startDate="2025-06-01", endDate="2026-11-30")
    # Channel-level public pages
    try:
        p = requests.get("https://www.youtube.com/@kahaniwala-nps/shorts", headers={"Accept-Language": "en-US", "User-Agent": "Mozilla/5.0"}, timeout=20).text
        out["shorts_tab_ids"] = list(dict.fromkeys(re.findall(r'"videoId":"([\w-]{11})"', p)))[:15]
        p = requests.get("https://www.youtube.com/@kahaniwala-nps/videos", headers={"Accept-Language": "en-US", "User-Agent": "Mozilla/5.0"}, timeout=20).text
        out["videos_tab_ids"] = list(dict.fromkeys(re.findall(r'"videoId":"([\w-]{11})"', p)))[:15]
    except Exception as e:
        out["tabs_err"] = str(e)[:120]
except Exception as e:
    import traceback; out["error"] = traceback.format_exc()[-800:]
save(); print(json.dumps(out, indent=1, ensure_ascii=False)[:6000])
