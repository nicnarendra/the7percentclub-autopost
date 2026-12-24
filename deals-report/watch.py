#!/usr/bin/env python3
"""Same-day NSE deal reports on a clock, run by the GitHub workflow deals-report-daily.yml on main.

Three outputs each trading day (IST), all in deals-report/results/ on this branch:
  ~9:01 AM  block deals from the 8:45-9:00 AM window     -> latest-block-morning.md / .json
  ~3:00 PM  block deals from both windows, price now     -> latest-block-day.md / .json
  ~6:40 PM  full bulk + block report (deals.py)          -> latest-report.md / latest-summary.json
Dated copies (block-morning-YYYY-MM-DD.md, block-day-YYYY-MM-DD.md) are written too.

GitHub rarely starts this repo's timed runs, so the workflow starts on many triggers. This script
sleeps until the next report that is due today, makes it, and before its job time runs out starts
a new run of the workflow to carry on. It stops after the evening report, on weekends and on NSE
trading holidays. Information only, not investment advice.
"""
import argparse, datetime as dt, json, os, subprocess, sys, time
import requests

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import deals  # noqa: E402  (tag_client, UA, IST, nse_session)

IST = deals.IST
OUT = os.environ.get("DEALS_OUT", "deals-report/results")
MORNING_AT, AFTERNOON_AT, EVENING_FROM, EVENING_UNTIL = "09:00", "15:00", "18:25", "23:30"


def now():
    return dt.datetime.now(IST)


def log(*a):
    print(now().strftime("%H:%M:%S"), *a, flush=True)


def at(day, hhmm):
    h, m = map(int, hhmm.split(":"))
    return dt.datetime.combine(day, dt.time(h, m), IST)


def read_json(name):
    try:
        return json.load(open(os.path.join(OUT, name)))
    except Exception:
        return {}


def done_today(kind, day):
    d = day.isoformat()
    if kind == "evening":
        s = read_json("latest-summary.json")
        return s.get("data_date") == d and bool(s.get("complete_for_today"))
    return read_json(f"latest-block-{kind}.json").get("data_date") == d


def git_save(msg):
    subprocess.run(["git", "add", OUT], check=False)
    if subprocess.run(["git", "diff", "--cached", "--quiet"]).returncode == 0:
        return
    subprocess.run(["git", "commit", "-q", "-m", msg], check=False)
    br = os.environ.get("REPORT_BRANCH", "claude/project-thread-15rmy3")
    for i in range(4):
        subprocess.run(["git", "pull", "--rebase", "-q", "origin", br], check=False)
        if subprocess.run(["git", "push", "-q", "origin", f"HEAD:{br}"]).returncode == 0:
            log("saved:", msg); return
        time.sleep(5 + 5 * i)
    log("push failed:", msg)


# ------------------------------------------------------------------ NSE reads
def nse_json(s, url, ref="https://www.nseindia.com/market-data/block-deal-watch"):
    h = {**deals.UA, "Referer": ref, "Accept": "application/json, text/plain, */*"}
    for i in range(3):
        try:
            r = s.get(url, headers=h, timeout=30)
            if r.status_code == 200 and r.content.strip().startswith((b"{", b"[")):
                return r.json()
            log("NSE", url, "HTTP", r.status_code)
        except Exception as e:
            log("NSE", url, repr(e)[:150])
        time.sleep(3 + 4 * i)
        if i == 1:
            s = deals.nse_session()
    return None


def trading_holiday(s, day):
    j = nse_json(s, "https://www.nseindia.com/api/holiday-master?type=trading",
                 ref="https://www.nseindia.com/resources/exchange-communication-holidays") or {}
    for h in j.get("CM", []):
        try:
            if dt.datetime.strptime(h["tradingDate"], "%d-%b-%Y").date() == day:
                return h.get("description") or "holiday"
        except Exception:
            pass
    return None


def block_trades(s, day):
    """Today's block trades from NSE's live block deal watch: list of dicts."""
    j = nse_json(s, "https://www.nseindia.com/api/block-deal") or {}
    rows = []
    for x in j.get("data", []) or []:
        try:
            t = dt.datetime.strptime(x["lastUpdateTime"], "%d-%b-%Y %H:%M:%S")
        except Exception:
            continue
        if t.date() != day:
            continue
        rows.append({"session": x.get("session", ""), "symbol": x["symbol"], "price": float(x["lastPrice"]),
                     "prev_close": float(x["previousClose"] or 0) or None, "qty": float(x["totalTradedVolume"]),
                     "value_cr": float(x["totalTradedValue"]) / 1e7, "time": t.strftime("%H:%M")})
    return rows, j.get("timestamp", "")


