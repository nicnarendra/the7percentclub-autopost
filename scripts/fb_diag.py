#!/usr/bin/env python3
"""Read-only Facebook diagnostics. Prints no token. Changes nothing."""
import json, os, glob, sys, datetime as dt
import requests
G = "https://graph.facebook.com/v22.0"
TOK = os.environ["META_PAGE_TOKEN"]

def get(path, **p):
    p["access_token"] = TOK
    try:
        r = requests.get(f"{G}/{path}", params=p, timeout=40)
        j = r.json()
    except Exception as e:
        return {"exc": str(e)[:200]}
    if isinstance(j, dict):
        j.pop("paging", None)
        if "error" in j: return {"error": j["error"].get("message", "")[:220], "code": j["error"].get("code")}
    return j

def show(label, obj):
    s = json.dumps(obj, ensure_ascii=False)
    if TOK in s: s = s.replace(TOK, "***")
    print(f"## {label}: {s[:3000]}")

me = get("me", fields="id,name")
show("me", me)
page = os.environ.get("FB_PAGE_ID") or me.get("id")
for f in ["name", "link", "is_published", "fan_count", "followers_count", "category", "verification_status",
          "has_transitioned_to_new_page_experience", "country_page_likes", "is_unclaimed", "restrictions",
          "is_eligible_for_branded_content", "about", "username", "instagram_business_account{id,username,followers_count}"]:
    show(f"page.{f}", get(page, fields=f))
show("me/permissions", get("me/permissions"))
since = int((dt.datetime.utcnow() - dt.timedelta(days=27)).timestamp()); until = int(dt.datetime.utcnow().timestamp())
for m in ["page_impressions_unique", "page_media_view", "page_post_engagements", "page_video_views", "page_daily_follows_unique",
          "page_follows", "page_fans", "page_views_total", "page_impressions"]:
    j = get(f"{page}/insights", metric=m, period="day", since=since, until=until)
    if "data" in j:
        vals = [(v["end_time"][:10], v["value"]) for d in j["data"] for v in d.get("values", [])]
        tot = sum(v for _, v in vals if isinstance(v, (int, float)))
        show(f"insights.{m}", {"total": tot, "last": vals[-7:]})
    else:
        show(f"insights.{m}", j)
reels = get(f"{page}/video_reels", fields="id,created_time,updated_time,status,published,permalink_url,length,post_id", limit=60)
show("page/video_reels count", len(reels.get("data", [])) if "data" in reels else reels)
if "data" in reels:
    for r in reels["data"][:6]: show("reel sample", r)
show("page/videos count", len(get(f"{page}/videos", fields="id", limit=100).get("data", [])))
posts = get(f"{page}/published_posts", fields="id,created_time,status_type,is_published,permalink_url", limit=10)
show("published_posts sample", posts)
show("scheduled_posts", get(f"{page}/scheduled_posts", fields="id,scheduled_publish_time", limit=20))
# per queue item
items = []
for pj in sorted(glob.glob("queue/*/post.json")):
    it = json.load(open(pj)); fb = (it.get("results") or {}).get("facebook") or {}
    if fb.get("id"): items.append((pj.split("/")[-2], fb["id"], it.get("publish_at")))
print(f"## queue items with facebook id: {len(items)}")
for name, vid, pub in items[-30:]:
    v = get(vid, fields="id,status,published,permalink_url,created_time,updated_time,length,post_id,scheduled_publish_time,content_category,privacy,is_instagram_eligible,universal_video_id")
    if "error" in v:
        v2 = get(vid, fields="id,status,published,permalink_url,created_time,length,post_id")
        v = {**v2, "first_error": v["error"]} if "error" not in v2 else {"error": v["error"], "error2": v2["error"]}
    ins = get(f"{vid}/video_insights")
    keep = {}
    for row in ins.get("data", []) if isinstance(ins, dict) else []:
        val = (row.get("values") or [{}])[0].get("value")
        if row.get("name") in ("blue_reels_play_count", "fb_reels_total_plays", "fb_reels_replay_count", "post_impressions_unique",
                               "post_video_avg_time_watched", "post_video_view_time", "post_video_followers", "post_video_social_actions"):
            keep[row["name"]] = val
    if not keep: keep = ins
    st = v.get("status") if isinstance(v, dict) else None
    show(f"item {name} pub {pub}", {"video": {k: v.get(k) for k in ("published", "status", "length", "post_id", "created_time", "privacy", "error", "error2", "first_error", "content_category", "permalink_url")} if isinstance(v, dict) else v, "ins": keep})
