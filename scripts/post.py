#!/usr/bin/env python3
"""Auto-poster for The 7% Club (CHANNEL=in), The Boring Rich Club (CHANNEL=us) and The Fileroom (CHANNEL=fr) and Kahani Wala (CHANNEL=kw).

Posts every queue item whose publish_at has passed to YouTube (Shorts),
Facebook (Reel) and Instagram (Reel). Each platform's result is written back
into the item's post.json, so a re-run never posts the same video twice and
only retries the platforms that failed.

Usage:
  python scripts/post.py            # post everything that is due
  python scripts/post.py --check    # only test that every key works
  python scripts/post.py --dry-run  # show what would be posted
"""
import re
import datetime as dt, json, os, sys, time, pathlib
import requests

ROOT = pathlib.Path(__file__).resolve().parent.parent

# One profile per YouTube channel. Pick with the CHANNEL env var (default: in).
CHANNELS = {
    "in": {"name": "The 7% Club", "queue": "queue", "config": "config/channel.json",
           "playlists": "config/playlists.json", "token_env": "YT_REFRESH_TOKEN",
           "handle": "@the.7percentclub"},
    "us": {"name": "The Boring Rich Club", "queue": "channels/us/queue", "config": "channels/us/channel.json",
           "playlists": "channels/us/playlists.json", "token_env": "YT_REFRESH_TOKEN_US",
           "handle": "@boringrichclub", "channel_id": "UCsWQ7_HX6iB1s2cHB2RD-sA"},
    "fr": {"name": "The Fileroom", "queue": "channels/fr/queue", "config": "channels/fr/channel.json",
           "playlists": "channels/fr/playlists.json", "token_env": "YT_REFRESH_TOKEN_FR",
           "handle": "@fileroomdocs", "channel_id": "UCw0qaVuxQqs5WBroO-HN1Aw"},
    "kw": {"name": "Kahani Wala", "queue": "channels/kw/queue", "config": "channels/kw/channel.json",
           "playlists": "channels/kw/playlists.json", "token_env": "YT_REFRESH_TOKEN_KW",
           "handle": "@kahaniwala-nps", "channel_id": "UCvq7anRqO7gcZML4ZJzx88A"},
}
CH_KEY = os.environ.get("CHANNEL", "in").strip().lower() or "in"
CH = CHANNELS[CH_KEY]
QUEUE = ROOT / CH["queue"]
_CFG = json.loads((ROOT / CH["config"]).read_text())
CFG_APPROVAL = _CFG.get("require_approval", False)
# Kids channels (Kahani Wala) upload every video marked "made for kids", as YouTube's COPPA rules require.
MADE_FOR_KIDS = bool(_CFG.get("made_for_kids", False))
# Schedule-ahead channels upload as soon as a video is approved and let YouTube itself publish it
# at publish_at (status.publishAt), so GitHub delays can never make a post late. The video is also
# fully processed in HD by the time it goes live.
SCHEDULE_AHEAD = _CFG.get("schedule_ahead", False)
SCHEDULE_MIN_LEAD = dt.timedelta(minutes=20)
# Optional horizon ("schedule_ahead_hours" in channel.json): only upload videos due within this many hours,
# so one run never spends the whole shared YouTube upload quota on videos weeks away.
_AHEAD_H = _CFG.get("schedule_ahead_hours")
SCHEDULE_MAX_LEAD = dt.timedelta(hours=_AHEAD_H) if _AHEAD_H else None


# Platforms whose own servers publish at the exact minute. Instagram's API has no scheduling, so
# Instagram is always posted by the robot at the slot (started by the owner's Claude starter checks).
AHEAD_PLATFORMS = ("youtube", "facebook")


def ahead_todo(todo, results):
    """Platforms of one item that can be scheduled now. A platform whose scheduling failed once
    (schedule_error) is left for the slot, so a refused schedule never uploads again and again."""
    return [p for p in todo if p in AHEAD_PLATFORMS and not results.get(p, {}).get("schedule_error")]


def in_ahead_window(lead):
    return lead >= SCHEDULE_MIN_LEAD and (SCHEDULE_MAX_LEAD is None or lead <= SCHEDULE_MAX_LEAD)
GRAPH = "https://graph.facebook.com/" + os.environ.get("META_API_VERSION", "v22.0")
RUPLOAD = "https://rupload.facebook.com"
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))


def env(name):
    v = os.environ.get(name, "").strip()
    if not v:
        raise SystemExit(f"Missing secret {name}. Add it in GitHub: Settings > Secrets and variables > Actions.")
    return v


def log(*a):
    print(*a, flush=True)


