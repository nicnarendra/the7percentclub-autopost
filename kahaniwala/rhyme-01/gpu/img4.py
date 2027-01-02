# img4: Johny toddler + dad stills for verses 2-4 (garden ice cream, bedtime cookies, morning teeth). Kaggle T4: character/scene images with FLUX.1-schnell (Apache-2.0). Text encoders on CPU (bf16), transformer nf4 on GPU, VAE fp32.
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
GAR = "a bright sunny cartoon back garden with green grass, a red and white picnic blanket, colourful flowers, a small white fence and a blue sky with fluffy clouds"
BED = "a cosy cartoon child's bedroom at night, soft warm lamp light, a small bed with a blue blanket, a big round window with a smiling moon and stars, toys on a shelf"
BATH = "a bright clean cartoon bathroom in the morning, white and aqua tiles, a small sink with a mirror, a little wooden step stool, toothbrushes in a cup, sunlight through a small window"
JP = JOHNY.replace("small orange overalls over a white t-shirt", "light blue pyjamas with little yellow stars")
P = {
 "g_sneak": STY + f"Wide shot. {JOHNY} tiptoes across the grass to a little cooler box on the picnic blanket and pulls out a big strawberry ice cream cone, grinning mischievously. {GAR}. Full body visible.",
 "g_eat": STY + f"Medium shot. {JOHNY} sits on the picnic blanket licking a big pink strawberry ice cream cone, ice cream on his nose and cheeks, very happy. {GAR}.",
 "g_papa": STY + f"Medium shot. {PAPA} stands by the little garden fence holding a watering can, looking toward the camera with one eyebrow raised and a knowing smile. {GAR}.",
 "g_turn": STY + f"Medium close-up. {JOHNY} sits on the picnic blanket hiding the ice cream cone behind his back, smiling a big innocent smile, a dot of pink ice cream on his nose. {GAR}.",
 "g_point": STY + f"Medium shot. {PAPA} in the garden points one finger playfully toward the camera, tilting his head with a playful questioning face. {GAR}.",
 "g_lean": STY + f"Medium close-up. {PAPA} bends down on the grass with hands on his knees, squinting playfully and suspiciously, face close to the camera. {GAR}.",
 "g_hands": STY + f"Medium close-up. {JOHNY} sits on the picnic blanket holding up both open hands toward the camera, his hands and cheeks sticky with pink melted ice cream, giggling. {GAR}.",
 "g_laugh": STY + f"Medium two shot. {PAPA} sits on the picnic blanket next to {JOHNY}, both laughing happily, the toddler has pink ice cream on his face. {GAR}.",
 "b_sneak": STY + f"Medium shot. {JP} sits up in his bed under the blue blanket, secretly eating a chocolate chip cookie, cookie crumbs on the blanket, eyes wide and cheeky. {BED}.",
 "b_papa": STY + f"Medium shot. {PAPA} stands in the open bedroom doorway at night with warm light behind him, one eyebrow raised and a gentle knowing smile. {BED}.",
 "b_turn": STY + f"Medium close-up. {JP} lies in bed with the blanket pulled up to his chin, pretending to be asleep, peeking with one eye open, cookie crumbs on his cheek. {BED}.",
 "b_point": STY + f"Medium shot. {PAPA} stands beside the small bed pointing at cookie crumbs on the blue blanket, with a playful questioning face. {BED}.",
 "b_lean": STY + f"Medium close-up. {PAPA} leans over the small bed, squinting playfully and suspiciously, face close to the camera, soft lamp light. {BED}.",
 "b_cover": STY + f"Medium close-up. {JP} sits in bed covering his mouth with both hands, eyes wide and guilty, cheeks puffed, cookie crumbs on the blanket. {BED}.",
 "b_pillow": STY + f"Medium shot. {JP} sits in bed lifting up his pillow to show a little pile of chocolate chip cookies hidden underneath, smiling sheepishly. {BED}.",
 "b_laugh": STY + f"Medium two shot. {PAPA} sits on the edge of the small bed hugging {JP}, both laughing, the moon smiling in the window. {BED}.",
 "t_brush": STY + f"Medium shot. {JOHNY} stands on a little wooden step stool at the bathroom sink brushing his teeth with a small blue toothbrush, white foam around his mouth, happy. {BATH}.",
 "t_papa": STY + f"Medium shot. {PAPA} peeks into the bathroom doorway with a big proud smile, holding a towel over his shoulder. {BATH}.",
 "t_yes": STY + f"Medium close-up. {JOHNY} on the step stool nods happily with white toothpaste foam on his mouth, giving a big thumbs up, toothbrush in the other hand. {BATH}.",
 "t_both": STY + f"Medium two shot. {PAPA} and {JOHNY} stand side by side at the bathroom sink brushing their teeth together, foam on their mouths, smiling at each other in the mirror. {BATH}.",
 "t_smile": STY + f"Close-up. {JOHNY} shows a huge proud smile with sparkling clean white baby teeth, eyes squeezed happily. {BATH}.",
 "t_hug": STY + f"Medium shot. {PAPA} lifts {JOHNY} up in a happy hug in the bathroom, both laughing with clean shiny smiles. {BATH}.",
 "t_wave": STY + f"Medium two shot. {PAPA} holds {JOHNY} on his hip and both wave happily at the camera, big smiles, sunny morning. {BATH}.",
}
SEEDS = {k: [1, 2] for k in P}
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
