#!/usr/bin/env bash
# Starts post.yml at the exact minute of every queued slot (all channels) and again 3 minutes later
# to confirm it went live, plus a sweep every 2 hours so the status board never goes stale.
# GitHub's own timer often skips runs for hours, so this does not depend on it. It covers the next
# 24 hours, then starts its own next run. The repo is public, so the waiting is free.
set -u
LIMIT_MIN=${LIMIT_MIN:-330}
if [ -z "${TIMES:-}" ]; then
  TIMES=$(python3 - <<'P'
import json, glob, datetime as dt
now = dt.datetime.now(dt.timezone.utc); horizon = now + dt.timedelta(hours=24)
ts = set()
for f in glob.glob("queue/*/post.json") + glob.glob("channels/*/queue/*/post.json"):
    try: d = json.load(open(f))
    except Exception: continue
    if d.get("hold") or not d.get("publish_at"): continue
    t = dt.datetime.fromisoformat(d["publish_at"]).astimezone(dt.timezone.utc)
    if now < t <= horizon: ts.update([t, t + dt.timedelta(minutes=3)])
t = now + dt.timedelta(minutes=2)
while t <= horizon: ts.add(t.replace(microsecond=0)); t += dt.timedelta(hours=2)
out = []
for x in sorted(ts):
    if out and (x - out[-1]).total_seconds() < 120: continue
    out.append(x)
print(" ".join(x.strftime("%Y-%m-%dT%H:%M:%SZ") for x in out))
P
)
fi
echo "Times (UTC): $TIMES"
end=$(( $(date +%s) + LIMIT_MIN*60 ))
fired=0
for s in $TIMES; do
  t=$(( $(date -d "$s" +%s) + 5 )); now=$(date +%s)
  if [ "$now" -ge "$t" ]; then echo "$s: already passed"; continue; fi
  if [ "$t" -gt "$end" ]; then echo "$s: after this job's limit; waiting it out, then the next job takes over"; sleep $(( end - $(date +%s) )); exit 0; fi
  echo "$s: waiting $(( (t-now)/60 )) min"; sleep $(( t-now ))
  for i in 1 2 3 4 5; do
    code=$(curl -s -o /tmp/out -w '%{http_code}' -X POST -H "Authorization: Bearer $GH_TOKEN" -H "Accept: application/vnd.github+json" \
      "https://api.github.com/repos/$REPO/actions/workflows/post.yml/dispatches" -d '{"ref":"main","inputs":{"mode":"post","channel":"all"}}')
    if [ "$code" = "204" ]; then echo "$s: started post.yml"; fired=1; break; fi
    echo "$s: refused ($code), retrying"; sleep 15
  done
done
if [ "$fired" = 1 ] && [ "${CHAIN:-yes}" = yes ]; then
  sleep 30
  code=$(curl -s -o /tmp/out -w '%{http_code}' -X POST -H "Authorization: Bearer $GH_TOKEN" -H "Accept: application/vnd.github+json" \
    "https://api.github.com/repos/$REPO/actions/workflows/slot-start.yml/dispatches" -d '{"ref":"main","inputs":{"times":""}}')
  echo "Next run started: $code"
fi
