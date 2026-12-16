"""One-off probe: find BSE's bulk/block deal API in its site scripts; test NSE history paging."""
import re, requests, io, sys
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"}
out = open("deals-report/results/debug/probe.txt", "w")
def p(*a):
    print(*a, file=out); print(*a)
s = requests.Session()
html = s.get("https://www.bseindia.com/markets/equity/EQReports/bulk_deals.aspx", headers=UA, timeout=30).text
js = set(re.findall(r'(/assets/includenew/js/[A-Za-z0-9_.-]+\.js)', html))
p("js files", len(js))
seen = set(); queue = list(js)
while queue and len(seen) < 400:
    u = queue.pop(); 
    if u in seen: continue
    seen.add(u)
    try:
        t = s.get("https://www.bseindia.com" + u, headers=UA, timeout=30).text
    except Exception as e:
        p("fail", u, e); continue
    for m in re.findall(r'(?:\./|/assets/includenew/js/)(chunk-[A-Z0-9]+\.js|[a-z0-9-]+-[A-Z0-9]{8}\.js)', t):
        queue.append("/assets/includenew/js/" + m)
    for m in re.finditer(r'.{0,160}(?:[Bb]ulk|[Bb]lock[Dd]eal|BulknBlock).{0,220}', t):
        x = m.group(0)
        if "api" in x.lower() or "url" in x.lower() or "http" in x.lower() or "/w" in x:
            p(u, "::", x.replace("\n", " ")[:400])
p("scanned", len(seen))
env = s.get("https://www.bseindia.com/markets/equity/EQReports/env.js", headers=UA, timeout=30).text
p("env.js:", env[:1500])
# NSE paging tests
ns = requests.Session(); ns.get("https://www.nseindia.com/", headers=UA, timeout=30)
ns.get("https://www.nseindia.com/report-detail/display-bulk-and-block-deals", headers=UA, timeout=30)
h = {**UA, "Referer": "https://www.nseindia.com/report-detail/display-bulk-and-block-deals", "Accept": "*/*"}
for q in ["optionType=bulk_deals&from=08-12-2026&to=16-12-2026&csv=true",
          "optionType=bulk_deals&from=11-12-2026&to=11-12-2026",
          "optionType=bulk_deals&from=15-12-2026&to=15-12-2026&csv=true",
          "optionType=block_deals&from=08-12-2026&to=16-12-2026&csv=true"]:
    try:
        r = ns.get("https://www.nseindia.com/api/historicalOR/bulk-block-short-deals?" + q, headers=h, timeout=40)
        b = r.content
        p("NSE", q, r.status_code, r.headers.get("content-type"), len(b), b[:300])
        if b[:5] != b'{"dat':
            p("lines", b.count(b"\n"))
    except Exception as e:
        p("NSE", q, "fail", e)
out.close()