# ---------------- YouTube ----------------
def yt_token():
    r = requests.post("https://oauth2.googleapis.com/token", data={
        "client_id": env("YT_CLIENT_ID"), "client_secret": env("YT_CLIENT_SECRET"),
        "refresh_token": env(CH["token_env"]), "grant_type": "refresh_token"}, timeout=30)
    if r.status_code != 200:
        raise RuntimeError(f"YouTube token refresh failed: {r.status_code} {r.text}")
    return r.json()["access_token"]


EXPECTED_HANDLE = (os.environ.get("YT_EXPECTED_HANDLE") or CH["handle"]).lower()


def yt_channel(tok):
    """Return the handle of the channel this key uploads to (needs youtube.readonly)."""
    r = requests.get("https://www.googleapis.com/youtube/v3/channels",
                     params={"part": "snippet", "mine": "true"},
                     headers={"Authorization": f"Bearer {tok}"}, timeout=30)
    if r.status_code != 200:
        raise RuntimeError("Cannot confirm which YouTube channel this key belongs to "
                           f"(the key needs the youtube.readonly scope too): {r.status_code} {r.text[:300]}")
    items = r.json().get("items", [])
    if len(items) != 1:
        raise RuntimeError(f"Key belongs to {len(items)} channels; expected exactly one")
    sn = items[0]["snippet"]
    if CH.get("channel_id") and items[0]["id"] != CH["channel_id"]:
        return f"id:{items[0]['id']}", sn.get("title")
    return (sn.get("customUrl") or "").lower(), sn.get("title")


def guard_channel(tok):
    handle, title = yt_channel(tok)
    if handle != EXPECTED_HANDLE:
        raise RuntimeError(f"WRONG CHANNEL: key uploads to '{title}' ({handle}), expected {EXPECTED_HANDLE}. Nothing uploaded.")
    return title


