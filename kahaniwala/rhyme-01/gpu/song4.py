# song4 (float32 on T4: DiT on GPU 0, LM on GPU 1). Kaggle T4: sung Hindi versions of "मछली जल की रानी है" with ACE-Step 1.5 (MIT licence, commercial use allowed),
# then a Whisper large-v3 word check of every take. Output: out/*.wav, out/takes.json, out/whisper.json
import os, subprocess, json, glob, time, textwrap
def sh(c, tail=4000):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True)
    print((r.stdout + r.stderr)[-tail:], flush=True); return r.returncode
O = "/kaggle/working/out"; os.makedirs(O, exist_ok=True); A = "/tmp/ace"
sh("nvidia-smi; python -V; df -h /tmp /kaggle/working | tail -3")
sh("pip install -q uv")
sh(f"git clone --depth 1 https://github.com/ACE-Step/ACE-Step-1.5 {A}")
sh(f"sed -i 's/self.dtype = torch.float16/self.dtype = torch.float32/' {A}/acestep/core/generation/handler/init_service_orchestrator.py && grep -n 'torch.float32$' {A}/acestep/core/generation/handler/init_service_orchestrator.py")
t = time.time(); rc = sh(f"cd {A} && uv sync 2>&1 | tail -60", 8000); print("uv sync rc", rc, round(time.time() - t), "s", flush=True)

L5 = ["मछली जल की रानी है", "जीवन उसका पानी है", "हाथ लगाओ डर जाएगी", "बाहर निकालो मर जाएगी", "पानी में डालो जी जाएगी"]
R5 = ["Machhli jal ki rani hai", "Jeevan uska paani hai", "Haath lagao dar jayegi", "Bahar nikalo mar jayegi", "Paani mein daalo jee jayegi"]
def lyr(lines):
    v = "\n".join(lines)
    return f"[Intro]\n\n[Verse 1]\n{v}\n\n[Interlude]\n\n[Verse 2]\n{v}\n\n[Outro]"
CAP_GIRL = ("Hindi children's nursery rhyme, baal geet for toddlers, sung by a sweet cheerful young Indian girl, "
            "clear Hindi pronunciation, simple catchy sing-along melody, bouncy and happy, dholak, tabla, harmonium, "
            "bansuri flute, xylophone, hand claps, bright playful Indian kids song")
CAP_WOMAN = ("Indian kids song in Hindi, sung by a warm gentle Indian female playback singer, Bollywood style children's rhyme, "
             "clear Hindi diction, sweet melodic singing, cheerful, dholak, tabla, harmonium, bansuri flute, glockenspiel, claps")
JOBS = [
    dict(name="girl", caption=CAP_GIRL, lyrics=lyr(L5), seeds=[11, 12, 13, 14], thinking=True),
    dict(name="woman", caption=CAP_WOMAN, lyrics=lyr(L5), seeds=[21, 22, 23], thinking=True),
    dict(name="roman", caption=CAP_GIRL, lyrics=lyr(R5), seeds=[31, 32], thinking=True),
    dict(name="nolm", caption=CAP_GIRL, lyrics=lyr(L5), seeds=[41, 42], thinking=False),
]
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
    llm = LLMHandler(); avail = llm.get_available_5hz_lm_models(); print("LMs", avail, flush=True)
    lm = "acestep-5Hz-lm-1.7B"
    if lm not in avail: print(ensure_lm_model(lm, checkpoints_dir=ck), flush=True)
    st = llm.initialize(checkpoint_dir=str(ck), lm_model_path=lm, backend="pt", device="cuda:1" if torch.cuda.device_count() > 1 else "cuda", offload_to_cpu=torch.cuda.device_count() < 2, dtype=torch.float32); print(st, flush=True)
    TK = O + "/takes.json"; takes = json.load(open(TK)) if os.path.exists(TK) else []
    for j in [json.load(open("/tmp/jobs.json"))[int(sys.argv[1])]]:
        for s in j["seeds"]:
            t = time.time()
            try:
                p = GenerationParams(task_type="text2music", caption=j["caption"], lyrics=j["lyrics"], vocal_language="hi",
                                     bpm=100, keyscale="C major", timesignature="4", duration=72, inference_steps=8, shift=3.0,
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

# Whisper word check (system Python, transformers)
import difflib, re, numpy as np, soundfile as sf, torch
from scipy.signal import resample_poly
from transformers import pipeline
asr = pipeline("automatic-speech-recognition", model="openai/whisper-large-v3", torch_dtype=torch.float16, device=0)
REF = " ".join(L5 + L5)
def norm(x): return re.sub(r"[^\u0900-\u097F ]", "", x).replace("ं", "").replace("़", "").split()
res = {}
for f in sorted(glob.glob(O + "/*.wav")):
    a, sr = sf.read(f); a = a.mean(1) if a.ndim > 1 else a; a = resample_poly(a, 16000, sr).astype(np.float32)
    k = os.path.basename(f)
    try:
        o = asr({"raw": a, "sampling_rate": 16000}, generate_kwargs={"language": "hindi", "task": "transcribe", "num_beams": 5}, return_timestamps="word")
        words = [dict(w=c["text"], t=[round(x, 2) if x is not None else None for x in c["timestamp"]]) for c in o.get("chunks", [])]
    except Exception as e:
        o = asr({"raw": a, "sampling_rate": 16000}, generate_kwargs={"language": "hindi", "task": "transcribe"}, return_timestamps=True); words = []
    ratio = difflib.SequenceMatcher(None, norm(REF), norm(o["text"])).ratio()
    res[k] = dict(text=o["text"], ratio=round(ratio, 3), dur=round(len(a) / 16000, 1), words=words)
    print(k, res[k]["ratio"], o["text"], flush=True)
json.dump(res, open(O + "/whisper.json", "w"), ensure_ascii=False, indent=1)
