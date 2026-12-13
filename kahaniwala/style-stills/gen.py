import subprocess, sys, os, time, json, threading
subprocess.run([sys.executable,"-m","pip","install","-q","-U","diffusers","transformers","accelerate","safetensors"],check=False)
import torch
from diffusers import StableDiffusionXLPipeline, AutoencoderKL, EulerAncestralDiscreteScheduler
OUT="/kaggle/working"; log=open(f"{OUT}/gen.log","a")
def L(*a):
    s=" ".join(str(x) for x in a); print(s,flush=True); log.write(s+"\n"); log.flush()

CH_T="night, moonlight, 2girls, indian little girl and her grandmother holding hands, looking up at huge full moon with smiling face, starry sky, small indian village hut, glowing window, oil lamp, girl with two pigtails red ribbons pink dress, old woman with white hair bun, glasses, maroon sari"
CH_N="Night. A small Indian girl, age 6, two pigtails with red ribbons, pink dress, holds hands with her white-haired grandmother in a maroon sari and round glasses outside their small village hut, both looking up at a huge full moon with a smiling face."
STY={
 "489":("cinematic anime","anime screencap, cinematic lighting, painted background","Cinematic anime film still, painted background."),
 "475":("hand-inked cel","retro artstyle, 1990s (style), cel shading, thick outlines, flat color","Classic hand-inked cel cartoon, bold ink outlines, flat colours."),
 "519":("golden age cel","retro artstyle, 1940s (style), watercolor background, classic animation","1940s hand-drawn animated film still, watercolour background."),
 "529":("kinetic action anime","dynamic angle, from below, wind, vivid colors, dramatic lighting","Dynamic action anime key frame, low angle, wind, vivid colours."),
}
QUAL="masterpiece, high score"
NEG="lowres, bad anatomy, bad hands, text, watermark, signature, frame, border, daytime, japanese architecture, old man, beard, adult girl, worst quality, low quality, nsfw, deformed face"
SEEDS={'ani':[5,6,7,8,9,10],'sdxl':[5,6,7,8]}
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
        prompt = f"{stag}, {CH_T}, {QUAL}" if tag=="ani" else f"{snl} {CH_N}"
        L(n,tag,"tokens",len(p.tokenizer(prompt).input_ids))
        for s in SEEDS[tag]:
            t=time.time()
            g=torch.Generator(device=dev).manual_seed(s)
            im=p(prompt=prompt,negative_prompt=NEG,width=1344,height=768,num_inference_steps=28,
                 guidance_scale=5.0 if tag=="ani" else 6.5,generator=g).images[0]
            fn=f"{n}_{tag}_{s}.jpg"; im.save(f"{OUT}/{fn}",quality=92)
            done.append(fn); L(fn,round(time.time()-t,1))
    del p; torch.cuda.empty_cache()
json.dump(done,open(f"{OUT}/done.json","w"))
L("ALL DONE",len(done))
