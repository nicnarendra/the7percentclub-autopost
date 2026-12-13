#!/usr/bin/env python3
# Kahani Wala "Meenu" #475: image-to-video for every sentence with Wan2.2-TI2V-5B (Apache-2.0)
# on Kaggle 2x T4. Each GPU process animates its own list of scenes.
import subprocess, sys, os, time, json, gc, math, traceback
if __name__ == "__main__":
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-U", "diffusers>=0.35.1", "transformers>=4.51",
                    "accelerate", "ftfy", "imageio", "imageio-ffmpeg", "sentencepiece"], check=False)
import torch, numpy as np, urllib.request
from PIL import Image

OUT = "/kaggle/working"
LOG = open(f"{OUT}/run.log", "a")
def log(*a):
    s = time.strftime("%H:%M:%S ") + " ".join(str(x) for x in a)
    print(s, flush=True); LOG.write(s + "\n"); LOG.flush()

MID = "Wan-AI/Wan2.2-TI2V-5B-Diffusers"
RAW = "https://raw.githubusercontent.com/nicnarendra/the7percentclub-autopost/claude/project-thread-twqjy5/kahaniwala/bedtime-475/"
W, H = 960, 544
DUR = [6.05, 4.76, 4.10, 5.08, 3.72, 4.09, 5.97, 4.58, 4.81, 5.59, 4.46, 7.26]
STY = "2D hand-drawn cel animation, 1990s anime style, thick outlines, flat colors, smooth fluid character animation. "
G = "the little Indian girl with black twin braids, red ribbons and a pink dress"
N = "the old grandmother with white hair, round glasses and a maroon sari"
P = {
 1: f"{G} smiles, waves her hand and skips a step in front of her small village mud house, her braids swing, palm leaves sway in the evening breeze.",
 2: f"At night in a dark room, {G} lies in bed wide awake, she blinks her big eyes, turns her head on the pillow and looks around, unable to sleep.",
 3: "The big full moon with a gentle face glows alone in the dark night sky above the village, the moon slowly blinks and looks lonely, thin clouds drift past, palm trees sway.",
 4: f"{G} stands at the window and looks up at the moon, she rests her chin on her hands and tilts her head thoughtfully, her braids sway.",
 5: f"{G} tiptoes quietly across the room toward {N}, the grandmother turns her head and smiles at her.",
 6: f"{N} smiles warmly and lights a small clay oil lamp, the flame flickers to life and glows, {G} leans closer and watches with wonder.",
 7: f"{G} gently places the glowing oil lamp on the windowsill, then looks up at the moon and waves goodnight, the flame flickers.",
 8: f"{G} looks up at the night sky, one star twinkles, then a second star sparkles, then a third star shines, she points up at them happily.",
 9: "Countless stars appear one after another and twinkle across the night sky above the village, the big moon smiles, a shooting star crosses the sky.",
 10: f"{G} at the window smiles happily up at the smiling moon, she sways joyfully, the oil lamp flame flickers.",
 11: f"{G} sleeps peacefully in bed, her chest rises and falls with slow breathing, she smiles in her sleep, soft moonlight glows.",
 12: "The village house at night with a warm glowing window and an oil lamp, the smiling moon glows above, fireflies drift, stars twinkle, slow camera push in.",
}
NEG = ("色调艳丽, 过曝, 静态, 细节模糊不清, 字幕, 风格, 作品, 画作, 画面, 静止, 整体发灰, 最差质量, 低质量, JPEG压缩残留, 丑陋的, 残缺的, "
       "多余的手指, 画得不好的手部, 画得不好的脸部, 畸形的, 毁容的, 形态畸形的肢体, 手指融合, 静止不动的画面, 杂乱的背景, 三条腿, 背景人很多, 倒着走, "
       "photorealistic, 3d render, text, watermark, morphing face")
SRC = {8: ["scenes/s08_6.jpg", "anim/in/s08_fb.jpg"], 10: ["scenes/s10_6.jpg", "anim/in/s10_fb.jpg"]}
ORDER = {0: [6, 1, 3, 5, 9, 8], 1: [4, 2, 7, 11, 12, 10]}

def frames_for(k):
    n = int(math.ceil(DUR[k-1] * 24)) + 12
    n = 4 * int(math.ceil((n - 1) / 4)) + 1
    return min(n, 121)

def get_image(k):
    for rel in SRC.get(k, [f"anim/in/s{k:02d}.jpg"]):
        try:
            p = f"/tmp/in_{k}.jpg"; urllib.request.urlretrieve(RAW + rel + f"?t={int(time.time())}", p)
            im = Image.open(p).convert("RGB"); log("scene", k, "image", rel); break
        except Exception as e:
            log("scene", k, "no", rel, e)
    sw, sh = im.size; s = max(W / sw, H / sh)
    im = im.resize((round(sw * s), round(sh * s)), Image.LANCZOS)
    l, t = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((l, t, l + W, t + H))

