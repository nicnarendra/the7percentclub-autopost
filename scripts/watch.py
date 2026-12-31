#!/usr/bin/env python3
"""Posting watchdog: runs after every posting run and tells the owner when a post needs him.

It replaces the Claude "posting delay alert" routines. It never posts, edits or commits anything.

A problem is any of these (skipping items with "owner_ack", "hold", pulled ones with
"unschedule"/"unscheduled", superseded ones, and items still waiting for approval):
  - a due post that failed on a platform (alerted at once), or is more than 20 minutes late;
  - an item where the robot gave up retrying ("gave_up_at"), until "owner_ack" is set;
  - a schedule-ahead YouTube video still private more than 20 minutes after its time
    (checked directly on YouTube first, so a video that is live is never reported);
  - The Fileroom only: a video going live within 6 hours that is not approved yet;
  - schedule-ahead channels: an approved video due within 2 hours that is not uploaded yet.

How the owner hears about it: this script sends nothing itself (no issue, no email). It prints the
problems, plus one line starting "WATCH_JSON " with the same list as JSON, into the run log and the
run summary. Narendra's Claude check routines read that line after each slot and post an alert in
his Claude Duet chat only when something is wrong.

Usage: python scripts/watch.py
"""
import datetime as dt, json, os, re, pathlib
import requests

ROOT = pathlib.Path(__file__).resolve().parent.parent
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))
LATE_MIN = 20
LOOKBACK = dt.timedelta(days=3)

if (ROOT / "channels" / "fr").exists():
    REPO_DEFAULT = "nicnarendra/the7percentclub-autopost"
    CHANNELS = [
        {"key": "in", "name": "The 7% Club", "queue": "queue", "config": "config/channel.json"},
        {"key": "us", "name": "The Boring Rich Club", "queue": "channels/us/queue", "config": "channels/us/channel.json"},
        {"key": "fr", "name": "The Fileroom", "queue": "channels/fr/queue", "config": "channels/fr/channel.json"},
        {"key": "kw", "name": "Kahani Wala", "queue": "channels/kw/queue", "config": "channels/kw/channel.json"},
    ]
    FIX = "GitHub → the7percentclub-autopost → Actions → Post due videos → Run workflow (mode post, channel {key})."
else:
    REPO_DEFAULT = "nicnarendra/arrowpath-autopost"
    CHANNELS = [{"key": "arrow", "name": "Arrow Path", "queue": "queue", "config": "config/channel.json"}]
    FIX = "GitHub → arrowpath-autopost → Actions → Arrow Path autopost → Run workflow (mode post)."
REPO = os.environ.get("GITHUB_REPOSITORY", REPO_DEFAULT)


def ist(t):
    return t.astimezone(IST).strftime("%d %b %H:%M IST")


def ago(minutes):
    m = int(round(minutes))
    return f"{m} min" if m < 120 else f"{m / 60:.1f} h"


def clean(text):
    """First 150 chars of an error, with anything that looks like a key or token removed."""
    t = re.sub(r"(access_token|token|key|secret|Bearer)[=: ]+[\w\-.]+", r"\1=…", str(text), flags=re.I)
    return t.replace("\n", " ")[:150]


def youtube_public(vid):
    """True if YouTube serves the video publicly, False if private/missing, None if it could not be checked."""
    try:
        r = requests.get("https://www.youtube.com/oembed",
                         params={"url": f"https://www.youtube.com/watch?v={vid}", "format": "json"}, timeout=15)
        return r.status_code == 200 if r.status_code in (200, 401, 403, 404) else None
    except requests.RequestException:
        return None


def pulled(item):
    if item.get("unschedule") or item.get("unscheduled"):
        return True
    return any(isinstance(v, dict) and (v.get("unschedule") or v.get("unscheduled"))
               for v in item.get("results", {}).values())


def fully_posted(item):
    res = item.get("results", {})
    return all(res.get(p, {}).get("id") for p in item.get("platforms", []))


def base_name(name):
    return re.sub(r"-v\d+$", "", name)


