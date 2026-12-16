# Institutional bulk and block deals report (NSE; BSE when reachable)

What: every NSE bulk and block deal for the last 6 sessions, clients tagged DII (mutual fund,
insurer, bank, pension/PF, domestic AIF) or FII/FPI (foreign funds, FPI/ODI desks, foreign PE/VC
holders) or Other (brokers, prop desks, individuals, companies). Same trade listed as both bulk
and block is counted once. For each stock/day/side: total value, average deal price, top clients,
and the price move vs the deal price: next day, 3 days, and latest close (up/down/flat at ±0.5%).

Sources (run on GitHub Actions; this Claude cloud network blocks NSE/BSE):
- NSE deals: www.nseindia.com/api/historicalOR/bulk-block-short-deals?...&csv=true (full list;
  the JSON form stops at 70 rows) plus nsearchives .../content/equities/bulk.csv and block.csv.
- Prices: NSE and BSE bhavcopies (closing prices).
- BSE deals: api.bseindia.com refuses GitHub's servers (Akamai "Access Denied"), so BSE-only
  deals are missing unless that changes.

Runs: branch claude/project-thread-15rmy3 (push-triggered workflow deals-report.yml) and the
weekday timer .github/workflows/deals-report-daily.yml on main, retried every 10 min from
6:40 PM to 8:00 PM IST; stops once latest-summary.json has complete_for_today true.

Public raw files (for scheduled Claude runs):
  https://raw.githubusercontent.com/nicnarendra/the7percentclub-autopost/claude/project-thread-15rmy3/deals-report/results/latest-report.md
  https://raw.githubusercontent.com/nicnarendra/the7percentclub-autopost/claude/project-thread-15rmy3/deals-report/results/latest-summary.json  (check data_date == today and complete_for_today)
  https://raw.githubusercontent.com/nicnarendra/the7percentclub-autopost/claude/project-thread-15rmy3/deals-report/results/latest-institutional-deals.csv

Information only, not investment advice.
