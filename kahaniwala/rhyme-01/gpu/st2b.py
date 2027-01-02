# st2b: Kahani Wala stories 02-06 image-to-video shots (vertical and wide chains). FastWan2.2-TI2V-5B (Apache-2.0).
# Also: Whisper word check of the 6 voice takes. Shots come from kahaniwala/rhyme-01/gpu/shots.json:
# {"W":1280,"H":704,"NF":81,"chains":[{"seeds":[1,2],"shots":[{"name":..,"img":path|"@prev","crop":[x0,y0,x1,y1] rel,"prompt":..}]}]}
import os, sys, subprocess, json, time, glob
os.environ.setdefault("PYTORCH_CUDA_ALLOC_CONF", "expandable_segments:True")
def sh(c):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-3000:], flush=True); return r.returncode
O = "/kaggle/working/out"; os.makedirs(O, exist_ok=True); R = "/tmp/repo"; G = R + "/kahaniwala/rhyme-01/gpu/"
CFG = os.environ.get("ST2B_CFG", "st2b.json"); ME = "st2b.py"
BASE = "Wan-AI/Wan2.2-TI2V-5B-Diffusers"; FAST = "FastVideo/FastWan2.2-TI2V-5B-FullAttn-Diffusers"

def worker(gi, jobs):
    import torch, types, numpy as np, imageio
    from PIL import Image
    from diffusers import WanImageToVideoPipeline, AutoencoderKLWan, WanTransformer3DModel
    S = json.load(open(G + CFG)); W, H, NF = S["W"], S["H"], S["NF"]; STEPS = S.get("dmd", [1000, 757, 522])
    LOG = open(f"{O}/log_gpu{gi}.txt", "a")
    def log(*a):
        s = time.strftime("%H:%M:%S ") + f"[gpu{gi}] " + " ".join(map(str, a)); print(s, flush=True); LOG.write(s + "\n"); LOG.flush()
    dev = f"cuda:{gi}"
    tr = WanTransformer3DModel.from_pretrained(FAST, subfolder="transformer", torch_dtype=torch.float16)
    vae = AutoencoderKLWan.from_pretrained(BASE, subfolder="vae", torch_dtype=torch.float32)
    pipe = WanImageToVideoPipeline.from_pretrained(BASE, transformer=tr, vae=vae, text_encoder=None, tokenizer=None, torch_dtype=torch.float16)
    pipe.enable_model_cpu_offload(gpu_id=gi)
    log("loaded", W, H, NF, STEPS, torch.cuda.memory_allocated(dev) // 2**20, "MB")
    emb = torch.load("/tmp/emb.pt")
    sch = pipe.scheduler; gen = [None]
    def set_timesteps(self, n, device=None, **kw): self.timesteps = torch.tensor(STEPS, dtype=torch.float32, device=device)
    def step(self, v, t, x, return_dict=False, **kw):
        ts = [float(a) for a in self.timesteps]; i = ts.index(float(t)); sg = float(t) / 1000.0
        x0 = x.float() - sg * v.float()
        if i == len(ts) - 1: return (x0.to(x.dtype),)
        s2 = ts[i + 1] / 1000.0; n = torch.randn(x0.shape, generator=gen[0], dtype=torch.float32, device="cpu").to(x0.device)
        return (((1 - s2) * x0 + s2 * n).to(x.dtype),)
    sch.set_timesteps = types.MethodType(set_timesteps, sch); sch.step = types.MethodType(step, sch)
    mean = torch.tensor(vae.config.latents_mean).view(1, vae.config.z_dim, 1, 1, 1)
    std = torch.tensor(vae.config.latents_std).view(1, vae.config.z_dim, 1, 1, 1)
    def prep(im, crop, W, H):
        if crop:
            x0, y0, x1, y1 = crop; im = im.crop((round(x0 * im.width), round(y0 * im.height), round(x1 * im.width), round(y1 * im.height)))
        s = max(W / im.width, H / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        l, t = (im.width - W) // 2, (im.height - H) // 2; return im.crop((l, t, l + W, t + H))
    jobs = [tuple(j) for j in jobs]; tried = set()
    while jobs:
        ci, seed = jobs.pop(0); chain = S["chains"][ci]; prev = None
        for sh_ in chain["shots"]:
            name = f"{sh_['name']}_s{seed}"; T0 = time.time()
            try:
                im = prev if sh_["img"] == "@prev" else Image.open(sh_["img"] if sh_["img"].startswith("/") else G + sh_["img"]).convert("RGB")
                W, H = chain.get("W", S["W"]), chain.get("H", S["H"])
                im = prep(im, None if sh_["img"] == "@prev" else sh_.get("crop"), W, H)
                gen[0] = torch.Generator().manual_seed(7000 + seed * 101 + ci)
                lat = pipe(image=im, prompt_embeds=emb[sh_["name"]].to(dev, torch.float16), height=H, width=W, num_frames=sh_.get("nf", NF),
                           num_inference_steps=len(STEPS), guidance_scale=1.0, generator=torch.Generator(device="cpu").manual_seed(1000 * seed + ci),
                           output_type="latent").frames
                bad = bool(torch.isnan(lat).any()); log(name, "latents", round(time.time() - T0), "nan" if bad else "ok")
                if bad: break
                torch.save(lat.float().cpu(), f"/tmp/lat/{name}.pt.tmp"); os.rename(f"/tmp/lat/{name}.pt.tmp", f"/tmp/lat/{name}.pt"); log(name, "queued")
                del lat; torch.cuda.empty_cache()
            except Exception as e:
                import traceback; log(name, "FAILED", repr(e)[:300]); traceback.print_exc()
                try: pipe.vae.to("cpu")
                except Exception: pass
                torch.cuda.empty_cache()
                if (ci, seed) not in tried: tried.add((ci, seed)); jobs.append((ci, seed))
                break


def decoder(gi, n_expected):
    import torch, numpy as np, imageio, glob
    from PIL import Image
    from diffusers import AutoencoderKLWan
    from diffusers.video_processor import VideoProcessor
    LOG = open(f"{O}/log_dec{gi}.txt", "a")
    def log(*a):
        s = time.strftime("%H:%M:%S ") + f"[dec{gi}] " + " ".join(map(str, a)); print(s, flush=True); LOG.write(s + "\n"); LOG.flush()
    dev = f"cuda:{gi}"
    v16 = AutoencoderKLWan.from_pretrained(BASE, subfolder="vae", torch_dtype=torch.float16).to(dev); tiled = [False]
    v32 = AutoencoderKLWan.from_pretrained(BASE, subfolder="vae", torch_dtype=torch.float32); v32.enable_tiling()
    mean = torch.tensor(v32.config.latents_mean).view(1, v32.config.z_dim, 1, 1, 1); std = torch.tensor(v32.config.latents_std).view(1, v32.config.z_dim, 1, 1, 1)
    vp = VideoProcessor(vae_scale_factor=16); done = 0; idle = 0
    while idle < 3600:
        fs = sorted(glob.glob("/tmp/lat/*.pt"))
        if not fs:
            if os.path.exists("/tmp/lat/GEN_DONE"): break
            time.sleep(3); idle += 3; continue
        f = fs[0]; cl = f + f".claim{gi}"
        try: os.rename(f, cl)
        except OSError: continue
        idle = 0; name = os.path.basename(f)[:-3]; T0 = time.time()
        lat = torch.load(cl); z = lat * std + mean; vid = None
        for attempt in range(2):
            try:
                with torch.no_grad(): vid = v16.decode(z.to(dev, torch.float16), return_dict=False)[0].float().cpu()
                if not torch.isfinite(vid).all() or vid.abs().max() > 5: log(name, "fp16 bad", float(vid.abs().max())); vid = None
                break
            except Exception as e:
                log(name, "fp16 failed", "tiled" if tiled[0] else "untiled", repr(e)[:160]); vid = None; torch.cuda.empty_cache()
                if tiled[0]: break
                v16.enable_tiling(); tiled[0] = True
        torch.cuda.empty_cache()
        if vid is None:
            v16.to("cpu"); v32.to(dev)
            with torch.no_grad(): vid = v32.decode(z.to(dev), return_dict=False)[0].cpu()
            v32.to("cpu"); v16.to(dev); torch.cuda.empty_cache(); log(name, "fp32 used")
        fr = vp.postprocess_video(vid, output_type="np")[0]
        fr = (np.clip(np.nan_to_num(fr), 0, 1) * 255).astype(np.uint8)
        w = imageio.get_writer(f"{O}/{name}.mp4", fps=24, codec="libx264", quality=9, macro_block_size=16, ffmpeg_params=["-pix_fmt", "yuv420p"])
        for x in fr: w.append_data(x)
        w.close(); Image.fromarray(fr[-1]).save(f"{O}/{name}_last.jpg", quality=92); Image.fromarray(fr[len(fr) // 2]).save(f"{O}/{name}_mid.jpg", quality=85)
        os.remove(cl); done += 1; log(name, "saved", round(time.time() - T0), "s", "tiled" if tiled[0] else "untiled", float(fr.std()))
    log("decoder done", done)


if len(sys.argv) > 1 and sys.argv[1] == "decoder":
    decoder(int(sys.argv[2]), int(sys.argv[3])); sys.exit(0)

if len(sys.argv) > 1 and sys.argv[1] == "worker":
    worker(int(sys.argv[2]), json.loads(sys.argv[3])); sys.exit(0)

sh("nvidia-smi --query-gpu=name,memory.total --format=csv; free -g; nproc; df -h /root /kaggle/working | tail -2")
sh(f"git clone --depth 1 -b claude/project-thread-onyy0c https://github.com/nicnarendra/the7percentclub-autopost {R}")
sh("pip install -q -U diffusers transformers accelerate ftfy imageio imageio-ffmpeg faster-whisper")
import torch
NG = 1; print("GPUs", torch.cuda.device_count(), "using 1 worker", flush=True)
S = json.load(open(G + CFG))

# ---- A. word check of the voice takes (Whisper large-v3) in a child process, so the GPUs are free for the workers
WCODE = r"""
import glob, json, os, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
wm = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=4); res = {}
for f in sorted(glob.glob("/tmp/repo/kahaniwala/rhyme-01/gpu/out-st1a/nar_*.wav")):
    a, sr = sf.read(f); a = a.mean(1) if a.ndim > 1 else a; a = resample_poly(a, 16000, sr).astype(np.float32)
    segs, _ = wm.transcribe(a, language="hi", beam_size=5, word_timestamps=True)
    ws = [dict(w=x.word, s=round(x.start, 2), e=round(x.end, 2), p=round(x.probability, 2)) for sg in segs for x in sg.words]
    k = f.split("/")[-1]; res[k] = dict(text="".join(w["w"] for w in ws), words=ws); print(k, res[k]["text"], flush=True)
json.dump(res, open("/kaggle/working/out/whisper.json", "w"), ensure_ascii=False, indent=1)
"""
if S.get("whisper", True):
    open("/tmp/w.py", "w").write(WCODE); PW = subprocess.Popen(f"{sys.executable} /tmp/w.py > {O}/whisper_log.txt 2>&1", shell=True)

# ---- B. prompt embeddings (UMT5, bf16 on CPU)
from transformers import AutoTokenizer, UMT5EncoderModel
tok = AutoTokenizer.from_pretrained(BASE, subfolder="tokenizer")
te = UMT5EncoderModel.from_pretrained(BASE, subfolder="text_encoder", torch_dtype=torch.float32, device_map="auto", max_memory={0: "14GiB", 1: "14GiB", "cpu": "28GiB"}).eval()
TD = next(te.parameters()).device; print("umt5 on", TD, getattr(te, "hf_device_map", None) and set(te.hf_device_map.values()), flush=True)
STY = S.get("style", "")
def enc(text):
    x = tok([text], padding="max_length", max_length=512, truncation=True, add_special_tokens=True, return_tensors="pt")
    m = x.attention_mask; L = int(m.sum())
    with torch.no_grad(): e = te(x.input_ids.to(TD), m.to(TD)).last_hidden_state.float().cpu()
    e = e[:, :L]; return torch.cat([e, e.new_zeros(1, 512 - L, e.shape[-1])], 1)
_ec = {}
def encc(t):
    if t not in _ec: _ec[t] = enc(t)
    return _ec[t]
emb = {s["name"]: encc(STY + s["prompt"]) for c in S["chains"] for s in c["shots"]}
torch.save(emb, "/tmp/emb.pt"); print("emb", {k: round(float(v.abs().max()), 2) for k, v in emb.items()}, flush=True)
del te; import gc; gc.collect(); torch.cuda.empty_cache()
from huggingface_hub import snapshot_download
snapshot_download(FAST, allow_patterns=["transformer/*"]); snapshot_download(BASE, allow_patterns=["vae/*", "scheduler/*", "model_index.json", "image_processor/*", "tokenizer/*"])

# ---- C. one worker per GPU; chains x seeds split round-robin (longest first)
jobs = sorted([(ci, s) for ci, c in enumerate(S["chains"]) for s in c["seeds"]], key=lambda j: -len(S["chains"][j[0]]["shots"]))
parts = [[] for _ in range(max(NG, 1))]
load = [0] * len(parts)
for j in jobs:
    k = load.index(min(load)); parts[k].append(j); load[k] += len(S["chains"][j[0]]["shots"])
os.makedirs("/tmp/lat", exist_ok=True)
nexp = sum(len(c["shots"]) * len(c["seeds"]) for c in S["chains"])
dg = 1 if torch.cuda.device_count() > 1 else 0
pd = subprocess.Popen([sys.executable, G + ME, "decoder", str(dg), str(nexp)])
pg = subprocess.Popen([sys.executable, G + ME, "worker", "0", json.dumps(jobs)])
pg.wait()
for rnd in range(3):  # a worker that died early: start again for the shots that have no latents or clip yet
    def done_(n): return os.path.exists(f"{O}/{n}.mp4") or glob.glob(f"/tmp/lat/{n}.pt*")
    left = [(ci, s) for ci, s in jobs if not done_(f"{S['chains'][ci]['shots'][0]['name']}_s{s}")]
    print("round", rnd, "worker exit", pg.returncode, "left", len(left), flush=True)
    if not left: break
    pg = subprocess.Popen([sys.executable, G + ME, "worker", "0", json.dumps(left)]); pg.wait()
pd0 = subprocess.Popen([sys.executable, G + ME, "decoder", "0", str(nexp)]) if dg == 1 else None
open("/tmp/lat/GEN_DONE", "w").write("1")
ps = [pd] + ([pd0] if pd0 else [])
for p in ps: p.wait()
if S.get("whisper", True): PW.wait()
sh(f"ls -la {O}; cat {O}/log_gpu*.txt {O}/log_dec*.txt")