def post_youtube(item, video):
    tok = yt_token()
    guard_channel(tok)
    yt = item["youtube"]
    meta = {
        # YouTube refuses < and > in titles and descriptions (400 invalidDescription), so swap them for look-alikes.
        "snippet": {"title": yt["title"].replace("<", "‹").replace(">", "›")[:100],
                    "description": yt["description"].replace("<", "‹").replace(">", "›"),
                    "tags": yt.get("tags", []), "categoryId": yt.get("categoryId", "27")},
        "status": {"privacyStatus": yt.get("privacy", "public"), "selfDeclaredMadeForKids": MADE_FOR_KIDS,
                   "containsSyntheticMedia": bool(yt.get("synthetic", False))},
    }
    sched = item.get("_schedule_at")
    if sched:
        meta["status"]["privacyStatus"] = "private"
        meta["status"]["publishAt"] = sched
    video = fetch_video(item, video)
    size = video.stat().st_size
    r = requests.post(
        "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
        headers={"Authorization": f"Bearer {tok}", "Content-Type": "application/json; charset=UTF-8",
                 "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(size)},
        data=json.dumps(meta), timeout=60)
    if r.status_code != 200:
        raise RuntimeError(f"YouTube upload start failed: {r.status_code} {r.text}")
    with open(video, "rb") as f:
        r2 = requests.put(r.headers["Location"], data=f,
                          headers={"Authorization": f"Bearer {tok}", "Content-Type": "video/mp4",
                                   "Content-Length": str(size)}, timeout=600)
    if r2.status_code not in (200, 201):
        raise RuntimeError(f"YouTube upload failed: {r2.status_code} {r2.text}")
    body = r2.json()
    vid = body["id"]
    privacy = body.get("status", {}).get("privacyStatus")
    short = item.get("format", "short") == "short"
    out = {"id": vid, "url": f"https://youtube.com/{'shorts/' + vid if short else 'watch?v=' + vid}", "privacy": privacy}
    if sched:
        out["scheduled_for"] = item["publish_at"]
    thumb = video.parent / "thumbnail.png"
    if thumb.exists():
        out["thumbnail"] = set_thumbnail(tok, vid, thumb)
    return out


def fetch_video(item, video):
    """Long videos are over GitHub's 100 MB file limit, so production pushes them in parts to a side
    branch (post.json: "video_branch" and "video_parts"). Download and join the parts before uploading.
    The joined file is git-ignored; the side branch is deleted once the video is posted."""
    if video.exists() or not item.get("video_branch"):
        return video
    out = video.with_name("video.download.mp4")
    if out.exists():
        return out
    repo = os.environ.get("GITHUB_REPOSITORY", "nicnarendra/the7percentclub-autopost")
    tmp = out.with_suffix(".part")
    with open(tmp, "wb") as f:
        for part in item["video_parts"]:
            url = f"https://raw.githubusercontent.com/{repo}/{item['video_branch']}/{part}"
            log(f"   downloading {url}")
            with requests.get(url, stream=True, timeout=600) as r:
                r.raise_for_status()
                for chunk in r.iter_content(1 << 20):
                    f.write(chunk)
    if item.get("video_bytes") and tmp.stat().st_size != item["video_bytes"]:
        raise RuntimeError(f"joined video is {tmp.stat().st_size} bytes, expected {item['video_bytes']}")
    tmp.rename(out)
    return out


def set_thumbnail(tok, vid, path):
    """Custom thumbnail. Needs a phone-verified channel; a failure here never fails the upload."""
    r = requests.post(f"https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId={vid}",
                      headers={"Authorization": f"Bearer {tok}", "Content-Type": "image/png"},
                      data=path.read_bytes(), timeout=120)
    if r.status_code >= 300:
        log(f"   thumbnail not set: {r.status_code} {r.text[:200]}")
        return "failed"
    return "set"


# ---------------- Facebook Reel ----------------
def fb_existing(tok, page, caption):
    """Find a reel with this exact caption that is already scheduled, or was posted in the last 3 days.
    A run whose results never got saved (failed push, cancelled run) used to upload the same reel twice
    (7% Club 13 and 14 Dec, Arrow Path 6 Dec); Facebook treats repeat uploads as low-quality, so reuse it instead."""
    key = (caption or "").strip()[:200]
    if not key:
        return None
    try:
        sp = requests.get(f"{GRAPH}/{page}/scheduled_posts", timeout=30, params={
            "fields": "message,attachments{target{id}}", "limit": 50, "access_token": tok}).json()
        for x in sp.get("data", []):
            if (x.get("message") or "").strip()[:200] == key:
                for a in (x.get("attachments") or {}).get("data", []):
                    vid = (a.get("target") or {}).get("id")
                    if vid:
                        return {"id": vid, "url": f"https://www.facebook.com/reel/{vid}", "reused": "scheduled"}
        since = dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=3)
        rr = requests.get(f"{GRAPH}/{page}/video_reels", timeout=30, params={
            "fields": "id,description,created_time", "limit": 25, "access_token": tok}).json()
        for x in rr.get("data", []):
            made = dt.datetime.strptime(x["created_time"], "%Y-%m-%dT%H:%M:%S%z")
            if made >= since and (x.get("description") or "").strip()[:200] == key:
                return {"id": x["id"], "url": f"https://www.facebook.com/reel/{x['id']}", "reused": "posted"}
    except Exception as e:  # the check must never stop a post
        log(f"   facebook: duplicate check skipped ({str(e)[:120]})")
    return None


def post_facebook(item, video):
    tok, page = env("META_PAGE_TOKEN"), env("FB_PAGE_ID")
    found = fb_existing(tok, page, item["caption"])
    if found:
        log(f"   facebook: this reel is already on the Page ({found['reused']}), not uploading it again")
        if item.get("_schedule_at"): found["scheduled_for"] = item["publish_at"]
        return found
    r = requests.post(f"{GRAPH}/{page}/video_reels", data={"upload_phase": "start", "access_token": tok}, timeout=60)
    if r.status_code != 200:
        raise RuntimeError(f"Facebook start failed: {r.status_code} {r.text}")
    vid = r.json()["video_id"]
    size = video.stat().st_size
    with open(video, "rb") as f:
        r2 = requests.post(f"{RUPLOAD}/video-upload/{GRAPH.rsplit('/',1)[1]}/{vid}", data=f,
                           headers={"Authorization": f"OAuth {tok}", "offset": "0", "file_size": str(size)}, timeout=600)
    if r2.status_code != 200:
        raise RuntimeError(f"Facebook upload failed: {r2.status_code} {r2.text}")
    fin = {"upload_phase": "finish", "video_id": vid, "video_state": "PUBLISHED",
           "description": item["caption"], "access_token": tok}
    sched = item.get("_schedule_at")
    if sched:  # Facebook publishes it itself at the exact minute (native scheduling)
        fin["video_state"] = "SCHEDULED"
        fin["scheduled_publish_time"] = str(int(dt.datetime.fromisoformat(item["publish_at"]).timestamp()))
    r3 = requests.post(f"{GRAPH}/{page}/video_reels", data=fin, timeout=60)
    if r3.status_code != 200 or not r3.json().get("success", True):
        raise RuntimeError(f"Facebook {'schedule' if sched else 'publish'} failed: {r3.status_code} {r3.text}")
    out = {"id": vid, "url": f"https://www.facebook.com/reel/{vid}"}
    if sched:
        out["scheduled_for"] = item["publish_at"]
    return out


