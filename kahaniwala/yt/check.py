"""Kahani Wala key check: which channel does YT_REFRESH_TOKEN_KW upload to? Prints no secrets."""
import json, os, requests, datetime as dt
out = {"checked_at": dt.datetime.utcnow().isoformat() + "Z"}
try:
    r = requests.post("https://oauth2.googleapis.com/token", data={
        "client_id": os.environ["YT_CLIENT_ID"].strip(), "client_secret": os.environ["YT_CLIENT_SECRET"].strip(),
        "refresh_token": os.environ.get("YT_REFRESH_TOKEN_KW", "").strip(), "grant_type": "refresh_token"}, timeout=30)
    out["token_status"] = r.status_code
    if r.status_code != 200:
        out["token_error"] = r.json().get("error") if r.headers.get("content-type", "").startswith("application/json") else r.text[:200]
    else:
        j = r.json(); tok = j["access_token"]; out["scopes"] = j.get("scope", "").split()
        c = requests.get("https://www.googleapis.com/youtube/v3/channels",
                         params={"part": "snippet,status,statistics,brandingSettings", "mine": "true"},
                         headers={"Authorization": f"Bearer {tok}"}, timeout=30)
        out["channels_status"] = c.status_code
        items = c.json().get("items", []) if c.status_code == 200 else []
        out["channels"] = [{"id": i["id"], "title": i["snippet"].get("title"), "handle": i["snippet"].get("customUrl"),
                            "madeForKids": i.get("status", {}).get("madeForKids"),
                            "videos": i.get("statistics", {}).get("videoCount"),
                            "keywords": i.get("brandingSettings", {}).get("channel", {}).get("keywords"),
                            "lang": i.get("brandingSettings", {}).get("channel", {}).get("defaultLanguage"),
                            "desc_start": i["snippet"].get("description", "")[:80]} for i in items]
        if c.status_code != 200: out["channels_error"] = c.text[:300]
        ids = open("kahaniwala/yt/go.txt").read().split()[2:]  # optional video ids after "check <stamp>"
        if ids:
            v = requests.get("https://www.googleapis.com/youtube/v3/videos", params={"part": "snippet,status,contentDetails", "id": ",".join(ids)},
                             headers={"Authorization": f"Bearer {tok}"}, timeout=30)
            out["videos"] = [{"id": i["id"], "title": i["snippet"]["title"], "lang": i["snippet"].get("defaultAudioLanguage"),
                              "duration": i.get("contentDetails", {}).get("duration"), **{k: i["status"].get(k) for k in
                              ("uploadStatus", "privacyStatus", "publishAt", "madeForKids", "selfDeclaredMadeForKids", "containsSyntheticMedia", "rejectionReason", "failureReason")}}
                             for i in v.json().get("items", [])] if v.status_code == 200 else v.text[:300]
except Exception as e:
    out["error"] = str(e)[:300]
print(json.dumps(out, indent=1))
json.dump(out, open("kahaniwala/yt/check-result.json", "w"), indent=1)
