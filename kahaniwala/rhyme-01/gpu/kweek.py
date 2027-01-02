# kweek: run Kaggle jobs k1 k2 k3 (see kjob.py) as soon as the weekly GPU quota allows, without anyone watching.
# Called by .github/workflows/kahani-week-gpu.yml in a chain of jobs; each call works for up to MAXH hours, keeps state in week-state.json.
import json, os, subprocess, sys, time
G = "kahaniwala/rhyme-01/gpu/"; ST = G + "week-state.json"; BR = "claude/project-thread-mwqnmy"
JOBS = open(G + "week.txt").read().split()[1:] or ["k1", "k2", "k3"]
U = os.environ["KAGGLE_USERNAME"].strip(); T0 = time.time(); MAXH = float(os.environ.get("MAXH", "5.5"))
def sh(c):
    r = subprocess.run(c, shell=True, capture_output=True, text=True); return r.returncode, (r.stdout + r.stderr).strip()
def log(*a): print(time.strftime("%H:%M:%S"), *a, flush=True)
def load():
    try: return json.load(open(ST))
    except Exception: return {j: "new" for j in JOBS}
def save(S, msg):
    json.dump(S, open(ST, "w"), indent=1)
    sh('git config user.name "7club-autopost"; git config user.email "actions@users.noreply.github.com"')
    sh(f"git add -f --sparse {G} 2>/dev/null || git add -f {G}; git commit -q -m '{msg}'")
    for i in range(12):
        rc, o = sh(f"git pull -q --rebase -X theirs origin {BR} && git push -q origin HEAD:{BR}")
        if rc == 0: return
        log("push retry", o[-300:]); time.sleep(20)
def push(j):
    d = f"/tmp/k_{j}"; os.makedirs(d, exist_ok=True); sh(f"cp {G}{j}.py {d}/run.py")
    json.dump({"id": f"{U}/kw-rhyme-{j}", "title": f"kw-rhyme-{j}", "code_file": "run.py", "language": "python", "kernel_type": "script",
               "is_private": True, "enable_gpu": True, "enable_internet": True, "machine_shape": "NvidiaTeslaT4",
               "dataset_sources": [], "competition_sources": [], "kernel_sources": []}, open(f"{d}/kernel-metadata.json", "w"))
    rc, o = sh(f"kaggle kernels push -p {d} --accelerator NvidiaTeslaT4"); log("push", j, o[-200:])
    if "error" in o.lower() or rc: return False, o
    time.sleep(30); s = status(j); log("status", j, s); return ("RUNNING" in s or "QUEUED" in s or "COMPLETE" in s), s
def status(j): return sh(f"kaggle kernels status {U}/kw-rhyme-{j}")[1].splitlines()[-1] if True else ""
def fetch(j):
    sh("rm -rf /tmp/o; mkdir -p /tmp/o"); rc, o = sh(f"kaggle kernels output {U}/kw-rhyme-{j} -p /tmp/o --force"); log("output", j, rc, o[-300:])
    D = f"{G}out-{j}"; os.makedirs(D, exist_ok=True)
    sh(f"cp /tmp/o/*.log {D}/kaggle.log; cp -r /tmp/o/out/* {D}/"); return len(os.listdir(D))
S = load(); log("state", S)
while time.time() - T0 < MAXH * 3600:
    ch = False
    for j in JOBS:
        if S.get(j, "new") == "new" and sum(1 for k in JOBS if S.get(k) == "running") < 2:
            ok, why = push(j)
            if ok: S[j] = "running"; S[j + "_started"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()); ch = True
            elif S.get(j + "_why") != why[-160:]: S[j + "_why"] = why[-160:]; ch = True
            if not ok and "quota" in why.lower(): S["blocked"] = "Kaggle weekly GPU quota used up, last tried " + time.strftime("%Y-%m-%d %H:%M UTC", time.gmtime()); break
        elif S.get(j) == "running":
            s = status(j)
            if any(x in s for x in ("COMPLETE", "ERROR", "error", "CANCEL")):
                n = fetch(j); S[j] = "done" if "COMPLETE" in s else "error"; S[j + "_files"] = n; ch = True; log(j, s, n, "files")
    if ch: save(S, "Kahani Wala week GPU: " + ", ".join(f"{k} {S.get(k)}" for k in JOBS))
    if all(S.get(j) in ("done", "error") for j in JOBS): log("all finished"); sys.exit(0)
    time.sleep(300 if "blocked" in S and not any(S.get(j) == "running" for j in JOBS) else 90)
    S.pop("blocked", None) if any(S.get(j) == "running" for j in JOBS) else None
save(S, "Kahani Wala week GPU: state " + ", ".join(f"{k} {S.get(k)}" for k in JOBS)); log("time up, next job continues")