# ---------------- Instagram Reel ----------------
def _post_instagram_once(item, video, by_url=False):
    tok, ig = env("META_PAGE_TOKEN"), env("IG_USER_ID")
    data = {"media_type": "REELS", "caption": item["caption"], "share_to_feed": "true", "access_token": tok}
    if by_url:  # Instagram fetches the file itself from this public repo
        repo = os.environ.get("GITHUB_REPOSITORY", "nicnarendra/the7percentclub-autopost")
        data["video_url"] = f"https://raw.githubusercontent.com/{repo}/main/{video.relative_to(ROOT).as_posix()}"
    else:
        data["upload_type"] = "resumable"
    r = requests.post(f"{GRAPH}/{ig}/media", data=data, timeout=60)
    if r.status_code != 200:
        raise RuntimeError(f"Instagram container failed: {r.status_code} {r.text}")
    cid = r.json()["id"]
    if not by_url:
        size = video.stat().st_size
        with open(video, "rb") as f:
            r2 = requests.post(f"{RUPLOAD}/ig-api-upload/{GRAPH.rsplit('/',1)[1]}/{cid}", data=f,
                               headers={"Authorization": f"OAuth {tok}", "offset": "0", "file_size": str(size)}, timeout=600)
        if r2.status_code != 200:
            raise RuntimeError(f"Instagram upload failed: {r2.status_code} {r2.text}")
    for _ in range(60):  # wait up to ~10 min for Instagram to process the video
        s = requests.get(f"{GRAPH}/{cid}", params={"fields": "status_code,status", "access_token": tok}, timeout=30).json()
        code = s.get("status_code")
        if code == "FINISHED":
            break
        if code == "ERROR":
            raise RuntimeError(f"Instagram processing error: {s}")
        time.sleep(10)
    else:
        raise RuntimeError("Instagram processing timed out")
    r3 = requests.post(f"{GRAPH}/{ig}/media_publish", data={"creation_id": cid, "access_token": tok}, timeout=60)
    if r3.status_code != 200:
        raise RuntimeError(f"Instagram publish failed: {r3.status_code} {r3.text}")
    mid = r3.json()["id"]
    link = requests.get(f"{GRAPH}/{mid}", params={"fields": "permalink", "access_token": tok}, timeout=30).json().get("permalink")
    return {"id": mid, "url": link}




def _ig_norm(text):
    return re.sub(r"\s+", " ", str(text or "")).strip()[:200]


def ig_already_posted(item):
    """Return the Reel already on the account with this item's caption, posted in the last 3 days, or None.
    Two posting runs can overlap or start from an older copy of the repo; on 21-27 Dec both runs uploaded
    the same Short. Instagram itself is the record, so ask it before uploading."""
    tok, ig = env("META_PAGE_TOKEN"), env("IG_USER_ID")
    want = _ig_norm(item.get("caption"))
    if not want:
        return None
    r = requests.get(f"{GRAPH}/{ig}/media", params={"fields": "id,caption,permalink,timestamp,media_product_type",
                                                     "limit": 25, "access_token": tok}, timeout=30)
    if r.status_code != 200:
        raise RuntimeError(f"Instagram recent-posts check failed: {r.status_code} {r.text[:300]}")
    since = dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=3)
    for m in r.json().get("data", []):
        try:
            ts = dt.datetime.strptime(m.get("timestamp", ""), "%Y-%m-%dT%H:%M:%S%z")
        except ValueError:
            continue
        if ts >= since and _ig_norm(m.get("caption")) == want:
            return {"id": m["id"], "url": m.get("permalink"), "found_existing": True}
    return None


def post_instagram(item, video):
    # Never upload a Short that is already on the account (overlapping runs posted twice on 21-27 Dec).
    # If the check itself fails, don't upload blind: fail so the next run (or the alert) handles it.
    done = ig_already_posted(item)
    if done:
        log(f"   instagram: already on the account ({done.get('url')}), not uploading again")
        return done
    # Instagram sometimes rejects an upload with a one-off processing error; try once more.
    try:
        return _post_instagram_once(item, video, by_url=True)
    except RuntimeError as e:
        log(f"   instagram: link upload failed ({str(e)[:160]}), retrying with direct upload in 20s")
        time.sleep(20)
        # The failed try may still have published (Instagram can report an error after publishing).
        done = ig_already_posted(item)
        if done:
            log(f"   instagram: the first try did publish ({done.get('url')}), not uploading again")
            return done
        return _post_instagram_once(item, video)


