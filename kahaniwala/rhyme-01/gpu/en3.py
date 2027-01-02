# en3: 5-minute English "Johny Johny Yes Papa" (traditional verse + 3 own verses) with ACE-Step 1.5 (MIT licence, commercial use allowed),
# then a Whisper large-v3 word check of every take. Output: out/*.wav, out/takes.json, out/whisper.json
import os, subprocess, json, glob, time, textwrap
def sh(c, tail=4000):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True)
    print((r.stdout + r.stderr)[-tail:], flush=True); return r.returncode
O = "/kaggle/working/out"; os.makedirs(O, exist_ok=True); A = "/tmp/ace"
os.environ["PYTORCH_ALLOC_CONF"] = "expandable_segments:True"; os.environ["PYTORCH_CUDA_ALLOC_CONF"] = "expandable_segments:True"
sh("nvidia-smi; python -V; df -h /tmp /kaggle/working | tail -3")
sh("pip install -q uv")
sh(f"git clone --depth 1 https://github.com/ACE-Step/ACE-Step-1.5 {A}")
sh(f"sed -i 's/self.dtype = torch.float16/self.dtype = torch.float32/' {A}/acestep/core/generation/handler/init_service_orchestrator.py && grep -n 'torch.float32$' {A}/acestep/core/generation/handler/init_service_orchestrator.py")
t = time.time(); rc = sh(f"cd {A} && uv sync 2>&1 | tail -60", 8000); print("uv sync rc", rc, round(time.time() - t), "s", flush=True)

V = [["Johny Johny, yes Papa?", "Eating sugar? No Papa!", "Telling lies? No Papa!", "Open your mouth! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Eating ice cream? No Papa!", "Telling lies? No Papa!", "Show your hands! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Eating cookies? No Papa!", "Telling lies? No Papa!", "Lift your pillow! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Brushing your teeth? Yes Papa!", "Telling the truth? Yes Papa!", "Show your smile! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Eating candy? No Papa!", "Telling lies? No Papa!", "Open your pocket! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Eating your veggies? Yes Papa!", "Carrots and peas? Yes Papa!", "Show your plate! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Drawing on walls? No Papa!", "Telling lies? No Papa!", "Show your crayons! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Tidy your toys? Yes Papa!", "Put them away? Yes Papa!", "Show your room! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Taking a bath? Yes Papa!", "Washing your hair? Yes Papa!", "Make some bubbles! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Eating the cake? No Papa!", "Telling lies? No Papa!", "Show your face! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Jumping in puddles? Yes Papa!", "Wearing your boots? Yes Papa!", "Make a splash! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Playing in the sand? Yes Papa!", "Building a castle? Yes Papa!", "Show your castle! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Going to the park? Yes Papa!", "Swinging so high? Yes Papa!", "Down the slide! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Baking with Papa? Yes Papa!", "Mixing the dough? Yes Papa!", "Taste a cookie! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Watering the flowers? Yes Papa!", "Helping Papa? Yes Papa!", "Show your flower! Ha ha ha!"],
     ["Johny Johny, yes Papa?", "Time for bed? Yes Papa!", "Hugging your teddy? Yes Papa!", "Close your eyes! Good night, Papa!"]]
LYR = "[Intro]\n\n" + "\n\n".join(f"[Verse {i+1}]\n" + "\n".join(v) for i, v in enumerate(V)) + "\n\n[Outro]"
CAP_GIRL = ("Children's nursery rhyme for babies and toddlers, sung by a sweet cheerful little girl, clear English words, "
            "simple catchy sing-along melody, bouncy happy kids pop, ukulele, xylophone, glockenspiel, hand claps, light drums, bright and playful")
