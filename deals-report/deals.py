#!/usr/bin/env python3
"""Daily report of NSE and BSE bulk and block deals by domestic (DII) and foreign (FII/FPI)
institutions, with each stock's price move since the deal.

Deals: NSE historical API (bulk and block, last ~3 weeks), NSE's daily bulk.csv/block.csv,
BSE bulk and block deal pages. Every deal seen is kept in results/deals-ledger.csv so the
history builds up even on days a source fails.
Prices: official NSE and BSE bhavcopies (closing prices), matched by symbol / scrip code.
Information only, not investment advice.
"""
import argparse, datetime as dt, io, json, os, re, sys, time, zipfile
import pandas as pd, requests

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9"}
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))
LOG = []

def log(*a):
    s = " ".join(str(x) for x in a)
    LOG.append(s); print(s, file=sys.stderr)

def get(sess, url, headers=None, tries=3, timeout=40, **kw):
    last = None
    for i in range(tries):
        try:
            r = sess.get(url, headers={**UA, **(headers or {})}, timeout=timeout, **kw)
            if r.status_code == 200 and r.content:
                return r
            last = f"HTTP {r.status_code}"
        except Exception as e:
            last = repr(e)[:200]
        time.sleep(2 + 3 * i)
    raise RuntimeError(f"{url}: {last}")

# ---------------------------------------------------------------- deals: NSE
def nse_session():
    s = requests.Session()
    for u in ("https://www.nseindia.com/", "https://www.nseindia.com/report-detail/display-bulk-and-block-deals"):
        try:
            s.get(u, headers={**UA, "Accept": "text/html"}, timeout=30)
        except Exception as e:
            log("NSE cookie page failed", u, e)
    return s

NSE_KEYS = {"date": ["BD_DT_DATE", "date", "Date"], "symbol": ["BD_SYMBOL", "symbol", "Symbol"],
            "name": ["BD_SCRIP_NAME", "name", "Security Name"], "client": ["BD_CLIENT_NAME", "clientName", "Client Name"],
            "side": ["BD_BUY_SELL", "buySell", "Buy/Sell", "Buy / Sell"],
            "qty": ["BD_QTY_TRD", "qty", "Quantity Traded"],
            "price": ["BD_TP_WATP", "watp", "Trade Price / Wght. Avg. Price", "Trade Price / Wght. Avg. Price "],
            "remarks": ["BD_REMARKS", "remarks", "Remarks"]}

def norm_rows(rows, exch, kind):
    out = []
    for r in rows:
        rr = {k.strip(): v for k, v in r.items()}
        def pick(f):
            for k in NSE_KEYS[f]:
                if k.strip() in rr and rr[k.strip()] not in (None, ""):
                    return rr[k.strip()]
            return None
        try:
            d = pd.to_datetime(str(pick("date")), dayfirst=True).date()
            out.append({"date": d.isoformat(), "exchange": exch, "kind": kind,
                        "symbol": str(pick("symbol")).strip(), "scrip_code": "",
                        "name": str(pick("name") or "").strip(), "client": str(pick("client")).strip(),
                        "side": "BUY" if str(pick("side")).strip().upper().startswith("B") else "SELL",
                        "qty": float(str(pick("qty")).replace(",", "")),
                        "price": float(str(pick("price")).replace(",", "")),
                        "remarks": str(pick("remarks") or "").strip()})
        except Exception as e:
            log("bad NSE row", kind, r, e)
    return out

