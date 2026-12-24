import requests, json, os, time
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9"}
out = "deals-report/probe/out"; os.makedirs(out, exist_ok=True)
s = requests.Session()
for u in ("https://www.nseindia.com/", "https://www.nseindia.com/market-data/large-deals"):
    try: s.get(u, headers={**UA, "Accept": "text/html"}, timeout=30)
    except Exception as e: print("warm", u, e)
H = {**UA, "Referer": "https://www.nseindia.com/market-data/large-deals", "Accept": "application/json, text/plain, */*"}
urls = {
 "largedeal": "https://www.nseindia.com/api/snapshot-capital-market-largedeal",
 "blockdeal": "https://www.nseindia.com/api/block-deal",
 "quote": "https://www.nseindia.com/api/quote-equity?symbol=LENSKART",
 "block_csv": "https://nsearchives.nseindia.com/content/equities/block.csv",
 "bulk_csv": "https://nsearchives.nseindia.com/content/equities/bulk.csv",
 "mkt_status": "https://www.nseindia.com/api/marketStatus",
}
res = {}
for k, u in urls.items():
    try:
        r = s.get(u, headers=H, timeout=40)
        res[k] = {"status": r.status_code, "len": len(r.content), "ctype": r.headers.get("content-type"),
                  "last_modified": r.headers.get("last-modified")}
        open(f"{out}/{k}.txt", "wb").write(r.content[:200000])
    except Exception as e:
        res[k] = {"error": repr(e)[:300]}
    time.sleep(1)
json.dump(res, open(f"{out}/status.json", "w"), indent=1)
print(json.dumps(res, indent=1))
