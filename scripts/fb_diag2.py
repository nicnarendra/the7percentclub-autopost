#!/usr/bin/env python3
"""Read-only Facebook diagnostics, round 2. Prints no token. Changes nothing."""
import json, os, glob, collections
import requests
G = "https://graph.facebook.com/v22.0"
TOK = os.environ["META_PAGE_TOKEN"]
def get(path, **p):
    p["access_token"] = TOK
    try: j = requests.get(f"{G}/{path}", params=p, timeout=40).json()
    except Exception as e: return {"exc": str(e)[:200]}
    if isinstance(j, dict):
        j.pop("paging", None)
        if "error" in j: return {"error": j["error"].get("message", "")[:200], "code": j["error"].get("code"), "sub": j["error"].get("error_subcode")}
    return j
def show(label, obj):
    s = json.dumps(obj, ensure_ascii=False).replace(TOK, "***"); print(f"## {label}: {s[:2500]}")
me = get("me", fields="id"); page = os.environ.get("FB_PAGE_ID") or me.get("id")
for f in ["picture{is_silhouette,url}", "cover{source}", "website", "description", "emails", "phone", "talking_about_count",
          "new_like_count", "were_here_count", "is_owned", "is_messenger_platform_bot", "global_brand_page_name", "rating_count",
          "has_whatsapp_number", "single_line_address", "page_token", "store_location_descriptor", "is_always_open",
          "contact_address", "general_info", "impressum", "is_community_page", "is_permanently_closed", "is_verified", "username"]:
    j = get(page, fields=f)
    if isinstance(j, dict) and "picture" in j and "data" in j["picture"]: j["picture"]["data"].pop("url", None)
    if isinstance(j, dict) and "cover" in j: j["cover"] = {"has_cover": bool(j["cover"].get("source"))}
    show(f"page.{f}", j)
# all reels, look for duplicates
reels = []
nxt = get(f"{page}/video_reels", fields="id,created_time,length,published,status,description", limit=100)
for r in nxt.get("data", []):
    st = r.get("status", {})
    reels.append({"id": r["id"], "created": r["created_time"], "len": r.get("length"), "bytes": st.get("uploading_phase", {}).get("bytes_transferred"),
                  "pub": st.get("publishing_phase", {}).get("publish_time"), "published": r.get("published"), "cap": (r.get("description") or "")[:60]})
by = collections.defaultdict(list)
for r in reels: by[(r["bytes"], r["len"])].append(r)
dups = [v for v in by.values() if len(v) > 1]
show("reel total", len(reels)); show("duplicate groups", [[(x["id"], x["pub"], x["published"], x["cap"]) for x in v] for v in dups])
# caption sample and eligibility fields on latest published reels
pub = [r for r in reels if r["published"]][:4]
for r in pub:
    v = get(r["id"], fields="id,description,is_crosspost_video,is_crossposting_eligible,is_instagram_eligible,is_episode,embeddable,content_category,custom_labels,source_instagram_media_id,post_views,views")
    if isinstance(v, dict) and "error" in v:
        v = {f: get(r["id"], fields=f) for f in ["is_crosspost_video", "is_crossposting_eligible", "is_instagram_eligible", "embeddable", "content_category", "post_views", "views"]}
    show(f"video {r['id']}", v)
    vv = get(r["id"], fields="post_id"); pid = vv.get("post_id")
    if pid:
        full = f"{page}_{pid}"
        for f in ["is_eligible_for_promotion", "promotion_status", "is_hidden", "is_popular", "timeline_visibility", "privacy",
                  "feed_targeting", "targeting", "is_spherical", "is_instagram_eligible", "is_inline_created", "message"]:
            show(f"post {pid}.{f}", get(full, fields=f))
        show(f"post {pid} insights", get(f"{full}/insights", metric="post_impressions_unique,post_media_view,post_reactions_by_type_total"))
