# img5a: Johny toddler + dad stills for verses 5-10. Kaggle T4, FLUX.1-schnell (Apache-2.0).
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
P = {
 "v05_intro": STY + f"Wide shot. {JOHNY} runs across the playground to a wooden bench where a small paper bag of colourful candies sits, grinning mischievously. {PARK}. Full body visible.",
 "v05_call": STY + f"Medium shot. {PAPA} stands in the playground with hands on his hips, looking toward the camera with one eyebrow raised and a knowing smile. {PARK}.",
 "v05_yes": STY + f"Medium close-up. {JOHNY} stands by the red slide with both hands behind his back, smiling a big innocent smile, a little candy stuck on his cheek. {PARK}.",
 "v05_q1": STY + f"Medium shot. {JOHNY} sits on the wooden bench secretly unwrapping a colourful round lollipop, eyes wide and cheeky. {PARK}.",
 "v05_q2": STY + f"Medium close-up. {PAPA} crouches down in the park with his arms crossed, squinting playfully and suspiciously at the camera. {PARK}.",
 "v05_reveal": STY + f"Medium shot. {JOHNY} pulls the front pocket of his overalls inside out and lots of colourful wrapped candies spill out onto the grass, he giggles sheepishly. {PARK}.",
 "v05_laugh": STY + f"Medium two shot. {PAPA} sits on the wooden bench with {JOHNY} on his lap, both laughing happily, colourful candy wrappers on the bench. {PARK}.",
 "v06_intro": STY + f"Medium shot. {PAPA} carries a small plate of orange carrot sticks and green peas to the table where {JOHNY} waits in a yellow high chair. {DIN}.",
 "v06_call": STY + f"Medium shot. {PAPA} stands beside the dining table holding a little spoon, smiling warmly toward the camera. {DIN}.",
 "v06_yes": STY + f"Medium close-up. {JOHNY} sits in a yellow high chair at the table nodding happily with a big smile, a bib around his neck. {DIN}.",
 "v06_q1": STY + f"Medium close-up. {JOHNY} in a yellow high chair happily crunches an orange carrot stick, cheeks full. {DIN}.",
 "v06_q2": STY + f"Close-up. {JOHNY} in a yellow high chair scoops green peas with a little spoon, a few peas on his bib, concentrating. {DIN}.",
 "v06_reveal": STY + f"Medium close-up. {JOHNY} in a yellow high chair proudly holds up an empty clean plate with both hands, beaming. {DIN}.",
 "v06_laugh": STY + f"Medium two shot. {PAPA} sits at the dining table next to {JOHNY} in the high chair, both clapping and laughing. {DIN}.",
 "v07_intro": STY + f"Wide shot. {JOHNY} tiptoes across the living room toward the plain white wall holding a box of colourful crayons, glancing back with a cheeky grin. {LIV}. Full body visible.",
 "v07_call": STY + f"Medium shot. {PAPA} walks into the living room and stops, eyebrows raised in playful surprise, looking toward the camera. {LIV}.",
 "v07_yes": STY + f"Medium close-up. {JOHNY} stands in front of the white wall hiding both hands behind his back, smiling innocently, a crayon mark on his nose. {LIV}.",
 "v07_q1": STY + f"Medium shot. {JOHNY} happily draws a big colourful sun and a little house with crayons on the white wall of the living room. {LIV}.",
 "v07_q2": STY + f"Medium close-up. {PAPA} in the living room folds his arms and tilts his head with a playful knowing smile. {LIV}.",
 "v07_reveal": STY + f"Medium close-up. {JOHNY} opens both hands toward the camera, full of colourful broken crayons, colourful marks on his cheeks, giggling. {LIV}.",
 "v07_laugh": STY + f"Medium two shot. {PAPA} sits on the blue sofa hugging {JOHNY}, both laughing, a colourful crayon drawing of a sun on the white wall behind them. {LIV}.",
 "v08_intro": STY + f"Wide shot. {JOHNY} stands in the middle of a very messy playroom, toy blocks and toys scattered everywhere on the rainbow rug, hands on his cheeks. {PLAY}. Full body visible.",
 "v08_call": STY + f"Medium shot. {PAPA} stands at the playroom door holding the red toy box, smiling encouragingly toward the camera. {PLAY}.",
 "v08_yes": STY + f"Medium close-up. {JOHNY} hugs a brown teddy bear and nods happily. {PLAY}.",
 "v08_q1": STY + f"Medium shot. {JOHNY} picks up colourful toy blocks and drops them into the red toy box, happy and busy. {PLAY}.",
 "v08_q2": STY + f"Medium two shot. {PAPA} kneels on the rainbow rug and puts toys away into the red toy box together with {JOHNY}. {PLAY}.",
 "v08_reveal": STY + f"Medium shot. {JOHNY} stands in the tidy clean playroom with his arms spread wide, proud and beaming, toys neatly on the shelf. {PLAY}. Full body visible.",
 "v08_laugh": STY + f"Medium two shot. {PAPA} kneels and gives {JOHNY} a big high five in the tidy playroom, both laughing. {PLAY}.",
 "v09_intro": STY + f"Medium shot. {JT} plays with a yellow rubber duck in the bathtub, splashing gently and giggling. {TUB}.",
 "v09_call": STY + f"Medium shot. {PAPA} kneels beside the bathtub holding a fluffy white towel, smiling warmly toward the camera. {TUB}.",
 "v09_yes": STY + f"Medium close-up. {JT} nods happily, a blob of bubble foam on top of his curly hair. {TUB}.",
 "v09_q1": STY + f"Medium shot. {JT} splashes water with both hands, bubbles flying, laughing. {TUB}.",
 "v09_q2": STY + f"Medium two shot. {PAPA} gently washes the hair of {JT} with white shampoo foam, the toddler squeezes his eyes shut and smiles. {TUB}.",
 "v09_reveal": STY + f"Close-up. {JT} blows a big shiny rainbow soap bubble from his hands, cheeks puffed, delighted. {TUB}.",
 "v09_laugh": STY + f"Medium two shot. {PAPA} kneels by the bathtub and {JT} puts bubble foam on his dad's nose, both laughing. {TUB}.",
 "v10_intro": STY + f"Wide shot. {JOHNY} climbs onto a kitchen chair reaching toward a big round chocolate cake on the kitchen table, grinning mischievously. {KIT}. Full body visible.",
 "v10_call": STY + f"Medium shot. {PAPA} stands in the kitchen doorway with one eyebrow raised and a knowing smile. {KIT}.",
 "v10_yes": STY + f"Medium close-up. {JOHNY} sits at the kitchen table with his hands behind his back, smiling innocently, a little chocolate on his chin. {KIT}.",
 "v10_q1": STY + f"Medium close-up. {JOHNY} takes a huge bite of a slice of chocolate cake with both hands, eyes closed with joy. {KIT}.",
 "v10_q2": STY + f"Medium close-up. {PAPA} in the kitchen leans forward squinting playfully and suspiciously at the camera. {KIT}.",
 "v10_reveal": STY + f"Close-up. {JOHNY} grins proudly, his whole face, cheeks and nose covered in chocolate cake. {KIT}.",
 "v10_laugh": STY + f"Medium two shot. {PAPA} wipes the chocolate face of {JOHNY} with a napkin, both laughing at the kitchen table. {KIT}.",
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
