"""Update the text of an uploaded (scheduled or live) Facebook video to the item's caption.
usage: CHANNEL=in ITEM=<queue folder name> python scripts/fb_caption.py"""
import json, os, sys, requests
sys.path.insert(0, os.path.dirname(__file__))
import post as P
pj = P.QUEUE / os.environ["ITEM"] / "post.json"; item = json.loads(pj.read_text())
vid = item["results"]["facebook"]["id"]; tok = os.environ["META_PAGE_TOKEN"].strip()
r = requests.post(f"{P.GRAPH}/{vid}", data={"description": item["caption"], "access_token": tok}, timeout=30)
print("facebook caption update:", r.status_code, r.text[:300])
after = requests.get(f"{P.GRAPH}/{vid}", params={"fields": "description,scheduled_publish_time", "access_token": tok}, timeout=30).json()
print("facebook after:", json.dumps(after, ensure_ascii=False)[-400:])
sys.exit(0 if r.status_code < 300 else 1)
