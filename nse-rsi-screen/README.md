# India RSI screen (NSE + BSE-only stocks)

Rule: monthly RSI(14) > 60, weekly RSI(14) > 60, daily RSI(14) between 37 and 43
("near 40"). Stocks with daily RSI 35-37 or 43-45 are listed separately as near misses.
RSI = Wilder's 14-period RSI on closing prices (checked against the standard
ewm(alpha=1/14) formula). Weekly bars end Friday, monthly bars at month end; the
current unfinished week and month count as the latest bar, as on TradingView.

Universe: every stock in NSE's EQUITY_L.csv, plus every stock (instrument type STK)
in the latest BSE equity bhavcopy whose ISIN is not on NSE. Exchange column says NSE or BSE.
Skipped and counted: stocks with no Yahoo price data, no trade in 10 days, or under
15 months of history.

Prices: Yahoo Finance via yfinance (.NS / .BO tickers, split-adjusted closes).

## Run
    pip install yfinance pandas numpy requests
    python screen.py --out results            # defaults: --low 37 --high 43 --min 60
    python screen.py --out results --low 35 --high 45   # wider band

Outputs (named by the data date): rsi-screen-DATE.csv (matches, sorted by daily RSI
closest to 40), near-misses-DATE.csv, all-rsi-DATE.csv.gz (every stock's three RSIs),
summary-DATE.json, report-DATE.md, plus latest-* copies.

## Where it can run
This Claude cloud environment blocks NSE, BSE and Yahoo Finance, so screen.py cannot
fetch data here. It needs a machine with normal internet, e.g. GitHub Actions:
github-workflow.yml in this folder is the proposed workflow (not installed yet). A daily
5 PM IST run needs a scheduled trigger (GitHub cron on the default branch, or a
push/dispatch from a scheduled session) and then a post of latest-report.md.

Information only, not investment advice.
