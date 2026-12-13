# CPU image-to-video for one scene with Wan2.2-TI2V-5B (Apache-2.0), bf16. usage: gen.py k
import sys, os, time, math, torch, numpy as np
from PIL import Image
k = int(sys.argv[1]); W, H, NF, STEPS = int(os.environ.get("VW", 640)), int(os.environ.get("VH", 352)), int(os.environ.get("NF", 65)), int(os.environ.get("STEPS", 20))
MID = "Wan-AI/Wan2.2-TI2V-5B-Diffusers"; B = "kahaniwala/bedtime-475/"
torch.set_num_threads(os.cpu_count())
os.makedirs("out", exist_ok=True); LOG = open(f"out/log_s{k:02d}.txt", "a")
def log(*a):
    s = time.strftime("%H:%M:%S ") + " ".join(map(str, a)); print(s, flush=True); LOG.write(s + "\n"); LOG.flush()
cands = {8: ["scenes/s08_6.jpg", "anim/in/s08_fb.jpg"], 10: ["scenes/s10_6.jpg", "anim/in/s10_fb.jpg"]}.get(k, [f"anim/in/s{k:02d}.jpg"])
src = next(B + c for c in cands if os.path.exists(B + c)); log("image", src)
im = Image.open(src).convert("RGB"); s = max(W / im.width, H / im.height)
im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
l, t = (im.width - W) // 2, (im.height - H) // 2; im = im.crop((l, t, l + W, t + H))
from diffusers import WanImageToVideoPipeline, AutoencoderKLWan
vae = AutoencoderKLWan.from_pretrained(MID, subfolder="vae", torch_dtype=torch.float32)
pipe = WanImageToVideoPipeline.from_pretrained(MID, vae=vae, text_encoder=None, tokenizer=None, torch_dtype=torch.bfloat16)
log("loaded", W, H, NF, STEPS)
emb = torch.load("emb.pt"); T0 = [time.time()]
def cb(p, i, ts, kw):
    log("step", i, round(time.time() - T0[0])); return kw
out = pipe(image=im, prompt_embeds=emb[k].to(torch.bfloat16), negative_prompt_embeds=emb["neg"].to(torch.bfloat16),
           height=H, width=W, num_frames=NF, num_inference_steps=STEPS, guidance_scale=5.0,
           generator=torch.Generator().manual_seed(1000 + k), output_type="np", callback_on_step_end=cb).frames[0]
log("done", round(time.time() - T0[0]), float(np.nan_to_num(out).std()))
fr = (np.clip(np.nan_to_num(out), 0, 1) * 255).astype(np.uint8)
import imageio
w = imageio.get_writer(f"out/clip_s{k:02d}.mp4", fps=24, codec="libx264", quality=9, macro_block_size=16, ffmpeg_params=["-pix_fmt", "yuv420p"])
for f in fr: w.append_data(f)
w.close(); log("saved")