def post_ig_carousel(item, video):
    """Instagram carousel from <item>/carousel/*.jpg. Images are fetched by Instagram from this public repo."""
    tok, ig = env("META_PAGE_TOKEN"), env("IG_USER_ID")
    d = video.parent
    imgs = sorted((d / "carousel").glob("*.jpg"), key=lambda x: int(re.sub(r"\D", "", x.stem) or 0))[:10]
    if len(imgs) < 2:
        raise RuntimeError("carousel needs 2-10 JPGs in carousel/")
    repo = os.environ.get("GITHUB_REPOSITORY", "nicnarendra/the7percentclub-autopost")
    ref = os.environ.get("CAROUSEL_REF", "main")
    kids = []
    for img in imgs:
        url = f"https://raw.githubusercontent.com/{repo}/{ref}/{img.relative_to(ROOT).as_posix()}"
        r = requests.post(f"{GRAPH}/{ig}/media", data={"image_url": url, "is_carousel_item": "true", "access_token": tok}, timeout=60)
        if r.status_code != 200:
            raise RuntimeError(f"carousel slide {img.name} failed: {r.status_code} {r.text[:300]}")
        kids.append(r.json()["id"])
    r = requests.post(f"{GRAPH}/{ig}/media", data={"media_type": "CAROUSEL", "children": ",".join(kids),
                                                   "caption": item["caption"], "access_token": tok}, timeout=60)
    if r.status_code != 200:
        raise RuntimeError(f"carousel container failed: {r.status_code} {r.text[:300]}")
    cid = r.json()["id"]
    for _ in range(30):
        st = requests.get(f"{GRAPH}/{cid}", params={"fields": "status_code", "access_token": tok}, timeout=30).json().get("status_code")
        if st in ("FINISHED", None): break
        if st == "ERROR": raise RuntimeError("carousel processing error")
        time.sleep(5)
    r3 = requests.post(f"{GRAPH}/{ig}/media_publish", data={"creation_id": cid, "access_token": tok}, timeout=60)
    if r3.status_code != 200:
        raise RuntimeError(f"carousel publish failed: {r3.status_code} {r3.text[:300]}")
    mid = r3.json()["id"]
    link = requests.get(f"{GRAPH}/{mid}", params={"fields": "permalink", "access_token": tok}, timeout=30).json().get("permalink")
    return {"id": mid, "url": link}


PLATFORMS = {"youtube": post_youtube, "facebook": post_facebook, "instagram": post_instagram, "instagram_carousel": post_ig_carousel}


def reschedule(now, dry):
    """If publish_at in post.json was changed after a schedule-ahead upload, move YouTube's publish time to match."""
    acted = 0; tok = None
    for d in sorted(p for p in QUEUE.iterdir() if p.is_dir()):
        pj = d / "post.json"
        if not pj.exists(): continue
        item = json.loads(pj.read_text()); yt = item.get("results", {}).get("youtube", {})
        if not yt.get("id") or not yt.get("scheduled_for") or yt.get("live_confirmed") or yt.get("unscheduled"): continue
        new = dt.datetime.fromisoformat(item["publish_at"]); old = dt.datetime.fromisoformat(yt["scheduled_for"])
        if new == old or new <= now + dt.timedelta(minutes=5): continue
        acted += 1
        if dry: log(f"== {d.name}: would move publish time {old.isoformat()} -> {new.isoformat()}"); continue
        try:
            tok = tok or yt_token()
            body = {"id": yt["id"], "status": {"privacyStatus": "private", "selfDeclaredMadeForKids": MADE_FOR_KIDS,
                    "publishAt": new.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}}
            r = requests.put("https://www.googleapis.com/youtube/v3/videos", params={"part": "status"},
                             headers={"Authorization": f"Bearer {tok}"}, json=body, timeout=30)
            if r.status_code >= 300: raise RuntimeError(f"{r.status_code} {r.text[:300]}")
            yt["scheduled_for"] = item["publish_at"]; yt.pop("reschedule_error", None)
            log(f"== {d.name}: publish time moved to {new.isoformat()}")
        except Exception as e:
            yt["reschedule_error"] = str(e)[:300]; log(f"== {d.name}: RESCHEDULE FAILED {e}")
        pj.write_text(json.dumps(item, indent=2, ensure_ascii=False) + "\n")
    return acted