def scan(now):
    problems = []
    for ch in CHANNELS:
        q = ROOT / ch["queue"]
        if not q.exists():
            continue
        cfg = json.loads((ROOT / ch["config"]).read_text())
        need_approval = cfg.get("require_approval", False)
        ahead = cfg.get("schedule_ahead", False)
        items = {}
        for d in sorted(p for p in q.iterdir() if p.is_dir()):
            pj = d / "post.json"
            if pj.exists():
                try:
                    items[d.name] = json.loads(pj.read_text())
                except ValueError as e:
                    problems.append({"key": f"{ch['key']}/{d.name}/json", "text": f"**{ch['name']}** `{d.name}`: post.json is broken ({clean(e)})"})
        for name, it in items.items():
            if it.get("owner_ack") or it.get("hold") or pulled(it) or it.get("replaced_by"):
                continue
            try:
                due = dt.datetime.fromisoformat(it["publish_at"])
            except (KeyError, ValueError):
                continue
            # Superseded: another item with the same time or a -vN version of the same name is live.
            twins = [o for n, o in items.items() if n != name and (o.get("publish_at") == it["publish_at"] or base_name(n) == base_name(name))]
            if any(fully_posted(o) for o in twins):
                continue
            res = it.get("results", {})
            plats = it.get("platforms", [])
            late = (now - due).total_seconds() / 60
            approved = bool(it.get("approved")) or not need_approval
            head = f"**{ch['name']}** `{name}` (due {ist(due)})"
            fix = FIX.format(key=ch["key"])
            # Fileroom approval nudge
            if ch["key"] in ("fr", "kw") and not approved and 0 < -late <= 6 * 60:
                problems.append({"key": f"{ch['key']}/{name}/approval",
                                 "text": f"{head}: waiting for your approval, goes live in {ago(-late)}. Reply approve to Claude, or it will be skipped."})
                continue
            if not approved:
                continue
            if it.get("gave_up_at"):
                missing = [p for p in plats if not res.get(p, {}).get("id")]
                problems.append({"key": f"{ch['key']}/{name}/gaveup",
                                 "text": f"{head}: the robot stopped retrying; still missing {', '.join(missing) or '?'}. Set owner_ack once handled. Fix: {fix}"})
                continue
            if late >= 0 and now - due <= LOOKBACK:
                missing = [p for p in plats if not res.get(p, {}).get("id")]
                errors = [f"{p}: {clean(res[p]['error'])}" for p in plats if res.get(p, {}).get("error") and not res[p].get("id")]
                if errors:
                    problems.append({"key": f"{ch['key']}/{name}/failed/{','.join(missing)}",
                                     "text": f"{head}: FAILED on {', '.join(missing)} ({ago(late)} after its time). {'; '.join(errors)}. The robot keeps retrying. Fix: {fix}"})
                    continue
                if missing and late > LATE_MIN:
                    problems.append({"key": f"{ch['key']}/{name}/late/{','.join(missing)}",
                                     "text": f"{head}: LATE by {ago(late)}, not yet on {', '.join(missing)}. Fix: {fix}"})
                    continue
            yt = res.get("youtube", {})
            for k in ("live_error", "reschedule_error", "unschedule_error"):
                if yt.get(k) and now - due <= LOOKBACK:
                    problems.append({"key": f"{ch['key']}/{name}/{k}", "text": f"{head}: YouTube {k.replace('_', ' ')}: {clean(yt[k])}"})
            fbr = res.get("facebook", {})
            if fbr.get("live_error") and now - due <= LOOKBACK:
                problems.append({"key": f"{ch['key']}/{name}/fb_live_error", "text": f"{head}: Facebook live check: {clean(fbr['live_error'])}"})
            # Schedule-ahead upload that YouTube should have made public
            if yt.get("id") and yt.get("scheduled_for") and not yt.get("live_confirmed"):
                sched = dt.datetime.fromisoformat(yt["scheduled_for"])
                if LATE_MIN < (now - sched).total_seconds() / 60 and now - sched <= LOOKBACK:
                    pub = youtube_public(yt["id"])
                    if pub is False:
                        problems.append({"key": f"{ch['key']}/{name}/private",
                                         "text": f"{head}: still private on YouTube {ago((now - sched).total_seconds() / 60)} after its time. The next run makes it public. Fix: {fix}"})
                    elif pub is None:
                        problems.append({"key": f"{ch['key']}/{name}/unverified",
                                         "text": f"{head}: could not check YouTube, and the robot has not confirmed it went live."})
            # Approved schedule-ahead video close to its time but not uploaded
            if ahead and approved and not yt.get("id") and "youtube" in plats and 0 < -late <= 120:
                problems.append({"key": f"{ch['key']}/{name}/notuploaded",
                                 "text": f"{head}: approved but not uploaded to YouTube yet, {ago(-late)} before it goes live. Fix: {fix}"})
    return problems


