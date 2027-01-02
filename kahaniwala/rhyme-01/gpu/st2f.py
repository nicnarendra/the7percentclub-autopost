# st2e/st2f: Kahani Wala, finish stories after st2c: missing FLUX stills (both GPUs), then animate every line that has no clip yet.
import os, subprocess, sys, time, json
def sh(c):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-2500:], flush=True); return r.returncode
JOBN = "st2f"; STORIES = ["story-02", "story-05"]
O = "/kaggle/working/out"; os.makedirs(O, exist_ok=True); R = "/tmp/repo"; K = R + "/kahaniwala/"; G = K + "rhyme-01/gpu/"; P = G + "out-st2c/"
MID_PAT = ["model_index.json","scheduler/*","text_encoder/*","text_encoder_2/*","tokenizer/*","tokenizer_2/*","transformer/*","vae/*"]
def lines():
    out = []
    for st in STORIES:
        g = {}; exec(open(K + st + "/prompts.py", encoding="utf-8").read(), g)
        for k in g["P"]: out.append((st[-2:] + "_" + k, g["P"][k], g["A"][k], g["WIDE"]))
    return out
def worker(gi, keys):
    import torch
    from diffusers import FluxPipeline, FluxTransformer2DModel, AutoencoderKL, BitsAndBytesConfig
    from diffusers.image_processor import VaeImageProcessor
    from huggingface_hub import snapshot_download
    MID = snapshot_download("unsloth/FLUX.1-schnell", allow_patterns=MID_PAT)
    E = torch.load("/tmp/femb.pt"); S = {k: w for k, _, _, w in lines()}
    q = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.float16)
    tr = FluxTransformer2DModel.from_pretrained(MID, subfolder="transformer", quantization_config=q, torch_dtype=torch.float16)
    pipe = FluxPipeline.from_pretrained(MID, transformer=tr, text_encoder=None, text_encoder_2=None, tokenizer=None, tokenizer_2=None, vae=None, torch_dtype=torch.float16)
    dev = "cuda:0"; pipe.to(dev)
    vae = AutoencoderKL.from_pretrained(MID, subfolder="vae", torch_dtype=torch.float32).to(dev); proc = VaeImageProcessor(vae_scale_factor=16)
    for k in keys:
        pe, pp = E[k]; Wd, Hd = (1344, 768) if S[k] else (768, 1344); t0 = time.time()
        try:
            lat = pipe(prompt_embeds=pe.to(dev), pooled_prompt_embeds=pp.to(dev), guidance_scale=0.0, num_inference_steps=4, height=Hd, width=Wd,
                       generator=torch.Generator(dev).manual_seed(1), output_type="latent").images
            lat = pipe._unpack_latents(lat, Hd, Wd, pipe.vae_scale_factor)
            lat = (lat.float() / vae.config.scaling_factor) + vae.config.shift_factor
            with torch.no_grad(): img = vae.decode(lat.to(dev), return_dict=False)[0]
            proc.postprocess(img, output_type="pil")[0].save(f"{O}/{k}_1.jpg", quality=92); print(f"[gpu{gi}]", k, "ok", round(time.time() - t0, 1), flush=True)
        except Exception as e:
            print(f"[gpu{gi}]", k, "FAILED", repr(e)[:300], flush=True); torch.cuda.empty_cache()
def encoder(keys):
    import torch
    from huggingface_hub import snapshot_download
    from diffusers import FluxPipeline
    from transformers import T5EncoderModel, BitsAndBytesConfig as TBB
    MID = snapshot_download("unsloth/FLUX.1-schnell", allow_patterns=MID_PAT); T = {k: p for k, p, _, _ in lines()}
    te2 = T5EncoderModel.from_pretrained(MID, subfolder="text_encoder_2", quantization_config=TBB(load_in_8bit=True), device_map={"": 0})
    pipe = FluxPipeline.from_pretrained(MID, text_encoder_2=te2, transformer=None, vae=None, torch_dtype=torch.float16); pipe.text_encoder.to("cuda:0"); E = {}
    with torch.no_grad():
        for k in keys:
            pe, pp, _ = pipe.encode_prompt(prompt=T[k], prompt_2=T[k], device="cuda:0", max_sequence_length=256); E[k] = (pe.to(torch.float16).cpu(), pp.to(torch.float16).cpu())
    torch.save(E, "/tmp/femb.pt"); print("encoded", len(E), flush=True)
if len(sys.argv) > 1 and sys.argv[1] == "worker": worker(int(sys.argv[2]), json.load(open(sys.argv[3]))); sys.exit(0)
if len(sys.argv) > 1 and sys.argv[1] == "encoder": encoder(json.load(open(sys.argv[2]))); sys.exit(0)

