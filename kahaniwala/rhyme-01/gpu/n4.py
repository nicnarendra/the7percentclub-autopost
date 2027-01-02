# n1: Kahani Wala week 4-10 Jan 2027, runs kjob.py from the repo (see kjob.py for what it makes).
import os, subprocess, sys
R = "/tmp/repo"; B = "claude/project-thread-mwqnmy"; U = "https://github.com/nicnarendra/the7percentclub-autopost"
def sh(c): print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-2000:], flush=True); return r.returncode
sh(f"git clone --depth 1 --filter=blob:none --sparse -b {B} {U} {R} && cd {R} && git sparse-checkout set --no-cone '/kahaniwala/story-0*/' '/kahaniwala/story-1*/' '/kahaniwala/rhyme-0*/*.py' '/kahaniwala/rhyme-0*/*.json' '/kahaniwala/rhyme-01/gpu/*.py' '/kahaniwala/rhyme-01/gpu/*.json'")
if not os.path.exists(R + "/kahaniwala/rhyme-01/gpu/kjob.py"):
    sh(f"rm -rf {R}; git clone --depth 1 -b {B} {U} {R}")
os.environ["KJOB"] = "n4"
sys.exit(subprocess.run([sys.executable, R + "/kahaniwala/rhyme-01/gpu/kjob.py"]).returncode)