def unschedule(dry):
    """Items marked "unschedule": true (a replaced upload) are taken off YouTube's schedule and kept private,
    so they never go live. The owner deletes them in Studio."""
    acted = 0; tok = None
    for d in sorted(p for p in QUEUE.iterdir() if p.is_dir()):
        pj = d / "post.json"
        if not pj.exists(): continue
        item = json.loads(pj.read_text()); yt = item.get("results", {}).get("youtube", {})
        if not item.get("unschedule") or not yt.get("id") or yt.get("unscheduled"): continue
        # Keep the old upload scheduled until its replacement is on YouTube, so the slot is never left empty.
        rep = item.get("replaced_by")
        if rep and (QUEUE / rep / "post.json").exists():
            r_yt = json.loads((QUEUE / rep / "post.json").read_text()).get("results", {}).get("youtube", {})
            if not r_yt.get("id"):
                log(f"== {d.name}: kept on schedule until {rep} is uploaded"); continue
        acted += 1
        if dry: log(f"== {d.name}: would unschedule {yt['id']}"); continue
        try:
            tok = tok or yt_token()
            body = {"id": yt["id"], "status": {"privacyStatus": "private", "selfDeclaredMadeForKids": MADE_FOR_KIDS}}
            r = requests.put("https://www.googleapis.com/youtube/v3/videos", params={"part": "status"},
                             headers={"Authorization": f"Bearer {tok}"}, json=body, timeout=30)
            if r.status_code >= 300: raise RuntimeError(f"{r.status_code} {r.text[:300]}")
            yt["unscheduled"] = dt.datetime.now(IST).isoformat(); yt["privacy"] = "private"
            log(f"== {d.name}: taken off the schedule, kept private ({yt['id']})")
        except Exception as e:
            yt["unschedule_error"] = str(e)[:300]; log(f"== {d.name}: UNSCHEDULE FAILED {e}")
        pj.write_text(json.dumps(item, indent=2, ensure_ascii=False) + "\n")
    # Facebook: a replaced reel that is still only scheduled (not yet public) is removed, so it never goes out twice.
    tok = os.environ.get("META_PAGE_TOKEN", "").strip()
    for d in sorted(p for p in QUEUE.iterdir() if p.is_dir()) if tok else []:
        pj = d / "post.json"
        if not pj.exists(): continue
        item = json.loads(pj.read_text()); fb = item.get("results", {}).get("facebook", {})
        if not item.get("unschedule") or not fb.get("id") or not fb.get("scheduled_for") or fb.get("live_confirmed") or fb.get("unscheduled"): continue
        if dt.datetime.fromisoformat(fb["scheduled_for"]) <= dt.datetime.now(IST): continue
        acted += 1
        if dry: log(f"== {d.name}: would remove scheduled Facebook reel {fb['id']}"); continue
        r = requests.delete(f"{GRAPH}/{fb['id']}", params={"access_token": tok}, timeout=30)
        if r.status_code < 300: fb["unscheduled"] = dt.datetime.now(IST).isoformat(); log(f"== {d.name}: scheduled Facebook reel removed")
        else: fb["unschedule_error"] = f"{r.status_code} {r.text[:300]}"; log(f"== {d.name}: FACEBOOK UNSCHEDULE FAILED {r.text[:200]}")
        pj.write_text(json.dumps(item, indent=2, ensure_ascii=False) + "\n")
    return acted


def verify_live(now, dry):
    """Safety net for schedule-ahead uploads: a few minutes after publish_at, confirm YouTube made
    the video public. If it did not, make it public now. Returns how many videos needed action."""
    acted = 0
    tok = None
    for d in sorted(p for p in QUEUE.iterdir() if p.is_dir()):
        pj = d / "post.json"
        if not pj.exists(): continue
        item = json.loads(pj.read_text())
        yt = item.get("results", {}).get("youtube", {})
        if not yt.get("id") or not yt.get("scheduled_for") or yt.get("live_confirmed") or yt.get("unscheduled"): continue
        due = dt.datetime.fromisoformat(yt["scheduled_for"])
        if now < due + dt.timedelta(minutes=2): continue
        acted += 1
        if dry:
            log(f"== {d.name}: would confirm it went live"); continue
        try:
            tok = tok or yt_token()
            r = requests.get("https://www.googleapis.com/youtube/v3/videos", params={"part": "status", "id": yt["id"]},
                             headers={"Authorization": f"Bearer {tok}"}, timeout=30)
            items = r.json().get("items", []) if r.status_code == 200 else []
            if not items:
                raise RuntimeError(f"video not found: {r.status_code} {r.text[:200]}")
            st = items[0]["status"]
            if st.get("privacyStatus") == "public":
                yt["live_confirmed"] = dt.datetime.now(IST).isoformat(); yt["privacy"] = "public"
                log(f"== {d.name}: live on time (YouTube scheduled publish worked)")
            else:
                body = {"id": yt["id"], "status": {"privacyStatus": "public", "selfDeclaredMadeForKids": MADE_FOR_KIDS,
                                                   "embeddable": st.get("embeddable", True),
                                                   "publicStatsViewable": st.get("publicStatsViewable", True)}}
                r2 = requests.put("https://www.googleapis.com/youtube/v3/videos", params={"part": "status"},
                                  headers={"Authorization": f"Bearer {tok}"}, json=body, timeout=30)
                if r2.status_code >= 300:
                    raise RuntimeError(f"could not make it public: {r2.status_code} {r2.text[:300]}")
                yt["live_confirmed"] = dt.datetime.now(IST).isoformat(); yt["privacy"] = "public"
                yt["forced_public"] = True
                log(f"== {d.name}: was still {st.get('privacyStatus')} after its time, made public now")
            yt.pop("live_error", None)
        except Exception as e:
            yt["live_error"] = str(e)[:300]
            log(f"== {d.name}: LIVE CHECK FAILED {e}")
        pj.write_text(json.dumps(item, indent=2, ensure_ascii=False) + "\n")
    return acted