def nse_deals(s, start, end, debug):
    deals, status = [], {}
    f, t = start.strftime("%d-%m-%Y"), end.strftime("%d-%m-%Y")
    hdr = {"Referer": "https://www.nseindia.com/report-detail/display-bulk-and-block-deals",
           "Accept": "application/json, text/plain, */*", "X-Requested-With": "XMLHttpRequest"}
    for kind, opt in (("bulk", "bulk_deals"), ("block", "block_deals")):
        got = False
        for url in (f"https://www.nseindia.com/api/historicalOR/bulk-block-short-deals?optionType={opt}&from={f}&to={t}",
                    f"https://www.nseindia.com/api/historical/{kind}-deals?from={f}&to={t}"):
            try:
                r = get(s, url, hdr, tries=3)
                open(os.path.join(debug, f"nse-{kind}-api.json"), "wb").write(r.content[:3_000_000])
                j = r.json()
                rows = j.get("data", j) if isinstance(j, dict) else j
                n = norm_rows(rows, "NSE", kind)
                deals += n; got = True
                status[f"nse_{kind}_history"] = f"ok {len(n)} rows ({url.split('/api/')[1].split('?')[0]})"
                break
            except Exception as e:
                status[f"nse_{kind}_history"] = f"failed: {e}"[:300]
        for url in (f"https://nsearchives.nseindia.com/content/equities/{kind}.csv",
                    f"https://archives.nseindia.com/content/equities/{kind}.csv"):
            try:
                r = get(s, url, {"Referer": "https://www.nseindia.com/"}, tries=2)
                open(os.path.join(debug, f"nse-{kind}-today.csv"), "wb").write(r.content)
                df = pd.read_csv(io.BytesIO(r.content))
                n = norm_rows(df.to_dict("records"), "NSE", kind)
                deals += n
                status[f"nse_{kind}_today_file"] = f"ok {len(n)} rows, dates {sorted({x['date'] for x in n})}"
                break
            except Exception as e:
                status[f"nse_{kind}_today_file"] = f"failed: {e}"[:300]
    return deals, status

# ---------------------------------------------------------------- deals: BSE
def bse_table_rows(html):
    rows = []
    try:
        tables = pd.read_html(io.StringIO(html))
    except Exception:
        return rows
    for t in tables:
        cols = [str(c).strip().lower() for c in t.columns]
        if any("client" in c for c in cols) and any("price" in c for c in cols):
            t.columns = cols
            rows += t.to_dict("records")
    return rows

def bse_norm(rows, kind):
    out = []
    for r in rows:
        k = {str(a).strip().lower(): b for a, b in r.items()}
        def find(*names):
            for key, v in k.items():
                if any(n in key for n in names):
                    return v
            return None
        try:
            d = pd.to_datetime(str(find("deal date", "date")), dayfirst=True).date()
            side = str(find("deal type", "buy/sell", "type")).strip().upper()
            out.append({"date": d.isoformat(), "exchange": "BSE", "kind": kind,
                        "symbol": "", "scrip_code": str(find("security code", "scrip code", "code")).split(".")[0].strip(),
                        "name": str(find("security name", "company", "scrip name") or "").strip(),
                        "client": str(find("client")).strip(),
                        "side": "BUY" if side.startswith("B") or side == "P" else "SELL",
                        "qty": float(str(find("quantity", "qty")).replace(",", "")),
                        "price": float(str(find("price")).replace(",", "")), "remarks": ""})
        except Exception as e:
            log("bad BSE row", kind, r, e)
    return out

def bse_deals(start, end, debug):
    s = requests.Session()
    deals, status = [], {}
    hdr = {"Referer": "https://www.bseindia.com/", "Origin": "https://www.bseindia.com",
           "Accept": "application/json, text/plain, */*"}
    f, t = start.strftime("%Y%m%d"), end.strftime("%Y%m%d")
    f2, t2 = start.strftime("%d/%m/%Y"), end.strftime("%d/%m/%Y")
    for kind, flag in (("bulk", "1"), ("block", "2")):
        tried = []
        # JSON API variants used by bseindia.com's own pages
        for url in (f"https://api.bseindia.com/BseIndiaAPI/api/BulknBlockDeals/w?flag={flag}&fromdate={f}&todate={t}&scripcode=",
                    f"https://api.bseindia.com/BseIndiaAPI/api/BulkBlockDeals/w?flag={flag}&fromdate={f}&todate={t}&scripcode=",
                    f"https://api.bseindia.com/BseIndiaAPI/api/{kind.capitalize()}DealData/w?fromdt={f}&todt={t}&scripcd="):
            try:
                r = get(s, url, hdr, tries=2)
                open(os.path.join(debug, f"bse-{kind}-api-{len(tried)}.txt"), "wb").write(r.content[:2_000_000])
                j = r.json()
                rows = j.get("Table", j.get("data", j)) if isinstance(j, dict) else j
                n = bse_norm(rows, kind) if rows else []
                tried.append(f"{url.split('/api/')[1].split('?')[0]}: {len(n)} rows")
                if n:
                    deals += n; break
            except Exception as e:
                tried.append(f"{url.split('/api/')[1].split('?')[0]}: {str(e)[:120]}")
        if not any(x["kind"] == kind for x in deals):
            for page in (f"https://www.bseindia.com/markets/equity/EQReports/{kind}_deals.aspx",):
                try:
                    r = get(s, page, {"Referer": "https://www.bseindia.com/"}, tries=2)
                    open(os.path.join(debug, f"bse-{kind}-page.html"), "wb").write(r.content[:3_000_000])
                    n = bse_norm(bse_table_rows(r.text), kind)
                    deals += n
                    tried.append(f"page: {len(n)} rows")
                except Exception as e:
                    tried.append(f"page: {str(e)[:120]}")
        status[f"bse_{kind}"] = "; ".join(tried)
    return deals, status

