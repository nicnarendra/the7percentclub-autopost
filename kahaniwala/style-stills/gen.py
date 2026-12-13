import subprocess, sys, os, time, json, threading
subprocess.run([sys.executable,"-m","pip","install","-q","-U","diffusers","transformers","accelerate","safetensors"],check=False)
import torch
from diffusers import StableDiffusionXLPipeline, AutoencoderKL, EulerAncestralDiscreteScheduler
OUT="/kaggle/working"; log=open(f"{OUT}/gen.log","a")
def L(*a):
    s=" ".join(str(x) for x in a); print(s,flush=True); log.write(s+"\n"); log.flush()

SCENE_TAGS=("2girls, little girl, old woman, grandmother and granddaughter, indian, holding hands, looking up, "
 "little girl with black hair in two braided pigtails with red ribbons, pink frock, big expressive eyes, "
 "grandmother with white hair in a bun, round glasses, maroon sari with gold border, kind smile, "
 "outdoors, night, small village house with terracotta tiled roof, glowing window, oil lamp on windowsill, "
 "full moon with a gentle smiling face, starry sky, deep blue sky, wide shot, full body")
SCENE_NL=("A little Indian girl about six years old, black hair in two pigtails tied with red ribbons, pink frock, "
 "holding hands with her elderly Indian grandmother, white hair in a bun, round glasses, maroon sari with a gold border, kind smile, "
 "standing in front of their small whitewashed village house with a terracotta tiled roof and a warm glowing window with a lit clay oil lamp on the sill, "
 "both looking up at a big full moon with a gentle smiling face in a deep blue starry night sky. Wide shot, both characters clearly visible, expressive faces.")
STY={
 "489":("cinematic anime","anime screencap, anime coloring, cinematic lighting, detailed painted background, soft glow, depth of field, film still",
        "Cinematic anime feature film still, soft painted backgrounds, expressive anime characters, cinematic lighting."),
 "475":("hand-inked cel","retro artstyle, 1990s (style), cel shading, thick outlines, flat color, traditional media, hand-drawn animation",
        "Classic hand-inked cel animation frame, bold black ink outlines of varying width, flat cel colours, one hard shadow tone, hand-drawn cartoon."),
 "519":("golden age cel","retro artstyle, 1940s (style), 1950s (style), watercolor background, cel shading, classic animation, storybook",
        "1940s golden age hand-drawn animated feature film still, clean ink lines, two-tone painted characters, lush watercolour painted background, storybook charm."),
 "529":("kinetic action anime","dynamic angle, from below, motion lines, vivid colors, wind, glowing, dramatic lighting, sharp lines, anime screencap",
        "Kinetic action anime key frame, dynamic low angle, wind blowing hair and sari, vivid saturated colours, sharp cel shading, dramatic moon glow."),
}
QUAL="masterpiece, high score, great score, absurdres"
NEG="lowres, bad anatomy, bad hands, extra fingers, missing fingers, text, watermark, signature, logo, blurry, jpeg artifacts, worst quality, low quality, nsfw, scary, deformed face"
SEEDS=[11,22,33,44]
dev=torch.device("cuda:0")
vae=AutoencoderKL.from_pretrained("madebyollin/sdxl-vae-fp16-fix",torch_dtype=torch.float16)
from PIL import Image
done=[]
for mid,tag in [("cagliostrolab/animagine-xl-4.0","ani"),("stabilityai/stable-diffusion-xl-base-1.0","sdxl")]:
    t=time.time()
    p=StableDiffusionXLPipeline.from_pretrained(mid,vae=vae,torch_dtype=torch.float16,use_safetensors=True,
        **({"variant":"fp16"} if tag=="sdxl" else {})).to(dev)
    p.scheduler=EulerAncestralDiscreteScheduler.from_config(p.scheduler.config)
    L("loaded",mid,round(time.time()-t))
    for n,(name,stag,snl) in STY.items():
        prompt = f"{SCENE_TAGS}, {stag}, {QUAL}" if tag=="ani" else f"{snl} {SCENE_NL}"
        for s in SEEDS:
            t=time.time()
            g=torch.Generator(device=dev).manual_seed(s)
            im=p(prompt=prompt,negative_prompt=NEG,width=1344,height=768,num_inference_steps=28,
                 guidance_scale=5.0 if tag=="ani" else 6.5,generator=g).images[0]
            fn=f"{n}_{tag}_{s}.jpg"; im.save(f"{OUT}/{fn}",quality=92)
            done.append(fn); L(fn,round(time.time()-t,1))
    del p; torch.cuda.empty_cache()
json.dump(done,open(f"{OUT}/done.json","w"))
L("ALL DONE",len(done))
