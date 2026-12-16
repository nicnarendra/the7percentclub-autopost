#!/usr/bin/env python3
"""One-off (owner's yes 16 Dec 2026): delete duplicate reel copies that no queue item tracks. Prints no token."""
import json, os, glob, sys, requests
G = "https://graph.facebook.com/v22.0"; TOK = os.environ["META_PAGE_TOKEN"]
IDS = sys.argv[1:]
tracked = {}
for pj in glob.glob("queue/*/post.json"):
    it = json.load(open(pj)); fb = (it.get("results") or {}).get("facebook") or {}
    if fb.get("id"): tracked[fb["id"]] = pj
bad = 0
for vid in IDS:
    if vid in tracked: print(f"{vid}: tracked by {tracked[vid]}, NOT deleting"); bad += 1; continue
    v = requests.get(f"{G}/{vid}", params={"fields": "description", "access_token": TOK}, timeout=30).json()
    cap = (v.get("description") or "").strip()[:120]
    twin = [t for t in tracked if (requests.get(f"{G}/{t}", params={"fields": "description", "access_token": TOK}, timeout=30).json().get("description") or "").strip()[:120] == cap] if cap else []
    if not twin: print(f"{vid}: no tracked twin found, NOT deleting"); bad += 1; continue
    r = requests.delete(f"{G}/{vid}", params={"access_token": TOK}, timeout=30)
    print(f"{vid}: twin {twin[0]} kept; delete -> {r.status_code} {r.text[:120]}")
    chk = requests.get(f"{G}/{vid}", params={"fields": "id", "access_token": TOK}, timeout=30).json()
    print(f"{vid}: after delete exists={'id' in chk}")
sys.exit(1 if bad else 0)
