#!/usr/bin/env python3
"""Read-only: where each channel's viewers are (country split) and, where the Meta key allows,
the hours Instagram followers are online. Prints JSON. Changes nothing."""
import datetime as dt, json, os, sys, requests
label = sys.argv[1]; rt = os.environ.get(sys.argv[2], "").strip()
out = {"channel": label}
def token():
    r = requests.post("https://oauth2.googleapis.com/token", timeout=30, data={"client_id": os.environ["YT_CLIENT_ID"],
        "client_secret": os.environ["YT_CLIENT_SECRET"], "refresh_token": rt, "grant_type": "refresh_token"})
    r.raise_for_status(); return r.json()["access_token"]
try:
    tok = token(); H = {"Authorization": f"Bearer {tok}"}
    ch = requests.get("https://www.googleapis.com/youtube/v3/channels", headers=H, params={"part": "snippet,statistics", "mine": "true"}, timeout=30).json()
    out["yt_channel"] = ch["items"][0]["snippet"]["title"] if ch.get("items") else ch
    end = dt.date.today(); start = end - dt.timedelta(days=90)
    base = {"ids": "channel==MINE", "startDate": start.isoformat(), "endDate": end.isoformat()}
    for name, p in {"country": {"dimensions": "country", "metrics": "views,estimatedMinutesWatched", "sort": "-views", "maxResults": 12},
                    "weekday_views": {"dimensions": "day", "metrics": "views"},
                    "age_gender": {"dimensions": "ageGroup,gender", "metrics": "viewerPercentage"}}.items():
        r = requests.get("https://youtubeanalytics.googleapis.com/v2/reports", headers=H, timeout=60, params={**base, **p})
        out[name] = r.json().get("rows") if r.status_code == 200 else f"{r.status_code} {r.text[:200]}"
    if isinstance(out.get("country"), list):
        tot = sum(x[1] for x in out["country"]) or 1
        out["country_share_top"] = [(c, round(100 * v / tot, 1)) for c, v, _ in out["country"]]
    if isinstance(out.get("weekday_views"), list):
        wd = {}
        for d, v in out["weekday_views"]:
            k = dt.date.fromisoformat(d).strftime("%a"); wd[k] = wd.get(k, 0) + v
        out["weekday_views"] = wd
except Exception as e:
    out["yt_error"] = str(e)[:300]
tok = os.environ.get("META_PAGE_TOKEN", "").strip(); ig = os.environ.get("IG_USER_ID", "").strip()
if tok and ig:
    G = "https://graph.facebook.com/v22.0"
    r = requests.get(f"{G}/{ig}/insights", timeout=30, params={"access_token": tok, "metric": "online_followers", "period": "lifetime"})
    out["ig_online_followers"] = r.json() if r.status_code == 200 else f"{r.status_code} {r.text[:250]}"
    r = requests.get(f"{G}/{ig}/insights", timeout=30, params={"access_token": tok, "metric": "follower_demographics", "period": "lifetime",
                                                                  "metric_type": "total_value", "breakdown": "country"})
    out["ig_follower_country"] = r.json() if r.status_code == 200 else f"{r.status_code} {r.text[:250]}"
print("AUDIENCE_JSON " + json.dumps(out, ensure_ascii=False))
