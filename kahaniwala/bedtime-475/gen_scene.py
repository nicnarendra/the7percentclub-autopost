import sys, time, os, torch
from diffusers import StableDiffusionXLPipeline, EulerAncestralDiscreteScheduler
from scenes import S, NEG
k=int(sys.argv[1]); seed=int(sys.argv[2])
torch.set_num_threads(os.cpu_count())
p=StableDiffusionXLPipeline.from_pretrained("cagliostrolab/animagine-xl-4.0",torch_dtype=torch.float32,use_safetensors=True)
p.scheduler=EulerAncestralDiscreteScheduler.from_config(p.scheduler.config)
prompt=S[k]+", masterpiece"
print("tokens",len(p.tokenizer(prompt).input_ids),flush=True)
t=time.time()
im=p(prompt=prompt,negative_prompt=NEG,width=1216,height=704,num_inference_steps=22,guidance_scale=5.0,
     generator=torch.Generator().manual_seed(seed)).images[0]
os.makedirs("out",exist_ok=True); im.save(f"out/s{k:02d}_{seed}.jpg",quality=93)
print("done",round(time.time()-t),flush=True)
