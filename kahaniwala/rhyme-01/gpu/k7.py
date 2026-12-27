# k7: Kahani Wala week 28 Dec clock and myna redo (story 09) plus extra takes (09, 10), runs kjob.py with KJOB=k7.
import os, subprocess, sys
R = "/tmp/repo"; B = "claude/project-thread-kodkmc"; U = "https://github.com/nicnarendra/the7percentclub-autopost"
def sh(c): print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-2000:], flush=True); return r.returncode
sh(f"git clone --depth 1 --filter=blob:none --sparse -b {B} {U} {R} && cd {R} && git sparse-checkout set --no-cone '/kahaniwala/story-0*/' '/kahaniwala/story-1*/' '/kahaniwala/rhyme-02/' '/kahaniwala/rhyme-03/' '/kahaniwala/rhyme-01/gpu/*.py' '/kahaniwala/rhyme-01/gpu/*.json' ")
if not os.path.exists(R + "/kahaniwala/rhyme-01/gpu/kjob.py"):
    sh(f"rm -rf {R}; git clone --depth 1 -b {B} {U} {R}")
os.environ["KJOB"] = "k7"
sys.exit(subprocess.run([sys.executable, R + "/kahaniwala/rhyme-01/gpu/kjob.py"]).returncode)
