"""Take one queue item off the YouTube and Facebook publish schedule (keeps the uploads private / unpublished).
usage: CHANNEL=in ITEM=<queue folder name> python scripts/unschedule.py"""
import json, os, sys, datetime as dt, pathlib, requests
sys.path.insert(0, os.path.dirname(__file__))
os.environ.setdefault("WAIT_FOR_SLOT_MIN", "0")
import post as P
item_dir = P.QUEUE / os.environ["ITEM"]; pj = item_dir / "post.json"
item = json.loads(pj.read_text()); res = item.setdefault("results", {})
now = dt.datetime.now(P.IST).isoformat(); ok = True
yt = res.get("youtube", {})
if yt.get("id"):
    tok = P.yt_token(); H = {"Authorization": f"Bearer {tok}"}
    v = requests.get("https://www.googleapis.com/youtube/v3/videos", params={"part": "status", "id": yt["id"]}, headers=H, timeout=30).json()
    st = v["items"][0]["status"]; print("youtube before:", {k: st.get(k) for k in ("privacyStatus", "publishAt", "uploadStatus")})
    body = {"id": yt["id"], "status": {"privacyStatus": "private", "selfDeclaredMadeForKids": st.get("madeForKids", False),
            "embeddable": st.get("embeddable", True), "license": st.get("license", "youtube"), "publicStatsViewable": st.get("publicStatsViewable", True)}}
    r = requests.put("https://www.googleapis.com/youtube/v3/videos", params={"part": "status"}, headers=H, json=body, timeout=30)
    print("youtube update:", r.status_code, r.text[:300] if r.status_code >= 300 else "")
    st = requests.get("https://www.googleapis.com/youtube/v3/videos", params={"part": "status", "id": yt["id"]}, headers=H, timeout=30).json()["items"][0]["status"]
    print("youtube after:", {k: st.get(k) for k in ("privacyStatus", "publishAt")})
    def put(status):
        b = {"id": yt["id"], "status": {**body["status"], **status}}
        r = requests.put("https://www.googleapis.com/youtube/v3/videos", params={"part": "status"}, headers=H, json=b, timeout=30)
        s2 = requests.get("https://www.googleapis.com/youtube/v3/videos", params={"part": "status", "id": yt["id"]}, headers=H, timeout=30).json()["items"][0]["status"]
        print("youtube", status, "->", r.status_code, r.text[:200] if r.status_code >= 300 else "", {k: s2.get(k) for k in ("privacyStatus", "publishAt")}); return s2
    if st.get("publishAt"): st = put({"publishAt": None})
    if st.get("publishAt"): put({"privacyStatus": "unlisted"}); st = put({"privacyStatus": "private"})
    if st.get("privacyStatus") == "private" and not st.get("publishAt"):
        yt["unscheduled"] = now; yt.pop("scheduled_for", None); yt["privacy"] = "private"
    else: ok = False
fb = res.get("facebook", {})
if fb.get("id"):
    tok = os.environ["META_PAGE_TOKEN"].strip(); G = P.GRAPH; vid = fb["id"]
    def info(): return requests.get(f"{G}/{vid}", params={"fields": "published,scheduled_publish_time,status", "access_token": tok}, timeout=30).json()
    print("facebook before:", info())
    r = requests.post(f"{G}/{vid}", data={"published": "false", "access_token": tok}, timeout=30); print("facebook unpublish:", r.status_code, r.text[:300])
    after = info(); print("facebook after:", after)
    # A scheduled reel keeps its time after published=false; move it back to an unscheduled draft instead (nothing deleted).
    for extra in ({"unpublished_content_type": "DRAFT"}, {"published": "false", "scheduled_publish_time": "0"}):
        if r.status_code < 300 and not after.get("scheduled_publish_time"): break
        r2 = requests.post(f"{G}/{vid}", data={**extra, "access_token": tok}, timeout=30); print("facebook", extra, "->", r2.status_code, r2.text[:300])
        after = info(); print("facebook after:", after)
        if r2.status_code < 300 and not after.get("scheduled_publish_time") and not after.get("published"): r = r2
    if r.status_code < 300 and not after.get("scheduled_publish_time") and not after.get("published"):
        fb["unscheduled"] = now; fb.pop("scheduled_for", None)
    elif item.get("no_delete"):
        fb["unschedule_error"] = f"{now}: still scheduled after unpublish; kept (no_delete set)"; ok = False
    else:
        r = requests.delete(f"{G}/{vid}", params={"access_token": tok}, timeout=30); print("facebook delete scheduled upload:", r.status_code, r.text[:300])
        if r.status_code < 300: res.pop("facebook", None); item.setdefault("notes", []).append(f"{now}: scheduled Facebook upload {vid} removed (unscheduled); re-upload on approval")
        else: ok = False
pj.write_text(json.dumps(item, indent=2, ensure_ascii=False) + "\n")
print("DONE" if ok else "NOT FULLY UNSCHEDULED"); sys.exit(0 if ok else 1)
