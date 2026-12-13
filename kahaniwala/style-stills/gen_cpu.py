import sys, time, os, torch
from diffusers import StableDiffusionXLPipeline, EulerAncestralDiscreteScheduler
n, seed = sys.argv[1], int(sys.argv[2])
CH_T="night, moonlight, 2girls, indian little girl and her grandmother holding hands, looking up at huge full moon with smiling face, starry sky, small indian village hut, glowing window, oil lamp, girl with two pigtails red ribbons pink dress, old woman with white hair bun, glasses, maroon sari"
STY={"489":"anime screencap, cinematic lighting, painted background",
 "475":"retro artstyle, 1990s (style), cel shading, thick outlines, flat color",
 "519":"retro artstyle, 1940s (style), watercolor background, classic animation",
 "529":"dynamic angle, from below, wind, vivid colors, dramatic lighting"}
NEG="lowres, bad anatomy, bad hands, text, watermark, signature, frame, border, daytime, japanese architecture, old man, beard, adult girl, worst quality, low quality, nsfw, deformed face"
torch.set_num_threads(os.cpu_count())
t=time.time()
p=StableDiffusionXLPipeline.from_pretrained("cagliostrolab/animagine-xl-4.0",torch_dtype=torch.float32,use_safetensors=True)
p.scheduler=EulerAncestralDiscreteScheduler.from_config(p.scheduler.config)
prompt=f"{STY[n]}, {CH_T}, masterpiece, high score"
print("loaded",round(time.time()-t),"tokens",len(p.tokenizer(prompt).input_ids),flush=True)
t=time.time()
im=p(prompt=prompt,negative_prompt=NEG,width=1216,height=704,num_inference_steps=24,guidance_scale=5.0,
     generator=torch.Generator().manual_seed(seed)).images[0]
os.makedirs("out",exist_ok=True); im.save(f"out/{n}_cpu_{seed}.jpg",quality=92)
print("done",round(time.time()-t),flush=True)