def encode_prompts():
    from transformers import AutoTokenizer, UMT5EncoderModel
    tok = AutoTokenizer.from_pretrained(MID, subfolder="tokenizer")
    te = UMT5EncoderModel.from_pretrained(MID, subfolder="text_encoder", torch_dtype=torch.float32,
                                          device_map="auto", max_memory={0: "13GiB", 1: "13GiB", "cpu": "20GiB"})
    def enc(text):
        x = tok([text], padding="max_length", max_length=512, truncation=True, add_special_tokens=True, return_tensors="pt")
        m = x.attention_mask; L = int(m.sum())
        with torch.no_grad():
            e = te(x.input_ids.to("cuda:0"), m.to("cuda:0")).last_hidden_state.float().cpu()
        e = e[:, :L]; return torch.cat([e, e.new_zeros(1, 512 - L, e.shape[-1])], 1)
    emb = {k: enc(STY + v) for k, v in P.items()}
    emb["neg"] = enc(NEG)
    torch.save(emb, "/tmp/emb.pt")
    log("prompts encoded", {k: float(v.abs().max()) for k, v in emb.items()})
    del te; gc.collect(); torch.cuda.empty_cache()

def save_mp4(frames, path):
    import imageio
    w = imageio.get_writer(path, fps=24, codec="libx264", quality=9, macro_block_size=16, ffmpeg_params=["-pix_fmt", "yuv420p"])
    for f in frames: w.append_data(f)
    w.close()

def worker(gpu):
    from diffusers import WanImageToVideoPipeline, AutoencoderKLWan
    t0 = time.time()
    while gpu == 1 and not os.path.exists("/tmp/gpu0_loaded") and time.time() - t0 < 1200: time.sleep(5)
    dev = f"cuda:{gpu}"; emb = torch.load("/tmp/emb.pt")
    def load(dtype):
        vae = AutoencoderKLWan.from_pretrained(MID, subfolder="vae", torch_dtype=torch.float32)
        p = WanImageToVideoPipeline.from_pretrained(MID, vae=vae, text_encoder=None, tokenizer=None, torch_dtype=dtype)
        p.to(dev)
        try: p.vae.enable_tiling()
        except Exception as e: log("tiling off", e)
        return p
    dtype = torch.float16; pipe = load(dtype); log("gpu", gpu, "loaded", dtype)
    open(f"/tmp/gpu{gpu}_loaded", "w").close()
    for k in ORDER[gpu]:
        for attempt in range(2):
            try:
                t0 = time.time(); img = get_image(k); nf = frames_for(k)
                img.save(f"{OUT}/in_s{k:02d}.jpg", quality=92)
                out = pipe(image=img, prompt_embeds=emb[k].to(dev, dtype), negative_prompt_embeds=emb["neg"].to(dev, dtype),
                           height=H, width=W, num_frames=nf, num_inference_steps=25, guidance_scale=5.0,
                           generator=torch.Generator(dev).manual_seed(1000 + k), output_type="np").frames[0]
                bad = (not np.isfinite(out).all()) or float(out.std()) < 0.02
                log("gpu", gpu, "scene", k, "frames", nf, "secs", round(time.time() - t0), "std", float(np.nan_to_num(out).std()), "bad", bad)
                if bad and dtype == torch.float16:
                    del pipe; gc.collect(); torch.cuda.empty_cache(); dtype = torch.bfloat16; pipe = load(dtype)
                    log("gpu", gpu, "switched to bf16"); continue
                fr = (np.clip(np.nan_to_num(out), 0, 1) * 255).astype(np.uint8)
                save_mp4(fr, f"{OUT}/clip_s{k:02d}.mp4"); log("saved", k); break
            except Exception as e:
                log("gpu", gpu, "scene", k, "error", repr(e)); traceback.print_exc(); gc.collect(); torch.cuda.empty_cache()

if __name__ == "__main__":
    log("start", torch.cuda.device_count(), [torch.cuda.get_device_name(i) for i in range(torch.cuda.device_count())])
    from huggingface_hub import snapshot_download
    snapshot_download(MID); log("downloaded")
    encode_prompts()
    import torch.multiprocessing as mp
    ng = min(2, torch.cuda.device_count())
    if ng >= 2:
        ps = [mp.get_context("spawn").Process(target=worker, args=(g,)) for g in range(2)]
        for p in ps: p.start()
        for p in ps: p.join()
    else:
        ORDER[0] = ORDER[0] + ORDER[1]; worker(0)
    json.dump({"clips": sorted(f for f in os.listdir(OUT) if f.startswith("clip_"))}, open(f"{OUT}/done.json", "w"))
    log("done")
