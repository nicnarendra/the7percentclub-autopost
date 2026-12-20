import json, os, requests
tok = requests.post("https://oauth2.googleapis.com/token", data={"client_id": os.environ["YT_CLIENT_ID"], "client_secret": os.environ["YT_CLIENT_SECRET"],
    "refresh_token": os.environ["YT_REFRESH_TOKEN"], "grant_type": "refresh_token"}, timeout=30).json()["access_token"]
H = {"Authorization": f"Bearer {tok}"}
d = json.load(open("research/out/top_shorts.json")); ch = d["channels"]
need = list({v["channelId"] for v in d["videos"] if v["channelId"] not in ch})
for i in range(0, len(need), 50):
    r = requests.get("https://www.googleapis.com/youtube/v3/channels", headers=H, params={"part": "snippet,statistics", "id": ",".join(need[i:i+50])}, timeout=30).json()
    for c in r.get("items", []):
        ch[c["id"]] = {"title": c["snippet"]["title"], "subs": c["statistics"].get("subscriberCount"), "videos": c["statistics"].get("videoCount"), "country": c["snippet"].get("country")}
json.dump(d, open("research/out/top_shorts.json", "w"), ensure_ascii=False, indent=1); print(len(ch))
