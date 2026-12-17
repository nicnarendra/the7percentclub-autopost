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
        url = f"https://www.nseindia.com/api/historicalOR/bulk-block-short-deals?optionType={opt}&from={f}&to={t}&csv=true"
        try:
            r = get(s, url, {**hdr, "Accept": "text/csv,*/*"}, tries=3)
            open(os.path.join(debug, f"nse-{kind}-history.csv"), "wb").write(r.content)
            df = pd.read_csv(io.BytesIO(r.content), encoding="utf-8-sig", dtype=str)
            df.columns = [c.strip() for c in df.columns]
            n = norm_rows(df.to_dict("records"), "NSE", kind)
            deals += n
            status[f"nse_{kind}_history"] = f"ok {len(n)} rows, dates {sorted({x['date'] for x in n})}"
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
        for url in (f"https://api.bseindia.com/BseIndiaAPI/api/{kind.capitalize()}DealData_ng/w?DealType={kind.capitalize()}&sc_code=&FDate={f2}&TDate={t2}",):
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
        status[f"bse_{kind}"] = "; ".join(tried)
    return deals, status

# ---------------------------------------------------------------- prices
def nse_bhav(s, day):
    url = f"https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_{day:%Y%m%d}_F_0000.csv.zip"
    r = get(s, url, {"Referer": "https://www.nseindia.com/"}, tries=2)
    z = zipfile.ZipFile(io.BytesIO(r.content))
    df = pd.read_csv(z.open(z.namelist()[0]))
    df["pri"] = df["SctySrs"].astype(str).str.strip().map({"EQ": 3, "BE": 2, "SM": 2, "ST": 2, "BZ": 1, "SZ": 1}).fillna(0)
    df = df[df["pri"] > 0].sort_values("pri")      # EQ written last, so it wins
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

INDIAN_INS = INDIAN_AMC + [r"\bBAJAJ\b", r"\bMAX\b", r"STAR UNION", r"\bPNB\b", r"NEW INDIA", r"UNITED INDIA",
              r"ORIENTAL INSURANCE", r"NATIONAL INSURANCE", r"GO DIGIT", r"IFFCO", r"CHOLAMANDALAM", r"RELIANCE",
              r"SHRIRAM", r"INDIAFIRST", r"AGEAS FEDERAL", r"BHARTI AXA", r"\bAVIVA LIFE", r"GENERAL INSURANCE CORPORATION",
              r"LIFE INSURANCE CORPORATION OF INDIA", r"\bSTANDARD LIFE INSURANCE", r"\bTATA AIA\b", r"\bTATA AIG\b"]
FOREIGN_EXTRA = [r"\bPCC\b", r"\bVCC\b", r"\bLUX\b", r"RETIREMENT", r"\bGQG\b", r"WILLIAM BLAIR", r"NATIXIS",
                 r"EMERGING MARKETS?", r"GLOBAL OPPORTUNITIES", r"MASTER TRUST", r"GLOBAL EQUITY", r"AMERICAN FUNDS",
                 r"SMALLCAP WORLD", r"SHARE CLASS", r"GOVERNMENT PENSION FUND GLOBAL", r"PUBLIC EMPLOYEES",
                 r"\bSE\b", r"\bINTERNATIONAL FUNDS\b", r"\bFTIF\b", r"TEMPLETON", r"INVESTMENT UNIT TRUST",
                 r"L\.P\.?", r"U\.S\.", r"\bVCC\b", r"INVESTMENT AUTHORITY"]
# well-known foreign-domiciled PE/VC holders (their Indian stakes are held via FPI entities)
FOREIGN_PEVC = [r"PEAK XV", r"SEQUOIA", r"\bACCEL\b", r"\bSAIF\b", r"TIGER GLOBAL", r"SOFTBANK", r"\bSVF\b",
                r"WARBURG", r"\bKKR\b", r"BLACKSTONE", r"\bBCP\b", r"CARLYLE", r"\bTPG\b", r"BAIN CAPITAL",
                r"TEMASEK", r"QUALCOMM VENTURES", r"LIGHTSPEED", r"ELEVATION CAPITAL", r"STEADVIEW", r"INVESTCORP"]