def verify_facebook(now, dry):
    """A few minutes after its time, confirm a Facebook reel that was scheduled ahead is published.
    If Facebook did not publish it, publish it now. Returns how many reels needed action."""
    acted = 0; tok = os.environ.get("META_PAGE_TOKEN", "").strip()
    if not tok: return 0
    for d in sorted(p for p in QUEUE.iterdir() if p.is_dir()):
        pj = d / "post.json"
        if not pj.exists(): continue
        item = json.loads(pj.read_text()); fb = item.get("results", {}).get("facebook", {})
        if not fb.get("id") or not fb.get("scheduled_for") or fb.get("live_confirmed") or fb.get("unscheduled"): continue
        due = dt.datetime.fromisoformat(fb["scheduled_for"])
        if now < due + dt.timedelta(minutes=2): continue
        acted += 1
        if dry: log(f"== {d.name}: would confirm the Facebook reel went live"); continue
        try:
            r = requests.get(f"{GRAPH}/{fb['id']}", params={"fields": "published,status", "access_token": tok}, timeout=30)
            j = r.json() if r.status_code == 200 else {}
            if not j: raise RuntimeError(f"{r.status_code} {r.text[:200]}")
            if not j.get("published"):
                r2 = requests.post(f"{GRAPH}/{fb['id']}", data={"published": "true", "access_token": tok}, timeout=30)
                if r2.status_code >= 300: raise RuntimeError(f"not published and could not publish: {r2.status_code} {r2.text[:200]}")
                fb["forced_public"] = True; log(f"== {d.name}: Facebook had not published it, published now")
            else:
                log(f"== {d.name}: live on Facebook on time (scheduled publish worked)")
            fb["live_confirmed"] = dt.datetime.now(IST).isoformat(); fb.pop("live_error", None)
        except Exception as e:
            fb["live_error"] = str(e)[:300]; log(f"== {d.name}: FACEBOOK LIVE CHECK FAILED {e}")
        pj.write_text(json.dumps(item, indent=2, ensure_ascii=False) + "\n")
    return acted


def check():
    ok = True
    try:
        title = guard_channel(yt_token()); log(f"YouTube: key works, uploads to '{title}' ({EXPECTED_HANDLE})")
    except Exception as e:
        ok = False; log("YouTube: FAILED -", e)
    if CH_KEY != "in":
        return ok
    tok = os.environ.get("META_PAGE_TOKEN", "")
    for name, path, fields in (("Facebook Page", os.environ.get("FB_PAGE_ID", ""), "name"),
                               ("Instagram", os.environ.get("IG_USER_ID", ""), "username")):
        r = requests.get(f"{GRAPH}/{path}", params={"fields": fields, "access_token": tok}, timeout=30)
        if r.status_code == 200:
            log(f"{name}: key works ({r.json().get(fields)})")
        else:
            ok = False; log(f"{name}: FAILED - {r.status_code} {r.text}")
    return ok