def slot_board(now):
    """Every slot from 36 h ago to 50 h ahead, with each platform's state. Public: no titles of
    unposted items beyond their folder name, and a YouTube id only once the slot has passed."""
    out = []
    for ch in CHANNELS:
        q = ROOT / ch["queue"]
        if not q.exists():
            continue
        cfg = json.loads((ROOT / ch["config"]).read_text())
        need_approval = cfg.get("require_approval", False); ahead = cfg.get("schedule_ahead", False)
        for d in sorted(p for p in q.iterdir() if p.is_dir()):
            try:
                it = json.loads((d / "post.json").read_text()); due = dt.datetime.fromisoformat(it["publish_at"])
            except (OSError, KeyError, ValueError):
                continue
            if not (now - dt.timedelta(hours=36) <= due <= now + dt.timedelta(hours=50)):
                continue
            if pulled(it) or it.get("replaced_by"):
                continue
            res = it.get("results", {}); passed = now >= due; plats = {}
            for p in it.get("platforms", []):
                r = res.get(p, {})
                if r.get("live_confirmed") or (r.get("id") and not r.get("scheduled_for")):
                    plats[p] = "live"
                elif r.get("id"):
                    plats[p] = "scheduled"
                elif r.get("error") or r.get("schedule_error"):
                    plats[p] = "error"
                elif not passed and p == "instagram" and ahead:
                    plats[p] = "posts_at_slot"  # Instagram has no scheduling API: the robot posts it at the slot
                else:
                    plats[p] = "not_posted"
            state = ("on_hold" if it.get("hold") else
                     "waiting_approval" if need_approval and not it.get("approved") else
                     "live" if plats and all(v == "live" for v in plats.values()) else
                     "partly_live" if any(v == "live" for v in plats.values()) else
                     "scheduled" if plats and all(v in ("scheduled", "live", "posts_at_slot") for v in plats.values()) else "pending")
            # Just after a slot the robot has not run its live check yet (it runs 3 min after the slot and the
            # result is saved a few minutes later). On 31 Dec the 05:40 check read "scheduled" for two Shorts
            # that were already public. Say plainly that the check is still to come.
            if passed and state == "scheduled" and now - due < dt.timedelta(minutes=20):
                state = "confirming"
            elif passed and state == "scheduled":
                state = "not_confirmed"
            row = {"channel": ch["name"], "item": d.name, "slot_ist": ist(due), "slot": due.isoformat(),
                   "slot_passed": passed, "state": state, "platforms": plats}
            if passed and res.get("youtube", {}).get("id"):
                v = res["youtube"]["id"]
                row["youtube_url"] = f"https://www.youtube.com/watch?v={v}"
                if not cfg.get("youtube_embeds_off"):  # oEmbed answers 401 for videos with embedding off
                    row["youtube_check_url"] = f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={v}&format=json"
            out.append(row)
    return sorted(out, key=lambda r: r["slot"])


def main():
    now = dt.datetime.now(IST)
    if os.environ.get("WATCH_NOW"):  # for testing: pretend it is this time
        now = dt.datetime.fromisoformat(os.environ["WATCH_NOW"])
    problems = scan(now)
    print(f"Watch at {ist(now)}: {len(problems)} problem(s)")
    for p in problems:
        print(" -", re.sub(r"[*`]", "", p["text"]))
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a") as f:
            f.write("### Posting watch\n" + ("\n".join(f"- {p['text']}" for p in problems) or "All posts on time.") + "\n")
    print("WATCH_JSON " + json.dumps({"checked_at": now.isoformat(), "repo": REPO,
                                      "problems": [re.sub(r"[*`]", "", p["text"]) for p in problems]}, ensure_ascii=False))
    if os.environ.get("PUBLIC_STATUS"):  # status/watch.json, readable at raw.githubusercontent.com with no login
        board = {"checked_at": now.isoformat(), "checked_at_ist": ist(now),
                 "note": "Written by the posting watchdog after every posting run (at least every 3 hours). "
                         "Older than 4 hours means the robots are not running. State 'confirming' means the slot "
                         "passed under 20 minutes ago and the live check is still running: not a problem. "
                         "'not_confirmed' means 20+ minutes past the slot with no live check: a problem. "
                         "Rows without youtube_check_url (embedding off) are confirmed by the robot's own YouTube API check.",
                 "problems": [re.sub(r"[*`]", "", p["text"]) for p in problems], "slots": slot_board(now)}
        (ROOT / "status" / "watch.json").write_text(json.dumps(board, indent=1, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