JOBS = [dict(name="full", caption=CAP_GIRL, lyrics=LYR, seeds=[33, 11, 31, 34, 35, 36], thinking=True)]
json.dump(JOBS, open("/tmp/jobs.json", "w"), ensure_ascii=False)
open("/tmp/gen.py", "w").write(textwrap.dedent('''
    import sys, os, json, time, shutil, traceback, torch
    A = "/tmp/ace"; sys.path.insert(0, A); os.chdir(A); O = "/kaggle/working/out"
    from acestep.handler import AceStepHandler
    from acestep.llm_inference import LLMHandler
    from acestep.inference import GenerationParams, GenerationConfig, generate_music
    from acestep.model_downloader import ensure_main_model, ensure_lm_model, get_checkpoints_dir
    ck = get_checkpoints_dir(); print("ckpt", ck, ensure_main_model(ck), flush=True)
    dit = AceStepHandler()
    print(dit.initialize_service(project_root=A, config_path="acestep-v15-turbo", device="cuda", offload_to_cpu=False), flush=True)
    import torch.nn as nn
    torch.backends.cuda.enable_mem_efficient_sdp(True); nset = 0
    for _k, _v in list(vars(dit).items()):
        if isinstance(_v, nn.Module):
            for _m in _v.modules():
                _c = getattr(_m, "config", None)
                if _c is not None and hasattr(_c, "_attn_implementation"):
                    try: _c._attn_implementation = "sdpa"; nset += 1
                    except Exception as e: print("attn", _k, e, flush=True)
    print("sdpa set on", nset, "configs", flush=True)
    llm = LLMHandler(); avail = llm.get_available_5hz_lm_models(); print("LMs", avail, flush=True)
    lm = "acestep-5Hz-lm-1.7B"
    if lm not in avail: print(ensure_lm_model(lm, checkpoints_dir=ck), flush=True)
    st = llm.initialize(checkpoint_dir=str(ck), lm_model_path=lm, backend="pt", device="cuda:1" if torch.cuda.device_count() > 1 else "cuda", offload_to_cpu=torch.cuda.device_count() < 2, dtype=torch.float32); print(st, flush=True)
    TK = O + "/takes.json"; takes = json.load(open(TK)) if os.path.exists(TK) else []
    for j in [json.load(open("/tmp/jobs.json"))[int(sys.argv[1])]]:
        for s in j["seeds"]:
            t = time.time()
            try:
                p = GenerationParams(task_type="text2music", caption=j["caption"], lyrics=j["lyrics"], vocal_language="en",
                                     bpm=112, keyscale="C major", timesignature="4", duration=300, inference_steps=8, shift=3.0,
                                     seed=s, thinking=j["thinking"], use_cot_language=False)
                c = GenerationConfig(batch_size=1, use_random_seed=False, seeds=[s], audio_format="wav")
                r = generate_music(dit, llm if j["thinking"] else None, p, c, save_dir="/tmp/gen_out")
                if not r.success: print("FAIL", j["name"], s, r.error, flush=True); continue
                a = r.audios[0]; dst = f"{O}/{j['name']}_s{s}.wav"; shutil.copy(a["path"], dst)
                info = dict(file=os.path.basename(dst), job=j["name"], seed=s, secs=round(time.time() - t, 1))
                for k in ("key", "params"):
                    try: json.dumps(a.get(k)); info[k] = a.get(k)
                    except Exception: info[k] = str(a.get(k))[:2000]
                takes.append(info); print("OK", info["file"], info["secs"], "s", flush=True)
            except Exception:
                print("ERR", j["name"], s, traceback.format_exc()[-3000:], flush=True)
            json.dump(takes, open(TK, "w"), ensure_ascii=False, indent=1, default=str)
'''))
t = time.time()
for ji in range(len(JOBS)):   # one process per job, so a CUDA error cannot spoil the others
    sh(f"cd {A} && uv run --no-sync python /tmp/gen.py {ji} >> {O}/gen_log.txt 2>&1; grep -a '^OK\\|^FAIL\\|^ERR\\|Error' {O}/gen_log.txt | grep -v audio_code | tail -20", 4000)
print("gen", round(time.time() - t), "s", flush=True)
sh(f"ls -la {O}")


