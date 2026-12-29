"""Read-only: list Reels on the Instagram account that share a caption with an earlier one (duplicate uploads),
and check that the robot's already-posted test finds each recent queued item. Deletes nothing."""
import json, os, sys, pathlib, collections
import datetime as dt
import requests
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import post  # noqa: E402

tok, ig = os.environ["META_PAGE_TOKEN"], os.environ["IG_USER_ID"]
items, url = [], f"{post.GRAPH}/{ig}/media"
params = {"fields": "id,caption,permalink,timestamp", "limit": 50, "access_token": tok}
for _ in range(4):
    r = requests.get(url, params=params, timeout=30).json()
    items += r.get("data", [])
    nxt = r.get("paging", {}).get("next")
    if not nxt: break
    url, params = nxt, None
groups = collections.defaultdict(list)
for m in items:
    groups[post._ig_norm(m.get("caption"))].append(m)
print(f"Checked {len(items)} recent posts")
for cap, ms in groups.items():
    if len(ms) > 1 and cap:
        ms.sort(key=lambda m: m["timestamp"])
        print("DUPLICATE:", cap[:60].encode("ascii", "replace").decode())
        for k, m in enumerate(ms):
            print(f"   {'kept (first)' if k == 0 else 'extra copy  '} {m['timestamp']} {m.get('permalink')}")
now = dt.datetime.now(dt.timezone.utc)
for pj in sorted(post.QUEUE.glob("*/post.json")):
    it = json.loads(pj.read_text())
    if "instagram" not in it.get("platforms", post.PLATFORMS): continue
    due = dt.datetime.fromisoformat(it["publish_at"])
    if not (now - dt.timedelta(days=3) <= due <= now): continue
    found = post.ig_already_posted(it)
    print("TEST", pj.parent.name, "found" if found else "NOT FOUND", (found or {}).get("url"))