def main():
    if "--check" in sys.argv:
        sys.exit(0 if check() else 1)
    dry = "--dry-run" in sys.argv
    now = dt.datetime.now(IST)
    failures = 0
    attempted = 0
    log(f"Channel: {CH['name']} ({CH_KEY})")
    if not QUEUE.exists():
        log("Queue folder empty"); return
    # Early-start mode: GitHub often starts scheduled runs late, so runs start early and wait here
    # until the next approved post is due, then post on the minute.
    wait_min = int(os.environ.get("WAIT_FOR_SLOT_MIN", "0") or 0)
    if wait_min and not dry:
        soon = []
        for d in QUEUE.iterdir():
            pj = d / "post.json"
            if not pj.exists(): continue
            it = json.loads(pj.read_text()); due = dt.datetime.fromisoformat(it["publish_at"])
            res = it.get("results", {})
            if it.get("hold") or (CFG_APPROVAL and not it.get("approved")): continue
            if not [p for p in it.get("platforms", PLATFORMS) if not res.get(p, {}).get("id")]: continue
            rem = [p for p in it.get("platforms", PLATFORMS) if not res.get(p, {}).get("id")]
            if SCHEDULE_AHEAD and in_ahead_window(due - now) and len(ahead_todo(rem, res)) == len(rem): continue
            if now < due <= now + dt.timedelta(minutes=wait_min): soon.append(due)
        if soon:
            target = min(soon)
            # Wake just after the slot. 'now' above is taken before the queue scan, so it can be seconds old;
            # on 12 Dec the run woke 5 s before 19:00, found "nothing due" and Instagram went out 52 min late.
            # Re-read the clock and keep sleeping until the slot has really passed.
            first = True
            while True:
                secs = (target - dt.datetime.now(IST)).total_seconds() + 5
                if secs <= 0: break
                if first: log(f"Early start: waiting {secs/60:.1f} min to post at {target.isoformat()}"); first = False
                time.sleep(secs)
            now = dt.datetime.now(IST)
    for d in sorted(p for p in QUEUE.iterdir() if p.is_dir()):
        pj = d / "post.json"
        if not pj.exists():
            continue
        item = json.loads(pj.read_text())
        due = dt.datetime.fromisoformat(item["publish_at"])
        results = item.setdefault("results", {})
        todo = [p for p in item.get("platforms", PLATFORMS) if not results.get(p, {}).get("id")]
        item.pop("_schedule_at", None)
        if not todo:
            continue
        if due > now:
            # Schedule-ahead: upload now (once approved) and let YouTube and Facebook publish at the exact minute.
            if not (SCHEDULE_AHEAD and in_ahead_window(due - now)):
                continue
            todo = ahead_todo(todo, results)
            if not todo:
                continue
            item["_schedule_at"] = due.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        # Owner's rule (13 Dec 2026): the Abhay voice is only for The 7% Club and Hindi voiceovers.
        if "abhay" in str(item.get("voice", "")).lower() and CH_KEY != "in" and item.get("language") != "hi":
            failures += 1
            log(f"== {d.name}: BLOCKED, Abhay voice is only for The 7% Club / Hindi videos; re-voice before posting")
            continue
        if item.get("hold") or (CFG_APPROVAL and not item.get("approved")):
            log(f"== {d.name}: waiting for owner approval, skipped")
            continue
        attempted += 1
        late = (now - due).total_seconds() / 60
        if item.get("_schedule_at"):
            log(f"== {d.name}: scheduling now on {', '.join(todo)}; they publish it themselves at {due.isoformat()}")
        else:
            log(f"== {d.name}: due {due.isoformat()}, posting to {', '.join(todo)}" + (f" (LATE by {late:.0f} min)" if late > 20 else ""))
        if dry:
            continue
        for p in todo:
            try:
                results[p] = {**PLATFORMS[p](item, d / "video.mp4"), "posted_at": dt.datetime.now(IST).isoformat()}
                log(f"   {p}: OK {results[p].get('url')}")
            except Exception as e:
                if item.get("_schedule_at") and p == "facebook":
                    # Scheduling refused: no alert yet, the robot posts it normally at the slot instead.
                    results[p] = {"schedule_error": str(e)[:500], "failed_at": dt.datetime.now(IST).isoformat()}
                    log(f"   {p}: could not schedule, will post at the slot instead: {e}")
                    continue
                failures += 1
                results[p] = {"error": str(e)[:500], "failed_at": dt.datetime.now(IST).isoformat()}
                log(f"   {p}: FAILED {e}")
            pj.write_text(json.dumps({k: v for k, v in item.items() if k != "_schedule_at"}, indent=2, ensure_ascii=False) + "\n")
    if SCHEDULE_AHEAD:
        attempted += unschedule(dry)
        attempted += reschedule(dt.datetime.now(IST), dry)
        attempted += verify_live(dt.datetime.now(IST), dry)
        attempted += verify_facebook(dt.datetime.now(IST), dry)
    if not attempted and not dry:
        sys.exit(3)  # nothing due (run.sh treats this as a quiet success)
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
