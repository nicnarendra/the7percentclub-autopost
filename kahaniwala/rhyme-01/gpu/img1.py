# Kaggle T4: character/scene images with FLUX.1-schnell (Apache-2.0). Text encoders on CPU (bf16), transformer nf4 on GPU, VAE fp32.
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
STY = "3D animated children's movie still, high quality Pixar style render, soft warm global illumination, vibrant cheerful colours, cute expressive characters, Indian village. "
GIRL = "a 6-year-old Indian girl with warm brown skin, big shiny brown eyes, black hair in two long braids tied with red ribbons, wearing a pink frock with white polka dots"
BOY = "her 4-year-old little brother with warm brown skin, big brown eyes, short curly black hair, wearing a plain yellow kurta and blue shorts"
FISH = "a cute shiny orange goldfish wearing a tiny golden crown"
POND = "a small clear blue village pond with pink lotus flowers and green lily pads, a mango tree and a clay-tiled village hut in the background, bright sunny morning"
P = {
 "kids": STY + f"Medium wide shot. {GIRL} and {BOY} stand together on the green grassy edge of {POND}. The boy is crouching at the water's edge, the girl stands beside him, both smiling and looking at {FISH} swimming near the surface right in front of them. Both children fully visible, facing three-quarters toward the camera.",
 "fish": STY + f"Close-up shot of {FISH} with big friendly eyes and long eyelashes, swimming happily at the surface of {POND}, the crown sparkling in the sunlight, lily pads and a pink lotus around her, gentle ripples.",
 "wide": STY + f"Wide shot. {GIRL} and {BOY} stand side by side on the grass beside {POND}, holding hands and smiling at the camera, {FISH} peeking out of the water. Full bodies visible.",
}
SEEDS = {"kids": [1, 2, 3, 4, 5, 6], "fish": [1, 2, 3], "wide": [1, 2]}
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
