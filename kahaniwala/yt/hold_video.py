"""Kahani Wala: keep one uploaded video private with no publish time (reversible). Prints no secrets.
Also reads the status of the videos listed in CHECK_IDS."""
import os, json, requests
r = requests.post("https://oauth2.googleapis.com/token", data={
    "client_id": os.environ["YT_CLIENT_ID"].strip(), "client_secret": os.environ["YT_CLIENT_SECRET"].strip(),
    "refresh_token": os.environ["YT_REFRESH_TOKEN_KW"].strip(), "grant_type": "refresh_token"}, timeout=30)
H = {"Authorization": "Bearer " + r.json()["access_token"]}
V = "https://www.googleapis.com/youtube/v3/videos"
def get(i): return requests.get(V, params={"part": "status,snippet", "id": i}, headers=H, timeout=30).json()["items"][0]
def show(tag, i):
    it = get(i); s = it["status"]
    print(tag, i, it["snippet"]["title"][:50], {k: s.get(k) for k in ("privacyStatus", "publishAt", "madeForKids", "uploadStatus")})
    return it
cfg = json.load(open("kahaniwala/yt/hold.json"))
for i in cfg.get("hold", []):
    s = show("before", i)["status"]
    body = {"id": i, "status": {"privacyStatus": "private", "selfDeclaredMadeForKids": True,
            "embeddable": s.get("embeddable", True), "license": s.get("license", "youtube"),
            "publicStatsViewable": s.get("publicStatsViewable", True), "publishAt": None}}
    p = requests.put(V, params={"part": "status"}, headers=H, json=body, timeout=30)
    print("put", p.status_code, p.text[:200] if p.status_code >= 300 else "")
    import time; time.sleep(5)
    if show("after", i)["status"].get("publishAt"):
        for ps in ("unlisted", "private"):
            b = {"id": i, "status": {**body["status"], "privacyStatus": ps}}; b["status"].pop("publishAt")
            q = requests.put(V, params={"part": "status"}, headers=H, json=b, timeout=30)
            print("put", ps, q.status_code, q.text[:200] if q.status_code >= 300 else ""); time.sleep(5)
        show("final", i)
for i in cfg.get("check", []): show("check", i)
