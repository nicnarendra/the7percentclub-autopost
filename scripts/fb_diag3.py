#!/usr/bin/env python3
"""Read-only: scheduled reels and reels not tracked by the queue. Prints no token."""
import json, os, glob, requests
G = "https://graph.facebook.com/v22.0"; TOK = os.environ["META_PAGE_TOKEN"]
def get(path, **p):
    p["access_token"] = TOK
    j = requests.get(f"{G}/{path}", params=p, timeout=40).json()
    if isinstance(j, dict): j.pop("paging", None)
    return j
def show(l, o): print(f"## {l}: {json.dumps(o, ensure_ascii=False).replace(TOK, '***')[:3000]}")
page = os.environ.get("FB_PAGE_ID") or get("me", fields="id")["id"]
sp = get(f"{page}/scheduled_posts", fields="id,scheduled_publish_time,message,attachments{target{id},media_type,type}", limit=20)
show("scheduled_posts", [{"id": x["id"][-8:], "t": x.get("scheduled_publish_time"), "msg": (x.get("message") or "")[:40],
      "att": x.get("attachments")} for x in sp.get("data", [])] if "data" in sp else sp)
tracked = set()
for pj in glob.glob("queue/*/post.json"):
    fb = (json.load(open(pj)).get("results") or {}).get("facebook") or {}
    if fb.get("id"): tracked.add(fb["id"])
ids = []
for ep in ("video_reels", "videos"):
    j = get(f"{page}/{ep}", fields="id,created_time,published,description", limit=100)
    for r in j.get("data", []):
        if r["id"] not in tracked: ids.append((ep, r["id"], r["created_time"], r.get("published"), (r.get("description") or "")[:50]))
show("untracked", sorted(set(ids)))
