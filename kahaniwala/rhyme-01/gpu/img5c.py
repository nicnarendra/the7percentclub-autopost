# img5c: redraws; Johny toddler + dad stills for verses 5-10. Kaggle T4, FLUX.1-schnell (Apache-2.0).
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
KIT = "a cosy colourful cartoon kitchen on a sunny morning, mint-green counters, sunny yellow cupboards, potted plants, a round window with blue sky"
GAR = "a bright sunny cartoon back garden with green grass, colourful flowers, a small white fence and a blue sky with fluffy clouds"
BED = "a cosy cartoon child's bedroom at night, soft warm lamp light, a small bed with a blue blanket, a big round window with a smiling moon and stars, toys on a shelf"
PARK = "a sunny cartoon playground park with green grass, a red slide, a yellow swing set, a wooden bench and big shady trees"
DIN = "a bright cartoon dining room with a small wooden table, a yellow high chair and a window with white curtains"
LIV = "a cosy cartoon living room with a soft blue sofa, a plain white wall, a round rug and a few toys on the floor"
PLAY = "a colourful cartoon playroom with toy blocks, a teddy bear, a red toy box and a rainbow rug"
TUB = "a bright cartoon bathroom with a white bathtub full of foamy bubbles, a yellow rubber duck and aqua tiles"
RAIN = "a cartoon front yard of a cosy house on a rainy day, light rain, big shiny puddles on the path, green bushes"
BEACH = "a sunny cartoon beach with golden sand, gentle blue waves, a red and white striped umbrella and seashells"
JP = JOHNY.replace("small orange overalls over a white t-shirt", "light blue pyjamas with little yellow stars")
JR = JOHNY.replace("small orange overalls over a white t-shirt", "a bright yellow raincoat and little red rain boots")
JB = JOHNY.replace("small orange overalls over a white t-shirt", "orange swim shorts and a white t-shirt")
JT = JOHNY.replace(", wearing small orange overalls over a white t-shirt", "") + ", sitting in a bubble bath with only his head, shoulders and arms above the foam"
DAD = "a young dad, a tall friendly man with short neat black hair, a short trimmed black beard and kind brown eyes, light brown skin, wearing a green and white checked shirt with rolled-up sleeves"
SON = "his little son Johny, a cute chubby two-year-old toddler boy with big round brown eyes, rosy cheeks, light brown skin and a fluffy mop of dark curly hair"
P = {
 "v05_call": STY + "A single man alone in the picture: " + DAD + ", standing with his hands on his hips, one eyebrow raised and a knowing smile, looking at the camera. " + PARK + ". He is the only person in the scene, no children, no other people.",
 "v06_call": STY + "A single man alone in the picture: " + DAD + ", standing beside the dining table holding up a little spoon, smiling warmly at the camera. " + DIN + ". He is the only person in the scene, no children, no other people.",
 "v07_call": STY + "A single man alone in the picture: " + DAD + ", standing in the living room with his eyebrows raised in playful surprise, looking at the camera. " + LIV + ". He is the only person in the scene, no children, no other people.",
 "v08_call": STY + "A single man alone in the picture: " + DAD + ", standing at the playroom door holding a red toy box, smiling encouragingly at the camera. " + PLAY + ". He is the only person in the scene, no children, no other people.",
 "v09_call": STY + "A single man alone in the picture: " + DAD + ", kneeling beside the bathtub holding a fluffy white towel, smiling warmly at the camera. " + TUB + ". He is the only person in the scene, no children, no other people.",
 "v10_call": STY + "A single man alone in the picture: " + DAD + ", standing in the kitchen doorway with one eyebrow raised and a knowing smile, looking at the camera. " + KIT + ". He is the only person in the scene, no children, no other people.",
 "v11_call": STY + "A single man alone in the picture: " + DAD + ", standing at the front door under a big blue umbrella, smiling at the camera. " + RAIN + ". He is the only person in the scene, no children, no other people.",
 "v12_call": STY + "A single man alone in the picture: " + DAD + ", sitting under the striped beach umbrella, waving and smiling at the camera. " + BEACH + ". He is the only person in the scene, no children, no other people.",
 "v13_call": STY + "A single man alone in the picture: " + DAD + ", standing beside the yellow swing set, smiling and waving at the camera. " + PARK + ". He is the only person in the scene, no children, no other people.",
 "v14_call": STY + "A single man alone in the picture: " + DAD + ", standing at the kitchen counter holding a big mixing bowl and a wooden spoon, smiling at the camera. " + KIT + ". He is the only person in the scene, no children, no other people.",
 "v15_call": STY + "A single man alone in the picture: " + DAD + ", standing in the garden holding a big green watering can, smiling at the camera. " + GAR + ". He is the only person in the scene, no children, no other people.",
 "v16_call": STY + "A single man alone in the picture: " + DAD + ", sitting on the edge of a small child's bed holding a picture storybook, smiling gently at the camera. " + BED + ". He is the only person in the scene, no children, no other people.",
 "v05_q2": STY + "A single man alone in the picture: " + DAD + ", crouching down with his arms crossed, squinting playfully and suspiciously at the camera. " + PARK + ". He is the only person in the scene, no children, no other people.",
 "v07_q2": STY + "A single man alone in the picture: " + DAD + ", with his arms folded and his head tilted, giving a playful knowing smile at the camera. " + LIV + ". He is the only person in the scene, no children, no other people.",
 "v10_q2": STY + "A single man alone in the picture: " + DAD + ", leaning forward with a playful suspicious squint, wagging one finger. " + KIT + ". He is the only person in the scene, no children, no other people.",
 "v14_intro": STY + "A single man alone in the picture: " + DAD + ", taking a tray of golden round cookies out of the oven with oven mitts, warm steam rising, smiling. " + KIT + ". He is the only person in the scene, no children, no other people.",
 "v06_intro": STY + "Exactly two characters, a dad and his toddler son: " + DAD + ", and " + SON + ", wearing small orange overalls over a white t-shirt, sitting in a yellow high chair. In the picture the dad sets down a small plate of carrot sticks and green peas in front of his son, who claps excitedly. " + DIN + ". Only these two people.",
 "v08_q2": STY + "Exactly two characters, a dad and his toddler son: " + DAD + ", and " + SON + ", wearing small orange overalls over a white t-shirt. In the picture both kneel on the rainbow rug and put toys into a red toy box together, smiling at each other. " + PLAY + ". Only these two people.",
 "v10_laugh": STY + "Exactly two characters, a dad and his toddler son: " + DAD + ", and " + SON + ", wearing small orange overalls over a white t-shirt, chocolate on his cheeks. In the picture the dad wipes his son's face with a napkin at the kitchen table, both laughing. " + KIT + ". Only these two people.",
 "v11_laugh": STY + "Exactly two characters, a dad and his toddler son: " + DAD + ", and " + SON + ", wearing a bright yellow raincoat and little red rain boots. In the picture the dad holds a big blue umbrella over his son in the light rain, both laughing. " + RAIN + ". Only these two people.",
 "v12_q2": STY + "Exactly two characters, a dad and his toddler son: " + DAD + ", and " + SON + ", wearing orange swim shorts and a white t-shirt. In the picture both kneel on the sand and pat wet sand into a sandcastle together, smiling. " + BEACH + ". Only these two people.",
 "v12_laugh": STY + "Exactly two characters, a dad and his toddler son: " + DAD + ", and " + SON + ", wearing orange swim shorts and a white t-shirt. In the picture both sit on the sand laughing as a gentle wave washes over their feet. " + BEACH + ". Only these two people.",
 "v14_laugh": STY + "Exactly two characters, a dad and his toddler son: " + DAD + ", and " + SON + ", wearing small orange overalls over a white t-shirt, flour on his cheeks. In the picture both stand at the kitchen counter laughing in a little puff of white flour. " + KIT + ". Only these two people.",
 "v15_q2": STY + "Exactly two characters, a dad and his toddler son: " + DAD + ", and " + SON + ", wearing small orange overalls over a white t-shirt. In the picture the dad with a big green watering can and the son with a small yellow watering can water colourful flowers together, smiling at each other. " + GAR + ". Only these two people.",
 "v15_laugh": STY + "Exactly two characters, a dad and his toddler son: " + DAD + ", and " + SON + ", wearing small orange overalls over a white t-shirt. In the picture both laugh as sparkling water sprinkles over them. " + GAR + ". Only these two people.",
 "v16_intro": STY + "Exactly two characters, a dad and his toddler son: " + DAD + ", and " + SON + ", wearing light blue pyjamas with little yellow stars. In the picture the dad carries his sleepy son in his arms into the bedroom, the son rubs his eyes. " + BED + ". Only these two people.",
 "v16_yes": STY + "A single toddler alone in the picture: Johny, a cute chubby two-year-old toddler boy with big round brown eyes, rosy cheeks, light brown skin and a fluffy mop of dark curly hair, wearing light blue pyjamas with little yellow stars, sitting up in his small bed, smiling a sleepy happy smile with his eyes half closed. " + BED + ". He is the only person in the scene.",
 "v16_q1": STY + "A single toddler alone in the picture: Johny, a cute chubby two-year-old toddler boy with big round brown eyes, rosy cheeks, light brown skin and a fluffy mop of dark curly hair, wearing light blue pyjamas with little yellow stars, climbing into his small bed and pulling up the blue blanket, smiling sleepily. " + BED + ". He is the only person in the scene.",
}
TWOK = ['v06_intro', 'v08_q2', 'v10_laugh', 'v11_laugh', 'v12_laugh', 'v12_q2', 'v14_laugh', 'v15_laugh', 'v15_q2', 'v16_intro']
SEEDS = {k: ([1, 2, 3, 4] if k in TWOK else [1, 2, 3]) for k in P}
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
