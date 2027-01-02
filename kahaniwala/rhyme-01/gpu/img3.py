# img3: Johny human toddler + dad stills. Kaggle T4: character/scene images with FLUX.1-schnell (Apache-2.0). Text encoders on CPU (bf16), transformer nf4 on GPU, VAE fp32.
import os, subprocess, sys, time, json
def sh(c):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-2500:], flush=True); return r.returncode
sh("nvidia-smi --query-gpu=name,memory.total --format=csv; free -g; nproc")
sh("pip install -q -U diffusers transformers accelerate bitsandbytes sentencepiece protobuf")
import torch, gc
from diffusers import FluxPipeline, FluxTransformer2DModel, AutoencoderKL, BitsAndBytesConfig
O = "/kaggle/working/out"; os.makedirs(O, exist_ok=True)
from huggingface_hub import snapshot_download
# ungated Apache-2.0 mirror of FLUX.1-schnell (diffusers layout); skip the single-file checkpoints
MID = snapshot_download("unsloth/FLUX.1-schnell", allow_patterns=["model_index.json","scheduler/*","text_encoder/*","text_encoder_2/*","tokenizer/*","tokenizer_2/*","transformer/*","vae/*"])
print("downloaded", MID, flush=True)
STY = "3D animated preschool cartoon still, Pixar quality render, bright saturated pastel colours, soft sunny lighting, cute expressive human characters with big sparkly eyes, natural proportions for a cartoon family. "
JOHNY = "Johny, a cute chubby two-year-old toddler boy with big round brown eyes, rosy cheeks, light brown skin and a fluffy mop of dark curly hair, wearing small orange overalls over a white t-shirt"
PAPA = "his young dad, a tall friendly man with short neat black hair, a short trimmed black beard and kind brown eyes, light brown skin, wearing a green and white checked shirt with rolled-up sleeves"
KIT = "a cosy colourful cartoon kitchen on a sunny morning, mint-green counters, sunny yellow cupboards, a big round glass jar full of white sugar cubes on the counter, potted plants, a round window with blue sky"
P = {
 "sneak": STY + f"Wide shot. {JOHNY} tiptoeing across the kitchen floor toward the counter with the sugar jar, looking back over his shoulder with a mischievous grin. {KIT}. Full body visible.",
 "eat": STY + f"Medium shot. {JOHNY} sits on the kitchen counter next to the open glass sugar jar, holding a sugar cube up to his mouth with both hands, cheeks puffed, white sugar crumbs on his face. {KIT}.",
 "papa_door": STY + f"Medium shot. {PAPA} peeks around the open kitchen doorway, one eyebrow raised, a knowing smile. {KIT}.",
 "turn": STY + f"Medium close-up. {JOHNY} sitting on the kitchen counter beside the sugar jar, freezing and looking toward the camera with a big innocent smile, hiding one hand behind his back, sugar crumbs on his cheek. {KIT}.",
 "papa_point": STY + f"Medium shot. {PAPA} stands in the kitchen with one hand on his hip, pointing at the sugar jar on the counter, a playful questioning face. {KIT}.",
 "cover": STY + f"Medium close-up. {JOHNY} sits on the kitchen counter beside the sugar jar, covering his mouth with both hands, eyes wide and guilty, cheeks puffed. {KIT}.",
 "lean": STY + f"Medium close-up. {PAPA} bends down with his hands on his knees, squinting playfully and suspiciously, face close to the camera. {KIT}.",
 "two": STY + f"Medium two shot. {PAPA} crouches face to face with {JOHNY}, who sits on the kitchen counter beside the sugar jar. Both in profile looking at each other, Papa smiling, Johny with sugar crumbs on his face. {KIT}.",
 "laugh": STY + f"Medium two shot. {JOHNY} sitting on the kitchen counter laughing with his mouth wide open, sugar crumbs falling, and {PAPA} beside him laughing too, both very happy. {KIT}.",
 "hug": STY + f"Medium wide shot. {PAPA} lifts {JOHNY} up high in a happy hug in the middle of the kitchen, both laughing with eyes closed. {KIT}. Full bodies visible.",
}
SEEDS = {k: [1, 2, 3] for k in P}
pipe = FluxPipeline.from_pretrained(MID, transformer=None, vae=None, torch_dtype=torch.bfloat16)
E = {}
with torch.no_grad():
    for k, v in P.items():
        pe, pp, _ = pipe.encode_prompt(prompt=v, prompt_2=v, device="cpu", max_sequence_length=256)
        E[k] = (pe.to(torch.float16), pp.to(torch.float16)); print("encoded", k, pe.shape, flush=True)
del pipe; gc.collect()
q = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.float16)
tr = FluxTransformer2DModel.from_pretrained(MID, subfolder="transformer", quantization_config=q, torch_dtype=torch.float16)
pipe = FluxPipeline.from_pretrained(MID, transformer=tr, text_encoder=None, text_encoder_2=None, tokenizer=None, tokenizer_2=None, vae=None, torch_dtype=torch.float16).to("cuda:0")
vae = AutoencoderKL.from_pretrained(MID, subfolder="vae", torch_dtype=torch.float32).to("cuda:1" if torch.cuda.device_count() > 1 else "cuda:0")
from diffusers.image_processor import VaeImageProcessor
proc = VaeImageProcessor(vae_scale_factor=16)
Wd, Hd = 1344, 768
for k, seeds in SEEDS.items():
    pe, pp = E[k]
    for s in seeds:
        t0 = time.time()
        lat = pipe(prompt_embeds=pe.to("cuda:0"), pooled_prompt_embeds=pp.to("cuda:0"), guidance_scale=0.0, num_inference_steps=4, height=Hd, width=Wd,
                   generator=torch.Generator("cuda:0").manual_seed(s), output_type="latent").images
        lat = pipe._unpack_latents(lat, Hd, Wd, pipe.vae_scale_factor)
        lat = (lat.float() / vae.config.scaling_factor) + vae.config.shift_factor
        with torch.no_grad(): img = vae.decode(lat.to(vae.device), return_dict=False)[0]
        im = proc.postprocess(img, output_type="pil")[0]; im.save(f"{O}/{k}_{s}.jpg", quality=93)
        print(k, s, "nan" if torch.isnan(img).any() else "ok", round(time.time() - t0, 1), "s", flush=True)
print("ALL DONE")