# ---------------------------------------------------------------- prices
def nse_bhav(s, day):
    url = f"https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_{day:%Y%m%d}_F_0000.csv.zip"
    r = get(s, url, {"Referer": "https://www.nseindia.com/"}, tries=2)
    z = zipfile.ZipFile(io.BytesIO(r.content))
    df = pd.read_csv(z.open(z.namelist()[0]))
    df = df[df["SctySrs"].astype(str).str.strip().isin(["EQ", "BE", "BZ", "SM", "ST", "SZ"])]
    return {str(a).strip(): float(c) for a, c in zip(df["TckrSymb"], df["ClsPric"])}

def bse_bhav(s, day):
    url = f"https://www.bseindia.com/download/BhavCopy/Equity/BhavCopy_BSE_CM_0_0_0_{day:%Y%m%d}_F_0000.CSV"
    df = pd.read_csv(io.BytesIO(get(s, url, {"Referer": "https://www.bseindia.com/"}, tries=2).content))
    by_code = {str(a).split(".")[0].strip(): float(c) for a, c in zip(df["FinInstrmId"], df["ClsPric"])}
    by_sym = {str(a).strip(): float(c) for a, c in zip(df["TckrSymb"], df["ClsPric"])}
    names = {str(a).split(".")[0].strip(): str(b).strip() for a, b in zip(df["FinInstrmId"], df["TckrSymb"])}
    return by_code, by_sym, names

# ---------------------------------------------------------------- client tagging
DII_PAT = [r"MUTUAL\s*FUND", r"\bM\.?F\.?\b", r"\bMF\b", r"LIFE INSURANCE", r"GENERAL INSURANCE",
           r"INSURANCE CO", r"\bASSURANCE\b", r"\bINSURANCE\b", r"PENSION", r"PROVIDENT FUND", r"\bNPS TRUST",
           r"\bEPFO\b", r"STATE BANK OF INDIA", r"\bBANK LTD", r"\bBANK LIMITED", r"\bAIF\b",
           r"ALTERNATIVE INVESTMENT", r"ASSET MANAGEMENT", r"\bAMC\b", r"SCHEME", r"TRUSTEE"]
FII_PAT = [r"\bPTE\.?\b", r"\bPTE LTD", r"SINGAPORE", r"MAURITIUS", r"CAYMAN", r"LUXEMBOURG", r"\bEUROPE\b",
           r"\bPLC\b", r"\bLLC\b", r"\bL\.?P\.?$", r"\bLP\b", r"\bS\.?A\.?$", r"\bSA\b", r"\bAG\b", r"\bINC\.?\b",
           r"\bICAV\b", r"SICAV", r"\bOEIC\b", r"GMBH", r"\bODI\b", r"\bFPI\b", r"\bN\.?V\.?$", r"\bB\.?V\.?$",
           r"MASTER FUND", r"OFFSHORE", r"\bASIA\b", r"\bGLOBAL MARKETS\b", r"GOVERNMENT OF ", r"INVESTMENT AUTHORITY",
           r"NORGES", r"VANGUARD", r"ISHARES", r"BLACKROCK", r"\bUBS\b", r"\bCLSA\b", r"SOCIETE GENERALE",
           r"BNP PARIBAS", r"CITIGROUP", r"GOLDMAN SACHS", r"MORGAN STANLEY", r"J\.?\s?P\.?\s?MORGAN", r"NOMURA",
           r"BOFA", r"MERRILL", r"HSBC", r"BARCLAYS", r"DEUTSCHE", r"CREDIT SUISSE", r"MACQUARIE", r"FIDELITY",
           r"ABERDEEN", r"NEUBERGER", r"TEMPLETON INVESTMENT", r"INVESCO", r"CAPITAL GROUP", r"\bGIC\b",
           r"ABU DHABI", r"KUWAIT", r"QATAR", r"\bADIA\b", r"\bCPP\b", r"ONTARIO", r"CANADA PENSION",
           r"\bTRUST COMPANY\b", r"\bUCITS\b", r"\bFUND LTD", r"\bFUND LIMITED", r"\bFUND PLC", r"\bFUNDS?\b.*\bLTD\b"]