# check: Demucs vocal stem, Whisper English word timestamps, pitch steadiness, tempo (one process per take)
sh("pip install -q demucs librosa")
W = r"""
import os, sys, json, re, difflib, gc
O = "/kaggle/working/out"
import numpy as np, soundfile as sf, torch, librosa
from scipy.signal import resample_poly
from transformers import pipeline
asr = pipeline("automatic-speech-recognition", model="openai/whisper-large-v3", torch_dtype=torch.float16, device=0)
REF = 'johny johny yes papa eating sugar no papa telling lies no papa open your mouth ha ha ha johny johny yes papa eating ice cream no papa telling lies no papa show your hands ha ha ha johny johny yes papa eating cookies no papa telling lies no papa lift your pillow ha ha ha johny johny yes papa brushing your teeth yes papa telling the truth yes papa show your smile ha ha ha johny johny yes papa eating candy no papa telling lies no papa open your pocket ha ha ha johny johny yes papa eating your veggies yes papa carrots and peas yes papa show your plate ha ha ha johny johny yes papa drawing on walls no papa telling lies no papa show your crayons ha ha ha johny johny yes papa tidy your toys yes papa put them away yes papa show your room ha ha ha johny johny yes papa taking a bath yes papa washing your hair yes papa make some bubbles ha ha ha johny johny yes papa eating the cake no papa telling lies no papa show your face ha ha ha johny johny yes papa jumping in puddles yes papa wearing your boots yes papa make a splash ha ha ha johny johny yes papa playing in the sand yes papa building a castle yes papa show your castle ha ha ha johny johny yes papa going to the park yes papa swinging so high yes papa down the slide ha ha ha johny johny yes papa baking with papa yes papa mixing the dough yes papa taste a cookie ha ha ha johny johny yes papa watering the flowers yes papa helping papa yes papa show your flower ha ha ha johny johny yes papa time for bed yes papa hugging your teddy yes papa close your eyes good night papa '
def norm(x): return re.sub(r"[^a-z ]", " ", x.lower().replace("johnny", "johny")).split()
CJ = O + '/check.json'; res = json.load(open(CJ)) if os.path.exists(CJ) else {}
f = sys.argv[1]; k = os.path.basename(f)[:-4]; d = f"/tmp/sep/htdemucs/{k}"
v, sr = sf.read(d + "/vocals.wav"); v1 = v.mean(1) if v.ndim > 1 else v
a16 = resample_poly(v1, 16000, sr).astype(np.float32)
P = "Johny Johny, yes Papa? Eating sugar? No Papa! Telling lies? No Papa! Open your mouth! Ha ha ha!"
pids = asr.tokenizer.get_prompt_ids(P, return_tensors="pt").to("cuda:0")
o = asr({"raw": a16, "sampling_rate": 16000}, generate_kwargs={"language": "english", "task": "transcribe", "prompt_ids": pids, "condition_on_prev_tokens": False, "return_timestamps": True}, return_timestamps="word", batch_size=1)
env = [round(float(np.sqrt(np.mean(a16[i:i+800] ** 2))), 4) for i in range(0, len(a16), 800)]
words = [dict(w=c["text"].strip(), t=[round(x, 2) if x is not None else None for x in c["timestamp"]]) for c in o.get("chunks", [])]
ratio = difflib.SequenceMatcher(None, norm(REF), norm(o["text"])).ratio()
y = librosa.resample(v1.astype(np.float32), orig_sr=sr, target_sr=16000)
f0, vf, _ = librosa.pyin(y, fmin=120, fmax=900, sr=16000, frame_length=1024, hop_length=320)
f0v = f0[vf & ~np.isnan(f0)]
secs = []
for i in range(0, len(f0), 250):
    seg = f0[i:i + 250]; seg = seg[~np.isnan(seg)]
    secs.append(round(float(np.median(seg)), 1) if len(seg) > 20 else None)
mix, msr = sf.read(f); m1 = mix.mean(1) if mix.ndim > 1 else mix
tempo, beats = librosa.beat.beat_track(y=librosa.resample(m1.astype(np.float32), orig_sr=msr, target_sr=22050), sr=22050)
res[k] = dict(text=o["text"], ratio=round(ratio, 3), words=words, f0_median=round(float(np.median(f0v)), 1) if len(f0v) else None,
              f0_p10_p90=[round(float(np.percentile(f0v, 10)), 1), round(float(np.percentile(f0v, 90)), 1)] if len(f0v) else None,
              f0_by_3s=secs, voiced_frac=round(float(vf.mean()), 3), tempo=float(np.atleast_1d(tempo)[0]),
              beats=[round(float(b), 2) for b in librosa.frames_to_time(beats, sr=22050)], env50ms=env)
print(k, res[k]["ratio"], res[k]["f0_median"], res[k]["f0_by_3s"], res[k]["tempo"], o["text"][:200], flush=True)
json.dump(res, open(CJ, "w"), ensure_ascii=False, indent=1)
"""
open("/tmp/one.py", "w").write(W)
fs = sorted(glob.glob(O + "/*.wav"))
sh("mkdir -p /tmp/sep && python -m demucs -n htdemucs --two-stems vocals -o /tmp/sep " + " ".join(fs), 2000)
for f in fs:
    sh(f"python /tmp/one.py {f}", 1500)
