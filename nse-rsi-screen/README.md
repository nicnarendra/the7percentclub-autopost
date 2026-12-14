# India RSI screen (NSE + BSE-only stocks)

Rule: monthly RSI(14) > 60, weekly RSI(14) > 60, daily RSI(14) between 37 and 43
("near 40"). Daily RSI 35-37 or 43-45 is listed separately as near misses.
RSI = Wilder's 14-period RSI on closes (checked against the ewm(alpha=1/14) formula).
Weekly bars end Friday, monthly bars at month end; the current unfinished week and
month count as the latest bar, as on TradingView.

Universe: every stock in NSE's EQUITY_L.csv, plus every company share (ISIN starting
INE) in the latest BSE equity bhavcopy whose ISIN is not on NSE. Exchange column = NSE/BSE.
Skipped and counted: no price data, no trade in 10 days, under 15 months of history.

Prices: Yahoo Finance via yfinance for history (.NS; BSE by symbol.BO, scrip code .BO as
fallback). NSE stocks whose Yahoo history is cut short use the same ISIN's BSE history.
The latest sessions' closes come from the NSE and BSE bhavcopies (Yahoo lags a day or
more for Indian stocks), matched by ISIN. NSE's bhavcopy is published in the evening, so
a run before about 6 PM IST will mostly use the previous session's close.

## Run
    pip install yfinance pandas numpy requests
    python screen.py --out results            # defaults: --low 37 --high 43 --min 60
    python screen.py --out results --low 35 --high 45   # wider band
A full run takes about 25 minutes.

Outputs (named by data date): rsi-screen-DATE.csv (matches, closest to 40 first),
near-misses-DATE.csv, all-rsi-DATE.csv.gz (every stock's three RSIs), summary-DATE.json,
report-DATE.md, and latest-rsi-screen.csv, latest-near-misses.csv, latest-summary.json,
latest-report.md.

## Where it runs
This Claude cloud environment blocks NSE, BSE and Yahoo, so it runs on GitHub Actions in
nicnarendra/the7percentclub-autopost, branch claude/project-thread-3b0mfm, workflow
.github/workflows/nse-rsi-screen.yml. A push that changes nse-rsi-screen/run.txt (or
screen.py) starts a run; results are committed to nse-rsi-screen/results/ on that branch.
Public raw files (readable by scheduled Claude runs):
  https://raw.githubusercontent.com/nicnarendra/the7percentclub-autopost/claude/project-thread-3b0mfm/nse-rsi-screen/results/latest-report.md
  https://raw.githubusercontent.com/nicnarendra/the7percentclub-autopost/claude/project-thread-3b0mfm/nse-rsi-screen/results/latest-summary.json
  https://raw.githubusercontent.com/nicnarendra/the7percentclub-autopost/claude/project-thread-3b0mfm/nse-rsi-screen/results/latest-rsi-screen.csv
GitHub only runs timed (cron) workflows from the default branch, so a daily run needs a
small timer workflow on main, which is not installed (needs Narendra's yes).

Information only, not investment advice.
