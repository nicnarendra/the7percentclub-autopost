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

How the owner hears about it: one open GitHub issue titled "Posting alert" that @mentions him
(GitHub emails him, and pushes to the GitHub mobile app). A new comment is added when the set of
problems changes, and a reminder every REMIND_HOURS while a problem stays open. When everything is
fine again the issue gets an "All clear" comment and is closed. If the NTFY_TOPIC secret is set,
the same text is also pushed to the ntfy phone app (https://ntfy.sh, free, no account).

Usage: python scripts/watch.py [--dry-run]   (dry run prints the report and touches nothing)
"""
import datetime as dt, hashlib, json, os, re, sys, pathlib
import requests

ROOT = pathlib.Path(__file__).resolve().parent.parent
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))
OWNER = os.environ.get("ALERT_OWNER", "nicnarendra")
TITLE = "Posting alert"
REMIND_HOURS = float(os.environ.get("REMIND_HOURS", "3"))
LATE_MIN = 20
LOOKBACK = dt.timedelta(days=3)

if (ROOT / "channels" / "fr").exists():
    REPO_DEFAULT = "nicnarendra/the7percentclub-autopost"
    CHANNELS = [
        {"key": "in", "name": "The 7% Club", "queue": "queue", "config": "config/channel.json"},
        {"key": "us", "name": "The Boring Rich Club", "queue": "channels/us/queue", "config": "channels/us/channel.json"},
        {"key": "fr", "name": "The Fileroom", "queue": "channels/fr/queue", "config": "channels/fr/channel.json"},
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
            if ch["key"] == "fr" and not approved and 0 < -late <= 6 * 60:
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


# ---------------- alerting ----------------
def gh(method, path, **kw):
    r = requests.request(method, f"https://api.github.com/repos/{REPO}{path}", timeout=30,
                         headers={"Authorization": f"Bearer {os.environ['GITHUB_TOKEN']}",
                                  "Accept": "application/vnd.github+json"}, **kw)
    if r.status_code >= 300:
        raise RuntimeError(f"GitHub {method} {path}: {r.status_code} {r.text[:200]}")
    return r.json() if r.text else {}


MARK = re.compile(r"<!-- watch:(\{.*?\}) -->")


def ntfy(title, text):
    topic = os.environ.get("NTFY_TOPIC", "").strip()
    if not topic:
        return
    try:
        plain = re.sub(r"[*`]", "", text)
        requests.post(f"https://ntfy.sh/{topic}", data=plain[:3500].encode("utf-8"), timeout=15,
                      headers={"Title": title, "Priority": "high", "Tags": "warning",
                               "Click": f"https://github.com/{REPO}/issues"})
    except requests.RequestException as e:
        print("ntfy push failed:", e)


def alert(problems, now):
    open_issues = [i for i in gh("GET", "/issues", params={"state": "open", "per_page": 50})
                   if i.get("title") == TITLE and "pull_request" not in i]
    open_issues.sort(key=lambda i: i["number"])
    issue = open_issues[0] if open_issues else None
    for extra in open_issues[1:]:  # two runs raced: keep the oldest issue
        gh("PATCH", f"/issues/{extra['number']}", json={"state": "closed"})
    state = {}
    if issue:
        m = MARK.search(issue.get("body") or "")
        state = json.loads(m.group(1)) if m else {}
    if not problems:
        if issue:
            gh("POST", f"/issues/{issue['number']}/comments", json={"body": f"All clear at {ist(now)}: every post is out or handled."})
            gh("PATCH", f"/issues/{issue['number']}", json={"state": "closed"})
            ntfy("All clear", "Every post is out or handled.")
            print("Alert issue closed: all clear")
        return
    digest = hashlib.sha1("\n".join(sorted(p["key"] for p in problems)).encode()).hexdigest()[:12]
    listing = "\n".join(f"- {p['text']}" for p in problems)
    n = len(problems)
    headline = f"{n} post{'s' if n > 1 else ''} need{'s' if n == 1 else ''} attention"
    body_core = f"@{OWNER} {headline} ({ist(now)}).\n\n{listing}\n"
    if not issue:
        body = body_core + f"\n<!-- watch:{json.dumps({'hash': digest, 'notified': now.isoformat()})} -->"
        issue = gh("POST", "/issues", json={"title": TITLE, "body": body})
        ntfy(headline, listing)
        print(f"Alert issue #{issue['number']} opened")
        return
    notified = dt.datetime.fromisoformat(state["notified"]) if state.get("notified") else None
    changed = state.get("hash") != digest
    due_reminder = notified is None or (now - notified).total_seconds() >= REMIND_HOURS * 3600
    if changed or due_reminder:
        prefix = "Update" if changed else "Reminder, still open"
        gh("POST", f"/issues/{issue['number']}/comments", json={"body": f"{prefix}: {body_core}"})
        ntfy(headline if changed else f"Reminder: {headline}", listing)
        state = {"hash": digest, "notified": now.isoformat()}
        print(f"Alert issue #{issue['number']}: {prefix.lower()} posted")
    else:
        print(f"Alert issue #{issue['number']}: no change since last notice")
    gh("PATCH", f"/issues/{issue['number']}", json={"body": body_core + f"\n<!-- watch:{json.dumps(state)} -->"})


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
    if "--dry-run" in sys.argv:
        return
    alert(problems, now)


if __name__ == "__main__":
    main()
