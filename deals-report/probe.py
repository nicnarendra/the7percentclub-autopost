"""One-off probe of BSE's bulk/block deal API."""
import re, requests
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      "Referer": "https://www.bseindia.com/", "Origin": "https://www.bseindia.com", "Accept": "application/json, text/plain, */*"}
out = open("deals-report/results/debug/probe.txt", "w")
def p(*a):
    print(*a, file=out); print(*a)
s = requests.Session()
s.get("https://www.bseindia.com/markets/equity/EQReports/BulknBlockDeals?flag=1", headers=UA, timeout=30)
t = s.get("https://www.bseindia.com/assets/includenew/js/chunk-CPGEUNGI.js", headers=UA, timeout=30).text
for m in re.finditer(r'.{0,500}getBulkDealData_ng.{0,300}', t):
    p("CTX::", m.group(0)[:800])
for m in re.finditer(r'.{0,300}DealType.{0,200}', t):
    p("DT::", m.group(0)[:500])
B = "https://api.bseindia.com/BseIndiaAPI/api"
for path in ["/BulkDeal_Beta/w", "/BlockDeal_Beta/w", "/HomeBulkblockDealNew/w?scripcode=",
             "/BulkDealData_ng/w?DealType=Bulk&sc_code=&FDate=08/12/2026&TDate=16/12/2026",
             "/BulkDealData_ng/w?DealType=1&sc_code=&FDate=08/12/2026&TDate=16/12/2026",
             "/BulkDealData_ng/w?DealType=B&sc_code=&FDate=08/12/2026&TDate=16/12/2026",
             "/BulkDealData_ng/w?DealType=Bulk&sc_code=&FDate=20261208&TDate=20261216",
             "/BlockDealData_ng/w?DealType=Block&sc_code=&FDate=08/12/2026&TDate=16/12/2026",
             "/BulknBlockBETADwnld/w?DealType=Bulk&sc_code=&FDate=08/12/2026&TDate=16/12/2026"]:
    try:
        r = s.get(B + path, headers=UA, timeout=40)
        p("BSE", path, r.status_code, r.headers.get("content-type"), len(r.content), r.content[:400])
    except Exception as e:
        p("BSE", path, "fail", e)
out.close()