PEVC_PAT = [r"VENTURES?\b", r"TOPCO", r"\bACCEL\b", r"\bSAIF\b", r"PEAK XV", r"SEQUOIA", r"TIGER GLOBAL", r"SOFTBANK",
            r"\bSVF\b", r"WARBURG", r"\bKKR\b", r"BLACKSTONE", r"\bBCP\b", r"CARLYLE", r"\bTPG\b", r"BAIN CAPITAL",
            r"ADVENT", r"TEMASEK", r"CHRYSCAPITAL", r"\bPARTNERS INDIA\b", r"PARTNERS INVESTMENTS"]
AIF_PAT = [r"\bAIF\b", r"ALTERNATIVE", r"VENTURE CAPITAL FUND", r"FUND[- ]+(?:I|II|III|IV|V|1|2|3)\b", r"\bSERIES\b",
           r"ABSOLUTE RETURN", r"ALPHA FUND", r"STRATEGIES FUND", r"OPPORTUNITIES FUND", r"GROWTH OE FUND",
           r"NEW INDIA FUND", r"\bSCHEME\b"]

def tag_client(name):
    """('DII'|'FII/FPI'|'Other', detail). Rule based; detail says which kind."""
    n = " " + re.sub(r"\s+", " ", str(name).upper().replace(",", " ")) + " "
    has = lambda pats: any(re.search(p, n) for p in pats)
    foreign = has(FII_PAT) or has(FOREIGN_EXTRA)
    if has(OTHER_PAT) and not re.search(r"MUTUAL\s*FUND|INSURANCE", n):
        return "Other", "broker/prop or individual"
    if re.search(r"MUTUAL\s*FUND|\bMF\b", n) and not re.search(r"AMERICAN FUNDS|SICAV|\bPLC\b|\bLLC\b", n):
        return "DII", "MF"
    if re.search(r"INSURANCE|ASSURANCE", n) and has(INDIAN_INS) and not re.search(r"AMERICAN FUNDS|PRUDENTIAL ASSURANCE COMPANY LIMITED", n):
        return "DII", "Insurer"
    if re.search(r"NPS TRUST|EMPLOYEES PROVIDENT FUND|\bEPFO\b|COAL MINES PROVIDENT", n):
        return "DII", "Pension/PF"
    if re.search(r"STATE BANK OF INDIA|BANK OF BARODA|PUNJAB NATIONAL BANK|CANARA BANK|\bHDFC BANK\b|ICICI BANK|AXIS BANK", n):
        return "DII", "Bank"
    if has(FOREIGN_PEVC) or (has(PEVC_PAT) and (foreign or "MAURITIUS" in n)):
        return "FII/FPI", "PE/VC investor"
    if foreign:
        return "FII/FPI", "foreign fund"
    if has(AIF_PAT) and re.search(r"FUND|TRUST", n):
        return "DII", "AIF (domestic fund)"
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
    allp = allp[allp["client"].str.strip().ne("") & allp["client"].ne("None")]
    for c in ("qty", "price"):
        allp[c] = allp[c].astype(float)
    allp = allp.drop_duplicates(subset=["date", "exchange", "kind", "symbol", "scrip_code", "client", "side", "qty", "price"])
    allp.sort_values(["date", "exchange", "kind"]).to_csv(ledger_path, index=False)

    df = allp[allp["date"].isin([x.isoformat() for x in report_days])].copy()
    k = ["date", "exchange", "symbol", "scrip_code", "client", "side", "qty", "price"]
    both = df.groupby(k)["kind"].transform("nunique") > 1
    df.loc[both & (df["kind"] == "block"), "kind"] = "block+bulk"
    df = df[~(both & (df["kind"] == "bulk"))]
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

    # ---- markdown report: one line per stock, date and side
    def short(c):
        c = re.sub(r"\b(COMPANY|LIMITED|LTD\.?|PRIVATE|PVT|INC|LLC)\b", "", str(c).upper())
        return re.sub(r"\s+", " ", c).strip(" -.,:")
    def pct(v):
        return "" if v is None or pd.isna(v) else f"{v:+.1f}%"
    def line(g):
        r0 = g.iloc[0]
        d = dt.date.fromisoformat(r0["date"]).strftime("%d %b")
        kinds = "/".join(sorted(set(g["kind"])))
        tot = g["value_cr"].sum()
        cl = g.assign(c=g["client"].map(short)).groupby("c")["value_cr"].sum().sort_values(ascending=False)
        names = ", ".join(f"{c} ₹{v:,.1f} cr" if v < 10 else f"{c} ₹{v:,.0f} cr" for c, v in cl.head(4).items())
        if len(cl) > 4:
            names += f" and {len(cl) - 4} more"
        groups = " + ".join(sorted(set(g["group"])))
        verb = "bought" if r0["side"] == "BUY" else "sold"
        avgp = (g["qty"] * g["price"]).sum() / g["qty"].sum()
        mv = []
        if pd.notna(r0["chg_next_day_pct"]): mv.append(f"next day {pct(r0['chg_next_day_pct'])}")
        if pd.notna(r0["chg_3_days_pct"]): mv.append(f"3 days {pct(r0['chg_3_days_pct'])}")
        if pd.notna(r0["last_close"]):
            ch = (r0["last_close"] - avgp) / avgp * 100
            dirn = "up" if ch > 0.5 else ("down" if ch < -0.5 else "flat")
            mv.append(f"now ₹{r0['last_close']:,.2f}, {ch:+.1f}% since deal ({dirn})")
        else:
            mv.append("price not found")
        tag = " Same fund house also on the other side, likely an internal transfer." if g["transfer"].any() else ""
        return (f"- **{r0['symbol'] or r0['name']}** ({r0['exchange']} {kinds}, {d}): {groups} {verb} " +
                (f"₹{tot:,.1f} cr" if tot < 10 else f"₹{tot:,.0f} cr") + f" at ₹{avgp:,.2f} ({names}). {'; '.join(mv)}.{tag}")
    L = [f"# Institutional bulk and block deals, {report_days[0]:%d %b} to {sessions[-1]:%d %b %Y}", "",
         f"Exchanges: NSE in full. BSE: {'included' if any(res['exchange'] == 'BSE') else 'not included (BSE refuses automated reads of its deal list)'}. "
         f"Price moves are closing prices from the NSE/BSE bhavcopies vs the deal price; last close {sessions[-1]:%d %b}.", ""]
    keys = ["date", "exchange", "symbol", "scrip_code", "side"]
    for title, side in (("Buys", "BUY"), ("Sells", "SELL")):
        part = inst[inst["side"] == side]
        grp = sorted(part.groupby(keys, dropna=False), key=lambda kv: (kv[0][0], kv[1]["value_cr"].sum()), reverse=True)
        L += [f"## {title} ({len(grp)} stock-days, {len(part)} deals)", ""] + [line(g) for _, g in grp] + [""]
    L += ["## Sources", ""] + [f"- {k}: {v}" for k, v in status.items()] + ["",
          "Full detail per deal: latest-institutional-deals.csv. Information only, not investment advice."]
    md = "\n".join(L)
    open(os.path.join(out, f"report-{tag}.md"), "w").write(md)
    open(os.path.join(out, "latest-report.md"), "w").write(md)
    inst.to_csv(os.path.join(out, "latest-institutional-deals.csv"), index=False)
    today_deals = bool(len(res[res["date"] == now.date().isoformat()]))
    summ = {"run_at_ist": now.strftime("%Y-%m-%d %H:%M"), "data_date": tag,
            "complete_for_today": tag == now.date().isoformat() and today_deals,
            "sessions": [x.isoformat() for x in report_days],
            "deals_by_date": res.groupby(["date", "exchange"]).size().reset_index().astype(str).values.tolist(),
            "deals_total": len(res), "institutional": len(inst), "institutional_transfers": int(inst["transfer"].sum()),
            "sources": status, "log_tail": LOG[-40:]}
    json.dump(summ, open(os.path.join(out, "latest-summary.json"), "w"), indent=1, default=str)
    print(md)

if __name__ == "__main__":
    main()