# Indian prop desks and brokers that show up daily and are not institutions
OTHER_PAT = [r"GRAVITON", r"\bQE SECURITIES", r"IRAGE", r"JUNOMONETA", r"\bHRTI\b", r"NK SECURITIES",
             r"SILVERLEAF", r"TOWER RESEARCH", r"MICROCURVES", r"ALPHAGREP", r"QICAP", r"PACE STOCK", r"ELIXIR",
             r"SHARE INDIA", r"DOLAT", r"MANSI SHARE", r"PUMA SECURITIES", r"WEALTHPLUS", r"\bINDIA PRIVATE\b",
             r"\bINDIA PVT\b", r"\bINDIA MARKETS\b", r"CITADEL SECURITIES INDIA", r"JUMP TRADING", r"\bBROKING\b",
             r"STOCK BROKING", r"SHARE BROKERS", r"COMMODITIES", r"\bHUF\b", r"\bPROP\b", r"CAPITAL MARKETS PRIVATE"]
INDIAN_AMC = [r"\bHDFC\b", r"\bSBI\b", r"\bICICI\b", r"\bKOTAK\b", r"\bAXIS\b", r"NIPPON INDIA", r"ADITYA BIRLA",
              r"\bUTI\b", r"\bDSP\b", r"\bTATA\b", r"MIRAE", r"MOTILAL", r"\bEDELWEISS\b", r"\bQUANT\b", r"\bPGIM\b",
              r"\bCANARA\b", r"\bBANDHAN\b", r"\bINVESCO INDIA\b", r"FRANKLIN INDIA", r"\bWHITEOAK\b", r"\bHSBC MUTUAL",
              r"\bBARODA\b", r"PARAG PARIKH", r"PPFAS", r"\bLIC\b", r"\bUNION\b", r"\b360 ONE\b", r"\bSUNDARAM\b",
              r"\bMAHINDRA MANULIFE\b", r"\bNAVI\b", r"\bGROWW\b", r"\bZERODHA\b", r"\bITI\b", r"\bJM FINANCIAL\b"]

def tag_client(name):
    n = " " + re.sub(r"\s+", " ", str(name).upper().replace(",", " ")) + " "
    if any(re.search(p, n) for p in OTHER_PAT) and not re.search(r"MUTUAL\s*FUND|INSURANCE", n):
        return "Other", "broker/prop or individual"
    if re.search(r"MUTUAL\s*FUND|\bMF\b|LIFE INSURANCE|GENERAL INSURANCE|\bASSURANCE\b|\bINSURANCE\b|PENSION|"
                 r"PROVIDENT FUND|NPS TRUST|STATE BANK OF INDIA", n) and \
       (not any(re.search(p, n) for p in FII_PAT[:30]) or any(re.search(p, n) for p in INDIAN_AMC)):
        kind = "MF" if re.search(r"MUTUAL\s*FUND|\bMF\b", n) else ("Insurer" if "INSUR" in n or "ASSURANCE" in n else
               ("Pension/PF" if re.search("PENSION|PROVIDENT|NPS", n) else "Bank"))
        return "DII", kind
    if re.search(r"\bAIF\b|ALTERNATIVE INVESTMENT", n) and not any(re.search(p, n) for p in FII_PAT[:30]):
        return "DII", "AIF"
    for p in FII_PAT:
        if re.search(p, n):
            return "FII/FPI", re.sub(r"\\b|\\s\?|\\\.\?|\$|\(|\)|\.\*", "", p).strip()
    return "Other", ""

# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="deals-report/results")
    ap.add_argument("--sessions", type=int, default=6)
    ap.add_argument("--end", default="")
    a = ap.parse_args()
    out = a.out; debug = os.path.join(out, "debug"); os.makedirs(debug, exist_ok=True)
    now = dt.datetime.now(IST)
    end = dt.date.fromisoformat(a.end) if a.end else now.date()

    s = nse_session()
    # trading sessions = days with an NSE bhavcopy (falls back to BSE)
    sessions, nse_px, bse_px, bse_names, bse_sym = [], {}, {}, {}, {}
    d = end; misses = 0
    while len(sessions) < a.sessions + 1 and misses < 25:
        if d.weekday() < 5:
            ok = False
            try:
                nse_px[d] = nse_bhav(s, d); ok = True
            except Exception as e:
                log("NSE bhavcopy", d, "missing:", str(e)[:120])
            try:
                bse_px[d], bse_sym[d], names = bse_bhav(s, d); bse_names.update(names); ok = True
            except Exception as e:
                log("BSE bhavcopy", d, "missing:", str(e)[:120])
            if ok:
                sessions.append(d)
            else:
                misses += 1
        d -= dt.timedelta(days=1)
    sessions.sort()
    if not sessions:
        raise SystemExit("no bhavcopy found")
    log("sessions:", [x.isoformat() for x in sessions])
    report_days = sessions[-a.sessions:]
    start = report_days[0]

    nd, ns = nse_deals(s, start - dt.timedelta(days=1), end, debug)
    bd, bs = bse_deals(start - dt.timedelta(days=1), end, debug)
    status = {**ns, **bs}
    new = pd.DataFrame(nd + bd)

    ledger_path = os.path.join(out, "deals-ledger.csv")
    old = pd.read_csv(ledger_path, dtype=str) if os.path.exists(ledger_path) else pd.DataFrame()
    allp = pd.concat([old, new.astype(str)], ignore_index=True) if len(new) else old
    if allp.empty:
        raise SystemExit("no deals read from any source: " + json.dumps(status))
    allp = allp.fillna("")
    for c in ("qty", "price"):
        allp[c] = allp[c].astype(float)
    allp = allp.drop_duplicates(subset=["date", "exchange", "kind", "symbol", "scrip_code", "client", "side", "qty", "price"])
    allp.sort_values(["date", "exchange", "kind"]).to_csv(ledger_path, index=False)

    df = allp[allp["date"].isin([x.isoformat() for x in report_days])].copy()
    tags = df["client"].map(tag_client)
    df["group"] = [t[0] for t in tags]; df["type"] = [t[1] for t in tags]
    df["value_cr"] = df["qty"] * df["price"] / 1e7

    # same client buying and selling the same stock the same day = likely internal transfer
    key = ["date", "exchange", "symbol", "scrip_code", "client"]
    sides = df.groupby(key)["side"].transform(lambda x: x.nunique())
    df["transfer"] = sides > 1
    # also: a block deal where the same stock has a buy and sell by the same fund house on the same day
    df["house"] = df["client"].str.upper().str.extract(r"^([A-Z0-9&]+(?: [A-Z0-9&]+)?)", expand=False)
    hs = df[df["group"] == "DII"].groupby(["date", "symbol", "scrip_code", "house"])["side"].transform(lambda x: x.nunique())
    df.loc[hs.index, "transfer"] = df.loc[hs.index, "transfer"] | (hs > 1)

    def px(row, day):
        if row["exchange"] == "NSE":
            v = nse_px.get(day, {}).get(row["symbol"])
            if v is None and row["symbol"] in bse_sym.get(day, {}):
                v = bse_sym[day][row["symbol"]]
            return v
        v = bse_px.get(day, {}).get(str(row["scrip_code"]))
        return v

    rows = []
    for _, r in df.iterrows():
        d0 = dt.date.fromisoformat(r["date"])
        after = [x for x in sessions if x > d0]
        if r["exchange"] == "BSE" and not r["symbol"]:
            r["symbol"] = bse_names.get(str(r["scrip_code"]), "")
        c0 = px(r, d0) if d0 in sessions else None
        c1 = px(r, after[0]) if len(after) >= 1 else None
        c3 = px(r, after[2]) if len(after) >= 3 else None
        cl = px(r, sessions[-1])
        p = r["price"]
        pct = lambda c: None if c is None or not p else round((c - p) / p * 100, 2)
        rr = dict(r)
        rr.update({"close_deal_day": c0, "chg_deal_day_pct": pct(c0), "close_next_day": c1, "chg_next_day_pct": pct(c1),
                   "close_3_days": c3, "chg_3_days_pct": pct(c3), "last_close": cl, "last_close_date": sessions[-1].isoformat(),
                   "chg_since_pct": pct(cl)})
        m = rr["chg_since_pct"]
        rr["direction"] = "" if m is None else ("up" if m > 0.5 else ("down" if m < -0.5 else "flat"))
        rows.append(rr)
    res = pd.DataFrame(rows)
    tag = sessions[-1].isoformat()
    res.sort_values(["date", "group", "side", "value_cr"], ascending=[False, True, True, False]) \
       .to_csv(os.path.join(out, f"all-deals-{tag}.csv"), index=False)
    inst = res[res["group"].isin(["DII", "FII/FPI"])].copy()
    inst = inst.sort_values(["date", "value_cr"], ascending=[False, False])
    inst.to_csv(os.path.join(out, f"institutional-deals-{tag}.csv"), index=False)

    # ---- markdown report
    def fmt(r):
        q = r["qty"] / 1e5
        bits = [f"{r['date'][8:10]}/{r['date'][5:7]}", f"**{r['symbol'] or r['name']}** ({r['exchange']} {r['kind']})",
                f"{r['client']} [{r['group']}{', ' + r['type'] if r['type'] else ''}]",
                f"{q:,.2f} lakh @ ₹{r['price']:,.2f} = ₹{r['value_cr']:,.1f} cr"]
        mv = []
        if r["chg_deal_day_pct"] is not None and pd.notna(r["chg_deal_day_pct"]): mv.append(f"day close {r['chg_deal_day_pct']:+.1f}%")
        if r["chg_next_day_pct"] is not None and pd.notna(r["chg_next_day_pct"]): mv.append(f"next day {r['chg_next_day_pct']:+.1f}%")
        if r["chg_3_days_pct"] is not None and pd.notna(r["chg_3_days_pct"]): mv.append(f"3 days {r['chg_3_days_pct']:+.1f}%")
        if r["chg_since_pct"] is not None and pd.notna(r["chg_since_pct"]): mv.append(f"now ₹{r['last_close']:,.2f} ({r['chg_since_pct']:+.1f}%, {r['direction']})")
        return " | ".join(bits) + (" | " + ", ".join(mv) if mv else " | price n/a")
    L = [f"# Institutional bulk and block deals, {report_days[0]} to {tag}", "",
         f"Prices: closing prices from the NSE and BSE bhavcopies; last close {tag}. "
         "Moves are vs the deal price.", ""]
    real = inst[~inst["transfer"]]; tr = inst[inst["transfer"]]
    for title, part in (("Buys", real[real["side"] == "BUY"]), ("Sells", real[real["side"] == "SELL"]),
                        ("Same fund bought and sold (likely internal transfer)", tr)):
        L += [f"## {title} ({len(part)})", ""] + [f"- {fmt(r)}" for _, r in part.iterrows()] + [""]
    L += ["## Sources", ""] + [f"- {k}: {v}" for k, v in status.items()] + ["", "Information only, not investment advice."]
    md = "\n".join(L)
    open(os.path.join(out, f"report-{tag}.md"), "w").write(md)
    open(os.path.join(out, "latest-report.md"), "w").write(md)
    inst.to_csv(os.path.join(out, "latest-institutional-deals.csv"), index=False)
    summ = {"run_at_ist": now.strftime("%Y-%m-%d %H:%M"), "data_date": tag,
            "sessions": [x.isoformat() for x in report_days],
            "deals_by_date": res.groupby(["date", "exchange"]).size().reset_index().astype(str).values.tolist(),
            "deals_total": len(res), "institutional": len(inst), "institutional_transfers": int(inst["transfer"].sum()),
            "sources": status, "log_tail": LOG[-40:]}
    json.dump(summ, open(os.path.join(out, "latest-summary.json"), "w"), indent=1, default=str)
    print(md)

if __name__ == "__main__":
    main()
