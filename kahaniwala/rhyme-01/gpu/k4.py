# k4: Kahani Wala 28 Dec fix: re-animate story 07 line 9 (the family eats the rotis) so the father stays a man (k1 clip morphed him into an elephant).
import os, subprocess, sys, json, shutil
R = "/tmp/repo"; B = "claude/project-thread-kodkmc"; U = "https://github.com/nicnarendra/the7percentclub-autopost"
def sh(c): print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-2000:], flush=True); return r.returncode
sh(f"git clone --depth 1 --filter=blob:none --sparse -b {B} {U} {R} && cd {R} && git sparse-checkout set --no-cone '/kahaniwala/rhyme-01/gpu/*.py' '/kahaniwala/rhyme-01/gpu/out-k1/07_r09_family_1.jpg'")
G = R + "/kahaniwala/rhyme-01/gpu/"; O = "/kaggle/working/out"; os.makedirs(O, exist_ok=True)
shutil.copy(G + "out-k1/07_r09_family_1.jpg", O + "/07_r09_family_1.jpg")
P = ("a bearded human man with a round face happily chews a piece of golden roti and laughs, the grandmother in a white sari laughs and claps, "
     "the little girl in yellow giggles, the mother smiles, all of them stay human, warm family dinner, gentle natural movements.")
cfg = {"W": 480, "H": 832, "NF": 81, "whisper": False,
       "style": "3D animated children's film, cute human cartoon characters, smooth lively character animation, expressive faces, static camera. ",
       "chains": [{"seeds": [3, 4, 5, 6], "shots": [{"name": "07_r09_family", "img": O + "/07_r09_family_1.jpg", "prompt": P, "nf": 81}], "W": 480, "H": 832}]}
json.dump(cfg, open(G + "k4.json", "w"), indent=1)
os.environ["ST2B_CFG"] = "k4.json"
sh(f"{sys.executable} {G}st2b.py"); sh(f"ls -la {O}")