def block_names(s, day):
    """Buyer/seller names, when NSE has published them (usually only after the close)."""
    j = nse_json(s, "https://www.nseindia.com/api/snapshot-capital-market-largedeal",
                 ref="https://www.nseindia.com/market-data/large-deals") or {}
    out = {}
    for x in j.get("BLOCK_DEALS_DATA", []) or []:
        try:
            if dt.datetime.strptime(x["date"], "%d-%b-%Y").date() != day:
                continue
            out.setdefault(x["symbol"], []).append(
                {"client": x["clientName"], "side": str(x["buySell"]).upper(),
                 "qty": float(x["qty"]), "price": float(x["watp"])})
        except Exception:
            pass
    return out


def live_prices(symbols):
    """Current NSE price per symbol from Yahoo's chart feed (NSE's own quote API refuses GitHub)."""
    px = {}
    s = requests.Session()
    for sym in symbols:
        for host in ("query1", "query2"):
            try:
                y = sym.replace("&", "%26")
                r = s.get(f"https://{host}.finance.yahoo.com/v8/finance/chart/{y}.NS?range=1d&interval=1m",
                          headers=deals.UA, timeout=20)
                m = r.json()["chart"]["result"][0]["meta"]
                px[sym] = (float(m["regularMarketPrice"]),
                           dt.datetime.fromtimestamp(m["regularMarketTime"], IST).strftime("%H:%M"))
                break
            except Exception as e:
                log("price", sym, host, repr(e)[:100])
        time.sleep(0.5)
    return px


# ------------------------------------------------------------------ block reports
def money(v):
    return f"₹{v:,.1f} cr" if v < 10 else f"₹{v:,.0f} cr"


def who(names):
    """'DII X ₹a cr; FII/FPI Y ₹b cr' for one side."""
    parts = []
    for n in names:
        g, _ = deals.tag_client(n["client"])
        parts.append(f"{deals_short(n['client'])} ({g}) {money(n['qty'] * n['price'] / 1e7)}")
    return ", ".join(parts)


def deals_short(c):
    import re
    c = re.sub(r"\b(COMPANY|LIMITED|LTD\.?|PRIVATE|PVT|INC|LLC)\b", "", str(c).upper())
    return re.sub(r"\s+", " ", c).strip(" -.,:")


def block_report(kind, day, trades, names, prices, stamp):
    win = "8:45 to 9:00 AM window" if kind == "morning" else "both windows (8:45 to 9:00 AM and 2:05 to 2:20 PM)"
    title = f"# NSE block deals, {day:%d %b %Y}, {win}"
    L = [title, ""]
    if not trades:
        L += [f"No block deals on NSE in the {win} today (NSE block deal watch, {stamp}).", ""]
    else:
        tot = sum(t["value_cr"] for t in trades)
        L += [f"{len(trades)} block trades worth {money(tot)} (NSE block deal watch, {stamp}).", ""]
        for t in sorted(trades, key=lambda x: -x["value_cr"]):
            sess = "morning" if "1" in t["session"] else "afternoon"
            line = f"- **{t['symbol']}** ({sess} window, {t['time']}): {money(t['value_cr'])}, {t['qty']:,.0f} shares at ₹{t['price']:,.2f}"
            if t["prev_close"]:
                line += f", {(t['price'] - t['prev_close']) / t['prev_close'] * 100:+.1f}% vs previous close ₹{t['prev_close']:,.2f}"
            if t["symbol"] in prices:
                p, when = prices[t["symbol"]]
                ch = (p - t["price"]) / t["price"] * 100
                dirn = "up" if ch > 0.5 else ("down" if ch < -0.5 else "flat")
                line += f". Now ₹{p:,.2f} at {when}, {ch:+.1f}% since the deal ({dirn})"
            elif kind == "day":
                line += ". Current price not found"
            nm = names.get(t["symbol"])
            if nm:
                b = [n for n in nm if n["side"].startswith("B")]
                s_ = [n for n in nm if n["side"].startswith("S")]
                if b: line += f". Bought by {who(b)}"
                if s_: line += f". Sold by {who(s_)}"
                fw = lambda n: deals_short(n["client"]).split(" ")[0]
                if b and s_ and {fw(n) for n in b} & {fw(n) for n in s_}:
                    line += ". Same group on both sides, likely an internal transfer"
            L.append(line + ".")
        L.append("")
        if not names:
            L += ["Buyer and seller names: NSE publishes them only after the market closes, so they are in the "
                  "evening report (latest-report.md), tagged DII or FII/FPI.", ""]
    if kind == "morning":
        L += ["The market opens at 9:15 AM, so the move shown is the deal price against the previous close.", ""]
    L += ["Information only, not investment advice."]
    return "\n".join(L)


