#!/usr/bin/env python3
"""Daily RSI screen for Indian equities (NSE, plus BSE stocks not listed on NSE).

Rule: monthly RSI(14) > 60, weekly RSI(14) > 60, daily RSI(14) within a band
around 40 (default 37 to 43). RSI is Wilder's 14-period RSI on closing prices.
Weekly bars end on Friday, monthly bars at month end; the current, unfinished
week and month count as their latest bar (the way TradingView shows them).

Sources (free, no account):
  - NSE stock list: archives.nseindia.com EQUITY_L.csv (symbol, name, ISIN)
  - BSE stock list: BSE equity bhavcopy (scrip code, symbol, name, ISIN) for the
    latest trading day; BSE stocks whose ISIN is also on NSE are dropped
  - Prices: Yahoo Finance via the yfinance package (.NS and .BO tickers)

Usage:  python screen.py [--out DIR] [--low 37] [--high 43] [--limit N]
Writes into DIR: rsi-screen-YYYY-MM-DD.csv (matches), near-misses-YYYY-MM-DD.csv,
all-rsi-YYYY-MM-DD.csv.gz (every stock scanned), summary-YYYY-MM-DD.json,
report-YYYY-MM-DD.md, plus latest.* copies.
"""
import argparse, datetime as dt, gzip, io, json, os, shutil, sys, time
import numpy as np
import pandas as pd
import requests

UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
                    "(KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      "Accept": "*/*", "Accept-Language": "en-US,en;q=0.9"}
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))


def get(url, headers=None, tries=3, timeout=60):
    last = None
    for i in range(tries):
        try:
            r = requests.get(url, headers={**UA, **(headers or {})}, timeout=timeout)
            if r.status_code == 200 and r.content:
                return r
            last = f"HTTP {r.status_code}"
        except Exception as e:  # noqa
            last = repr(e)
        time.sleep(3 * (i + 1))
    raise RuntimeError(f"{url}: {last}")


def nse_list():
    for url in ("https://archives.nseindia.com/content/equities/EQUITY_L.csv",
                "https://nsearchives.nseindia.com/content/equities/EQUITY_L.csv"):
        try:
            df = pd.read_csv(io.BytesIO(get(url).content))
            df.columns = [c.strip().upper() for c in df.columns]
            out = pd.DataFrame({
                "exchange": "NSE",
                "symbol": df["SYMBOL"].str.strip(),
                "name": df["NAME OF COMPANY"].str.strip(),
                "isin": df["ISIN NUMBER"].str.strip(),
                "series": df["SERIES"].str.strip(),
            })
            out["ticker"] = out["symbol"] + ".NS"
            return out
        except Exception as e:  # noqa
            print("NSE list source failed:", e, file=sys.stderr)
    raise RuntimeError("could not load the NSE stock list")


def bse_list(today):
    hdr = {"Referer": "https://www.bseindia.com/"}
    for back in range(0, 10):
        d = today - dt.timedelta(days=back)
        if d.weekday() >= 5:
            continue
        url = ("https://www.bseindia.com/download/BhavCopy/Equity/"
               f"BhavCopy_BSE_CM_0_0_0_{d:%Y%m%d}_F_0000.CSV")
        try:
            df = pd.read_csv(io.BytesIO(get(url, hdr, tries=2).content))
        except Exception as e:  # noqa
            print("BSE bhavcopy", d, "not available:", e, file=sys.stderr)
            continue
        df.columns = [c.strip() for c in df.columns]
        if "FinInstrmTp" in df.columns:
            df = df[df["FinInstrmTp"].astype(str).str.strip() == "STK"]
        df = df[df["ISIN"].astype(str).str.strip().str.startswith("INE")]  # company shares only (no bonds, ETFs, funds)
        out = pd.DataFrame({
            "exchange": "BSE",
            "symbol": df["TckrSymb"].astype(str).str.strip(),
            "name": df["FinInstrmNm"].astype(str).str.strip(),
            "isin": df["ISIN"].astype(str).str.strip(),
            "series": df["SctySrs"].astype(str).str.strip(),
            "code": df["FinInstrmId"].astype(str).str.strip(),
        })
        out["ticker"] = out["symbol"] + ".BO"
        out["alt"] = out["code"] + ".BO"
        print(f"BSE list from bhavcopy of {d}: {len(out)} stocks", file=sys.stderr)
        return out.drop(columns="code"), str(d)
    raise RuntimeError("could not load a BSE bhavcopy for the last 10 days")


def bhav_closes(day):
    """{isin: close} from NSE and BSE bhavcopies of one trading day (unadjusted closes)."""
    out = {}
    try:
        import zipfile
        url = ("https://nsearchives.nseindia.com/content/cm/"
               f"BhavCopy_NSE_CM_0_0_0_{day:%Y%m%d}_F_0000.csv.zip")
        z = zipfile.ZipFile(io.BytesIO(get(url, {"Referer": "https://www.nseindia.com/"}, tries=2).content))
        df = pd.read_csv(z.open(z.namelist()[0]))
        df.columns = [c.strip() for c in df.columns]
        out.update({("NSE", i.strip()): float(c) for i, c in zip(df["ISIN"].astype(str), df["ClsPric"])})
    except Exception as e:  # noqa
        print("NSE bhavcopy", day, "not available:", e, file=sys.stderr)
    try:
        url = ("https://www.bseindia.com/download/BhavCopy/Equity/"
               f"BhavCopy_BSE_CM_0_0_0_{day:%Y%m%d}_F_0000.CSV")
        df = pd.read_csv(io.BytesIO(get(url, {"Referer": "https://www.bseindia.com/"}, tries=2).content))
        df.columns = [c.strip() for c in df.columns]
        out.update({("BSE", i.strip()): float(c) for i, c in zip(df["ISIN"].astype(str), df["ClsPric"])})
    except Exception as e:  # noqa
        print("BSE bhavcopy", day, "not available:", e, file=sys.stderr)
    return out


def rsi_last(close, n=14):
    """Wilder RSI of the last bar; NaN if fewer than n+1 closes."""
    c = close.dropna().to_numpy(dtype=float)
    if len(c) < n + 1:
        return np.nan
    d = np.diff(c)
    up, dn = np.clip(d, 0, None), np.clip(-d, 0, None)
    au, ad = up[:n].mean(), dn[:n].mean()
    for u, w in zip(up[n:], dn[n:]):
        au = (au * (n - 1) + u) / n
        ad = (ad * (n - 1) + w) / n
    if ad == 0:
        return 100.0 if au > 0 else 50.0
    return 100 - 100 / (1 + au / ad)


def three_rsi(s):
    s = s.dropna()
    s = s[s > 0]
    if s.empty:
        return None
    wk = s.resample("W-FRI").last().dropna()
    mo = s.resample("ME").last().dropna()
    return rsi_last(s), rsi_last(wk), rsi_last(mo), float(s.iloc[-1]), s.index[-1].date(), len(mo)


def _closes(data, t):
    s = data[t]["Close"] if isinstance(data.columns, pd.MultiIndex) else data["Close"]
    s = s.dropna()
    s.index = pd.to_datetime(s.index).tz_localize(None).normalize()
    return s[~s.index.duplicated(keep="last")]


def _batch(tickers, chunk, pause):
    """Full daily history per ticker; recent bars fetched separately because
    Yahoo's long-range daily series often lacks the latest session."""
    import yfinance as yf
    out = {}
    tomorrow = (dt.datetime.now(IST).date() + dt.timedelta(days=1)).isoformat()
    for i in range(0, len(tickers), chunk):
        part = tickers[i:i + chunk]
        got = {}
        for kw in ({"start": "1995-01-01", "end": tomorrow},):
            for attempt in range(3):
                try:
                    data = yf.download(part, interval="1d", auto_adjust=False, group_by="ticker",
                                       threads=True, progress=False, **kw)
                    break
                except Exception as e:  # noqa
                    print("download error, retrying:", e, file=sys.stderr)
                    time.sleep(10 * (attempt + 1))
            else:
                continue
            for t in part:
                try:
                    s = _closes(data, t)
                except Exception:  # noqa
                    continue
                if s.empty:
                    continue
                got[t] = s.combine_first(got[t]) if t in got else s
            time.sleep(pause)
        for t, s in got.items():
            out[t] = s
        print(f"  {min(i + chunk, len(tickers))}/{len(tickers)} downloaded, {len(out)} with data",
              file=sys.stderr, flush=True)
    return out


def download(cands, chunk=100, pause=3.0):
    """cands: {key: [ticker, alternative ticker, ...]} -> ({key: rsi tuple}, {key: ticker used}, [failed keys])"""
    res, used = {}, {}
    todo = dict(cands)
    level = 0
    while todo:
        tick = {k: v[level] for k, v in todo.items() if len(v) > level}
        if not tick:
            break
        series = _batch(sorted(set(tick.values())), chunk, pause)
        for k, t in tick.items():
            if t in series and not series[t].empty:
                res[k], used[k] = series[t], t
                todo.pop(k)
        level += 1
    return res, used, sorted(todo)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "results"))
    ap.add_argument("--low", type=float, default=37.0)
    ap.add_argument("--high", type=float, default=43.0)
    ap.add_argument("--near", type=float, default=2.0, help="width of the near-miss zone outside the band")
    ap.add_argument("--min", dest="minrsi", type=float, default=60.0)
    ap.add_argument("--stale-days", type=int, default=10, help="skip stocks with no trade in this many days")
    ap.add_argument("--limit", type=int, default=0, help="test mode: only the first N stocks of each list")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)

    now = dt.datetime.now(IST)
    nse = nse_list()
    bse_all, bse_day = bse_list(now.date())
    nse_isins = set(nse["isin"])
    bse = bse_all[~bse_all["isin"].isin(nse_isins)].copy()
    if a.limit:
        nse, bse = nse.head(a.limit), bse.head(a.limit)
    uni = pd.concat([nse, bse], ignore_index=True)
    print(f"Universe: {len(nse)} NSE + {len(bse)} BSE-only = {len(uni)}", file=sys.stderr)

    if "alt" not in uni:
        uni["alt"] = None
    uni = uni.reset_index(drop=True)
    cands = {i: [t for t in (r.ticker, r.alt) if isinstance(t, str) and t] for i, r in uni.iterrows()}
    res, used, failed_keys = download(cands)
    failed = [uni.at[k, "ticker"] for k in failed_keys]

    # Yahoo's NSE history is cut short for some old stocks: use the same company's
    # BSE history (same ISIN) when it is longer. Latest closes still come from NSE.
    bse_by_isin = {r.isin: [r.ticker, r.alt] for r in bse_all.itertuples()}
    shortk = {k: bse_by_isin[uni.at[k, "isin"]] for k, sr in res.items()
              if uni.at[k, "exchange"] == "NSE" and uni.at[k, "isin"] in bse_by_isin
              and (sr.index[-1] - sr.index[0]).days < 470}
    if shortk:
        print(f"{len(shortk)} NSE stocks with short Yahoo history: trying their BSE history", file=sys.stderr)
        alt, _, _ = download(shortk)
        better = 0
        for k, sr in alt.items():
            cur = res[k]
            if sr.index[0] < cur.index[0] - pd.Timedelta(days=60):
                res[k] = pd.concat([sr[sr.index < cur.index[0]], cur]).sort_index()
                better += 1
        print(f"  longer history found for {better}", file=sys.stderr)

    # Yahoo often lacks the latest sessions for Indian stocks: add them from the
    # exchanges' own bhavcopies (matched by ISIN) for any trading day it misses.
    days = sorted(d for d in (now.date() - dt.timedelta(days=b) for b in range(0, 8)) if d.weekday() < 5)
    topped = 0
    for day in days:
        closes = bhav_closes(day)
        if not closes:
            continue
        ts = pd.Timestamp(day)
        for k, sr in list(res.items()):
            c = closes.get((uni.at[k, "exchange"], uni.at[k, "isin"]))
            if c is None or c <= 0 or ts in sr.index:
                continue
            prev = sr[sr.index < ts]
            if len(prev) and not (0.6 < c / prev.iloc[-1] < 1.6):
                continue  # likely a split or bonus not yet in Yahoo's adjusted history
            res[k] = pd.concat([sr, pd.Series([c], index=[ts])]).sort_index()
            topped += 1
    print(f"Added {topped} latest-session closes from bhavcopies for {days}", file=sys.stderr)
    # compact price state so a later step can add a close and recompute (last 400 daily closes,
    # full month-end and Friday closes)
    st = []
    for k, sr in res.items():
        sr = sr.dropna(); sr = sr[sr > 0]
        if sr.empty:
            continue
        key = f"{uni.at[k, 'exchange']}:{uni.at[k, 'symbol']}"
        for kind, ser in (("D", sr.iloc[-400:]), ("W", sr.resample("W-FRI").last().dropna().iloc[-400:]),
                          ("M", sr.resample("ME").last().dropna())):
            st.append(pd.DataFrame({"key": key, "kind": kind, "date": ser.index.strftime("%Y-%m-%d"),
                                    "close": ser.round(4).values}))
    if st:
        pd.concat(st).to_csv(os.path.join(a.out, "..", "prices-state.csv.gz"), index=False, compression="gzip")
    res = {k: three_rsi(sr) for k, sr in res.items()}
    res = {k: v for k, v in res.items() if v}
    rows = []
    for i, r in uni.iterrows():
        v = res.get(i)
        if not v:
            continue
        d, w, m, close, last, months = v
        rows.append({**r.drop(labels=["alt"]).to_dict(), "ticker": used[i], "monthly_rsi": m,
                     "weekly_rsi": w, "daily_rsi": d, "close": close, "last_date": last, "months": months})
    allr = pd.DataFrame(rows)
    data_date = allr["last_date"].max()
    stale = allr["last_date"] < (data_date - dt.timedelta(days=a.stale_days))
    short = allr[["monthly_rsi", "weekly_rsi", "daily_rsi"]].isna().any(axis=1)
    ok = allr[~stale & ~short].copy()

    strong = (ok["monthly_rsi"] > a.minrsi) & (ok["weekly_rsi"] > a.minrsi)
    inband = ok["daily_rsi"].between(a.low, a.high)
    nearz = (ok["daily_rsi"].between(a.low - a.near, a.high + a.near)) & ~inband
    cols = ["exchange", "symbol", "name", "isin", "monthly_rsi", "weekly_rsi", "daily_rsi", "close", "last_date"]

    def tidy(df):
        df = df.assign(dist=(df["daily_rsi"] - 40).abs()).sort_values(["dist", "symbol"])[cols].copy()
        for c in ("monthly_rsi", "weekly_rsi", "daily_rsi"):
            df[c] = df[c].round(1)
        df["close"] = df["close"].round(2)
        return df

    hits, near = tidy(ok[strong & inband]), tidy(ok[strong & nearz])
    tag = str(data_date)
    hits.to_csv(os.path.join(a.out, f"rsi-screen-{tag}.csv"), index=False)
    near.to_csv(os.path.join(a.out, f"near-misses-{tag}.csv"), index=False)
    with gzip.open(os.path.join(a.out, f"all-rsi-{tag}.csv.gz"), "wt") as f:
        allr[cols + ["series", "ticker", "months"]].round(2).to_csv(f, index=False)

    summary = {
        "run_at_ist": now.strftime("%Y-%m-%d %H:%M"), "data_date": tag, "bse_bhavcopy_date": bse_day,
        "rule": f"monthly RSI>{a.minrsi:g}, weekly RSI>{a.minrsi:g}, daily RSI {a.low:g}-{a.high:g} (RSI 14, Wilder)",
        "universe_nse": int(len(nse)), "universe_bse_only": int(len(bse)),
        "scanned_ok": int(len(ok)), "no_price_data": len(failed),
        "skipped_stale": int(stale.sum()), "skipped_short_history": int((short & ~stale).sum()),
        "passing_monthly_weekly": int(strong.sum()), "matches": int(len(hits)), "near_misses": int(len(near)),
        "stocks_on_data_date": int((allr["last_date"] == data_date).sum()),
        "failed_tickers": failed,
    }
    with open(os.path.join(a.out, f"summary-{tag}.json"), "w") as f:
        json.dump(summary, f, indent=1)

    def md(df):
        if df.empty:
            return "_none_\n"
        s = "| # | Exch | Symbol | Name | Monthly | Weekly | Daily |\n|---|---|---|---|---|---|---|\n"
        for i, r in enumerate(df.itertuples(), 1):
            s += f"| {i} | {r.exchange} | {r.symbol} | {r.name[:40]} | {r.monthly_rsi:.1f} | {r.weekly_rsi:.1f} | {r.daily_rsi:.1f} |\n"
        return s
    rep = (f"# RSI screen, data of {tag}\n\n{summary['rule']}\n\n"
           f"Scanned {len(ok)} stocks ({len(nse)} NSE + {len(bse)} BSE-only listed; "
           f"{len(failed)} without price data, {summary['skipped_stale']} not traded recently, "
           f"{summary['skipped_short_history']} too new for a monthly RSI).\n\n"
           f"## Matches ({len(hits)})\n\n{md(hits)}\n"
           f"## Just outside the band (daily RSI {a.low - a.near:g}-{a.low:g} or {a.high:g}-{a.high + a.near:g}) ({len(near)})\n\n{md(near)}\n"
           "Information only, not investment advice.\n")
    with open(os.path.join(a.out, f"report-{tag}.md"), "w") as f:
        f.write(rep)
    for name in ("rsi-screen", "near-misses", "summary", "report"):
        ext = {"summary": "json", "report": "md"}.get(name, "csv")
        shutil.copy(os.path.join(a.out, f"{name}-{tag}.{ext}"), os.path.join(a.out, f"latest-{name}.{ext}"))
    print(rep)


if __name__ == "__main__":
    main()