sh("nvidia-smi --query-gpu=name,memory.total --format=csv; free -g; nproc")
sh(f"git clone --depth 1 -b claude/project-thread-onyy0c https://github.com/nicnarendra/the7percentclub-autopost {R}")

PV = None
if JOBN == "st2f":  # story 02 part 5 came out cut short: voice it again as two shorter parts (lines 24-26 and 27-28)
    v = json.load(open(K + "story-02/voice.json", encoding="utf-8")); p5 = v["parts"][4]
    units = [("02_p5a", " ".join(p5[:3])), ("02_p5b", " ".join(p5[3:]))]
    json.dump(units, open("/kaggle/working/units.json", "w"), ensure_ascii=False)
    open("/kaggle/working/job.py", "w").write('''
import json, time, numpy as np, soundfile as sf
from maya3 import Maya3TTS
units = json.load(open("/kaggle/working/units.json"))
tts = Maya3TTS.from_pretrained("maya-research/maya2-native", max_seats=1)
for name, text in units:
    for s in [1, 2, 3]:
        t0 = time.time()
        try:
            a = np.asarray(tts.generate(text, lang="hi", voice="Vaidehi", normalize=True, seed=s), dtype=np.float32)
            sf.write(f"/kaggle/working/out/nar_{name}_{s}.wav", a, 24000); print("take", name, s, round(len(a)/24000, 1), "s in", round(time.time()-t0), "s", flush=True)
        except Exception as e:
            print("take", name, s, "failed", repr(e)[:400], flush=True)
tts.close()
''')
    VOICE = ("pip install -q uv && uv venv -q /tmp/maya && uv pip install -q --python /tmp/maya/bin/python soundfile numpy "
             "\"maya3 @ git+https://github.com/MayaResearch/maya2-native\" --extra-index-url https://download.pytorch.org/whl/cu128 "
             "--index-strategy unsafe-best-match && CUDA_VISIBLE_DEVICES=1 /tmp/maya/bin/python /kaggle/working/job.py")
    PV = subprocess.Popen(f"({VOICE}) > {O}/voice_log.txt 2>&1", shell=True)
sh("pip install -q -U diffusers transformers accelerate bitsandbytes sentencepiece protobuf ftfy imageio imageio-ffmpeg")
L = lines(); ME = G + JOBN + ".py"
need_clip = [x for x in L if not os.path.exists(f"{P}{x[0]}_s1.mp4")]
need_still = [x[0] for x in need_clip if not os.path.exists(f"{P}{x[0]}_1.jpg")]
print("lines", len(L), "need clips", len(need_clip), "need stills", len(need_still), flush=True)
if need_still:
    json.dump(need_still, open("/tmp/ns.json", "w"))
    sh(f"CUDA_VISIBLE_DEVICES=0 {sys.executable} {ME} encoder /tmp/ns.json")
    json.dump(need_still[0::2], open("/tmp/k0.json", "w")); json.dump(need_still[1::2], open("/tmp/k1.json", "w"))
    p0 = subprocess.Popen([sys.executable, ME, "worker", "0", "/tmp/k0.json"], env={**os.environ, "CUDA_VISIBLE_DEVICES": "0"})
    if PV: PV.wait(); print(open(f"{O}/voice_log.txt").read()[-1500:], flush=True)
    p1 = subprocess.Popen([sys.executable, ME, "worker", "1", "/tmp/k1.json"], env={**os.environ, "CUDA_VISIBLE_DEVICES": "1"})
    p0.wait(); p1.wait()
chains = []
for nm, _, a, wide in need_clip:
    img = f"{P}{nm}_1.jpg" if os.path.exists(f"{P}{nm}_1.jpg") else f"{O}/{nm}_1.jpg"
    if not os.path.exists(img): print("no still", nm, flush=True); continue
    chains.append(dict(seeds=[1], W=832 if wide else 480, H=480 if wide else 832, shots=[dict(name=nm, img=img, prompt=a, nf=81)]))
cfg = {"W": 480, "H": 832, "NF": 81, "whisper": False, "style": "3D animated children's film, cute cartoon characters, smooth lively character animation, expressive faces, static camera. ", "chains": chains}
json.dump(cfg, open(G + JOBN + ".json", "w"), ensure_ascii=False, indent=1); json.dump(cfg, open(f"{O}/{JOBN}.json", "w"), ensure_ascii=False, indent=1)
print("animating", len(chains), flush=True)
if PV: PV.wait()
os.environ["ST2B_CFG"] = JOBN + ".json"
sh(f"{sys.executable} {G}st2b.py")
sh(f"ls {O} | wc -l")
print("ALL DONE")
