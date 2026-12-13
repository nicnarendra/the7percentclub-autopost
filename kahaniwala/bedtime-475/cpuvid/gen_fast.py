# CPU image-to-video for one scene with FastWan2.2-TI2V-5B (DMD 3-step, Apache-2.0), fp32 compute. usage: gen_fast.py k
import sys, os, time, types, torch, numpy as np
from PIL import Image
k = int(sys.argv[1]); W, H, NF = int(os.environ.get("VW", 704)), int(os.environ.get("VH", 384)), int(os.environ.get("NF", 81))
STEPS = [int(x) for x in os.environ.get("DMD", "1000,757,522").split(",")]
BASE = "Wan-AI/Wan2.2-TI2V-5B-Diffusers"; FAST = "FastVideo/FastWan2.2-TI2V-5B-FullAttn-Diffusers"; B = "kahaniwala/bedtime-475/"
torch.set_num_threads(os.cpu_count())
os.makedirs("out", exist_ok=True); LOG = open(f"out/log_s{k:02d}.txt", "a")
def log(*a):
    s = time.strftime("%H:%M:%S ") + " ".join(map(str, a)); print(s, flush=True); LOG.write(s + "\n"); LOG.flush()
cands = {8: ["scenes/s08_6.jpg", "anim/in/s08_fb.jpg"], 10: ["scenes/s10_6.jpg", "anim/in/s10_fb.jpg"]}.get(k, [f"anim/in/s{k:02d}.jpg"])
src = next(B + c for c in cands if os.path.exists(B + c)); log("image", src)
im = Image.open(src).convert("RGB"); s = max(W / im.width, H / im.height)
im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
l, t = (im.width - W) // 2, (im.height - H) // 2; im = im.crop((l, t, l + W, t + H))
from diffusers import WanImageToVideoPipeline, AutoencoderKLWan, WanTransformer3DModel
tr = WanTransformer3DModel.from_pretrained(FAST, subfolder="transformer", torch_dtype=torch.float32)
vae = AutoencoderKLWan.from_pretrained(BASE, subfolder="vae", torch_dtype=torch.float32)
pipe = WanImageToVideoPipeline.from_pretrained(BASE, transformer=tr, vae=vae, text_encoder=None, tokenizer=None, torch_dtype=torch.float32)
log("loaded", W, H, NF, STEPS)
sch = pipe.scheduler; gen = torch.Generator().manual_seed(2000 + k)
def set_timesteps(self, n, device=None, **kw):
    self.timesteps = torch.tensor(STEPS, dtype=torch.float32)
def step(self, v, t, x, return_dict=False, **kw):
    ts = [float(a) for a in self.timesteps]; i = ts.index(float(t)); sg = float(t) / 1000.0
    x0 = x.float() - sg * v.float()
    if i == len(ts) - 1: return (x0,)
    s2 = ts[i + 1] / 1000.0; n = torch.randn(x0.shape, generator=gen, dtype=torch.float32)
    return ((1 - s2) * x0 + s2 * n,)
sch.set_timesteps = types.MethodType(set_timesteps, sch); sch.step = types.MethodType(step, sch)
emb = torch.load("emb.pt"); T0 = [time.time()]
def cb(p, i, ts, kw):
    log("step", i, round(time.time() - T0[0])); return kw
lat = pipe(image=im, prompt_embeds=emb[k].float(), height=H, width=W, num_frames=NF, num_inference_steps=len(STEPS),
           guidance_scale=1.0, generator=torch.Generator().manual_seed(1000 + k), output_type="latent", callback_on_step_end=cb).frames
torch.save(lat, f"out/lat_s{k:02d}.pt"); log("latents saved")
import gc; pipe.transformer = None; del tr; gc.collect()
v = pipe.vae
try:
    if os.environ.get("TILE","1")=="1": v.enable_tiling()
except Exception as e: log("no tiling", e)
mean = torch.tensor(v.config.latents_mean).view(1, v.config.z_dim, 1, 1, 1)
std = torch.tensor(v.config.latents_std).view(1, v.config.z_dim, 1, 1, 1)
with torch.no_grad():
    vid = v.decode(lat.float() * std + mean, return_dict=False)[0]
out = pipe.video_processor.postprocess_video(vid, output_type="np")[0]
log("done", round(time.time() - T0[0]), float(np.nan_to_num(out).std()))
fr = (np.clip(np.nan_to_num(out), 0, 1) * 255).astype(np.uint8)
import imageio
w = imageio.get_writer(f"out/clip_s{k:02d}.mp4", fps=24, codec="libx264", quality=9, macro_block_size=16, ffmpeg_params=["-pix_fmt", "yuv420p"])
for f in fr: w.append_data(f)
w.close(); log("saved")
