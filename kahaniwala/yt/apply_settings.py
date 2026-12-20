"""Kahani Wala: apply channel description, keywords, language and country from settings.json. Prints no secrets."""
import json, os, requests
S = json.load(open("kahaniwala/yt/settings.json"))
r = requests.post("https://oauth2.googleapis.com/token", data={"client_id": os.environ["YT_CLIENT_ID"].strip(),
    "client_secret": os.environ["YT_CLIENT_SECRET"].strip(), "refresh_token": os.environ["YT_REFRESH_TOKEN_KW"].strip(),
    "grant_type": "refresh_token"}, timeout=30); r.raise_for_status()
H = {"Authorization": "Bearer " + r.json()["access_token"]}
API = "https://www.googleapis.com/youtube/v3"
ch = requests.get(f"{API}/channels", headers=H, params={"part": "brandingSettings,snippet", "mine": "true"}, timeout=30).json()["items"][0]
assert ch["snippet"].get("customUrl", "").lower() == "@kahaniwala-nps", "wrong channel"
c = ch["brandingSettings"].get("channel", {})
c["description"] = S["description"]; c["country"] = S["country"]; c["defaultLanguage"] = S["defaultLanguage"]
c["keywords"] = " ".join(f'"{k}"' if " " in k else k for k in S["keywords"])
x = requests.put(f"{API}/channels", headers=H, params={"part": "brandingSettings"}, json={"id": ch["id"], "brandingSettings": {"channel": c}}, timeout=30)
print("PUT", x.status_code, x.text[:300] if x.status_code != 200 else "")
after = requests.get(f"{API}/channels", headers=H, params={"part": "brandingSettings,snippet", "mine": "true"}, timeout=30).json()["items"][0]
b = after["brandingSettings"]["channel"]
print("AFTER", json.dumps({"keywords": b.get("keywords"), "lang": b.get("defaultLanguage"), "country": b.get("country"), "desc_start": after["snippet"].get("description", "")[:120]}, ensure_ascii=False))