def run_block(kind, day):
    s = deals.nse_session()
    trades, stamp = block_trades(s, day)
    if kind == "morning":
        trades = [t for t in trades if "1" in t["session"] or t["time"] <= "09:05"]
        while not trades and at(day, "08:59") < now() < at(day, "09:05"):   # give NSE a few minutes to show the window
            time.sleep(30)
            trades, stamp = block_trades(s, day)
            trades = [t for t in trades if "1" in t["session"] or t["time"] <= "09:05"]
    names = block_names(s, day)
    prices = live_prices(sorted({t["symbol"] for t in trades})) if (kind == "day" and trades) else {}
    md = block_report(kind, day, trades, names, prices, stamp)
    n = now()
    summ = {"run_at_ist": n.strftime("%Y-%m-%d %H:%M"), "data_date": day.isoformat(), "report": kind,
            "trades": len(trades), "value_cr": round(sum(t["value_cr"] for t in trades), 2),
            "names_published": bool(names), "prices_found": len(prices), "nse_stamp": stamp, "rows": trades}
    os.makedirs(OUT, exist_ok=True)
    open(os.path.join(OUT, f"block-{kind}-{day}.md"), "w").write(md)
    open(os.path.join(OUT, f"latest-block-{kind}.md"), "w").write(md)
    json.dump(summ, open(os.path.join(OUT, f"latest-block-{kind}.json"), "w"), indent=1)
    print(md)
    git_save(f"Block deals {kind} {day}")


def run_evening(day):
    r = subprocess.run([sys.executable, "deals-report/deals.py", "--out", OUT])
    if r.returncode == 0 and done_today("evening", day):
        git_save(f"Deals report {day}")
        return True
    log("evening: NSE files for today not complete yet")
    subprocess.run(["git", "checkout", "--", OUT], check=False)
    subprocess.run(["git", "clean", "-fdq", OUT], check=False)
    return False


# ------------------------------------------------------------------ the clock
def dispatch_next():
    repo, tok = os.environ.get("GITHUB_REPOSITORY"), os.environ.get("GITHUB_TOKEN")
    wf = os.environ.get("WORKFLOW_FILE", "deals-report-daily.yml")
    if not (repo and tok):
        log("no token, not starting a next run"); return
    r = requests.post(f"https://api.github.com/repos/{repo}/actions/workflows/{wf}/dispatches",
                      headers={"Authorization": f"Bearer {tok}", "Accept": "application/vnd.github+json"},
                      json={"ref": "main", "inputs": {"carry_on": "1"}}, timeout=30)
    log("started next run:", r.status_code, r.text[:200])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--budget-min", type=float, default=340)
    ap.add_argument("--only", choices=["morning", "day", "evening"], help="make one report now and stop")
    ap.add_argument("--date", default="", help="with --only morning/day: the trading day (for tests)")
    a = ap.parse_args()
    t0 = time.time(); deadline = t0 + a.budget_min * 60
    day = dt.date.fromisoformat(a.date) if a.date else now().date()
    if a.only:
        (run_evening(day) if a.only == "evening" else run_block(a.only, day)); return
    if day.weekday() >= 5:
        log("weekend, nothing to do"); return
    hol = trading_holiday(deals.nse_session(), day)
    if hol:
        log("NSE trading holiday:", hol); return

    while True:
        n = now()
        todo = [k for k in ("morning", "day", "evening") if not done_today(k, day)]
        if not todo:
            log("all of today's reports are saved"); return
        k = todo[0]
        start = at(day, {"morning": MORNING_AT, "day": AFTERNOON_AT, "evening": EVENING_FROM}[k])
        if k == "evening" and n > at(day, EVENING_UNTIL):
            log("evening report not complete by", EVENING_UNTIL, "- giving up for today"); return
        wait = (start - n).total_seconds()
        left = deadline - time.time()
        if wait > 0:
            if wait > left - 60:
                if k == "morning" and wait > a.budget_min * 60:
                    # overnight: a later start (posting runs at 5:30-8:30 AM) will pick the morning up
                    log(f"morning report is {wait/3600:.1f} h away, beyond one run; stopping"); return
                log(f"next report ({k}) is after this run's time; sleeping {max(0, left - 90)/60:.0f} min, then handing over")
                time.sleep(max(0, left - 90)); dispatch_next(); return
            log(f"sleeping {wait/60:.1f} min until the {k} report")
            time.sleep(wait + 20)   # 20 s after the window closes, so NSE has the last trades
            continue
        if left < 300:
            dispatch_next(); return
        if k == "morning" and n > at(day, AFTERNOON_AT):
            # far too late for a morning note; the 3 PM report covers both windows
            json.dump({"data_date": day.isoformat(), "report": "morning", "skipped": "run started after 3 PM"},
                      open(os.path.join(OUT, "latest-block-morning.json"), "w"))
            continue
        if k == "evening":
            if not run_evening(day):
                time.sleep(min(300, max(0, deadline - time.time() - 120)))
            continue
        run_block(k, day)


if __name__ == "__main__":
    main()
