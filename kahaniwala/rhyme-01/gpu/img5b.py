# img5b: Johny toddler + dad stills for verses 11-16. Kaggle T4, FLUX.1-schnell (Apache-2.0).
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
 "v11_intro": STY + f"Wide shot. {JR} runs out of the front door into the light rain with his arms up, excited. {RAIN}. Full body visible.",
 "v11_call": STY + f"Medium shot. {PAPA} stands at the front door holding a big blue umbrella, smiling toward the camera. {RAIN}.",
 "v11_yes": STY + f"Medium close-up. {JR} nods happily in the rain, raindrops on his raincoat hood. {RAIN}.",
 "v11_q1": STY + f"Medium shot. {JR} jumps with both feet into a big shiny puddle, laughing. {RAIN}. Full body visible.",
 "v11_q2": STY + f"Medium shot. {JR} lifts one foot to proudly show his little red rain boot, wobbling and giggling. {RAIN}. Full body visible.",
 "v11_reveal": STY + f"Medium shot. {JR} lands in a puddle making a huge water splash all around him, delighted. {RAIN}. Full body visible.",
 "v11_laugh": STY + f"Medium two shot. {PAPA} holds a big blue umbrella over {JR} in the rain, both laughing, raindrops all around. {RAIN}.",
 "v12_intro": STY + f"Wide shot. {JB} runs across the golden sand toward the gentle blue waves holding a little red bucket. {BEACH}. Full body visible.",
 "v12_call": STY + f"Medium shot. {PAPA} sits under the striped beach umbrella waving and smiling toward the camera. {BEACH}.",
 "v12_yes": STY + f"Medium close-up. {JB} sits on the sand holding a little red spade, nodding happily. {BEACH}.",
 "v12_q1": STY + f"Medium shot. {JB} digs in the golden sand with a little red spade, sand flying. {BEACH}.",
 "v12_q2": STY + f"Medium two shot. {PAPA} and {JB} pat sand into a sandcastle together on the beach. {BEACH}.",
 "v12_reveal": STY + f"Medium shot. {JB} stands proudly next to a big sandcastle with towers and a little flag, arms up. {BEACH}.",
 "v12_laugh": STY + f"Medium two shot. {PAPA} and {JB} sit on the sand laughing as a gentle wave washes over their feet. {BEACH}.",
 "v13_intro": STY + f"Wide shot. {PAPA} and {JOHNY} walk hand in hand into the sunny playground, the toddler skipping happily. {PARK}. Full body visible.",
 "v13_call": STY + f"Medium shot. {PAPA} stands beside the yellow swing set smiling and waving toward the camera. {PARK}.",
 "v13_yes": STY + f"Medium close-up. {JOHNY} sits on a yellow swing holding the chains, nodding happily. {PARK}.",
 "v13_q1": STY + f"Medium shot. {PAPA} gently pushes {JOHNY} on the yellow swing, the toddler laughing. {PARK}.",
 "v13_q2": STY + f"Medium shot. {JOHNY} swings high on the yellow swing with his legs kicking, big joyful smile, blue sky behind. {PARK}.",
 "v13_reveal": STY + f"Medium shot. {JOHNY} slides down the red slide with his arms up, laughing with delight. {PARK}. Full body visible.",
 "v13_laugh": STY + f"Medium two shot. {PAPA} catches {JOHNY} at the bottom of the red slide and lifts him up, both laughing. {PARK}.",
 "v14_intro": STY + f"Medium shot. {PAPA} takes a tray of golden round cookies out of the oven with oven mitts, warm steam rising. {KIT}.",
 "v14_call": STY + f"Medium shot. {PAPA} stands at the kitchen counter holding a big mixing bowl and a wooden spoon, smiling toward the camera. {KIT}.",
 "v14_yes": STY + f"Medium close-up. {JOHNY} stands on a little stool at the counter nodding happily, a dot of white flour on his nose. {KIT}.",
 "v14_q1": STY + f"Medium two shot. {PAPA} and {JOHNY} stand at the kitchen counter cracking an egg into a big mixing bowl together. {KIT}.",
 "v14_q2": STY + f"Medium close-up. {JOHNY} stirs cookie dough in a big mixing bowl with a wooden spoon, concentrating, flour on his cheeks. {KIT}.",
 "v14_reveal": STY + f"Close-up. {JOHNY} takes a bite of a warm golden cookie and smiles with his eyes closed, crumbs on his chin. {KIT}.",
 "v14_laugh": STY + f"Medium two shot. {PAPA} and {JOHNY} laugh at the kitchen counter in a little puff of white flour. {KIT}.",
 "v15_intro": STY + f"Wide shot. {JOHNY} runs across the garden grass toward a bed of colourful flowers, a little butterfly flying nearby. {GAR}. Full body visible.",
 "v15_call": STY + f"Medium shot. {PAPA} stands in the garden holding a big green watering can, smiling toward the camera. {GAR}.",
 "v15_yes": STY + f"Medium close-up. {JOHNY} holds a small yellow watering can and nods happily. {GAR}.",
 "v15_q1": STY + f"Medium shot. {JOHNY} waters bright colourful flowers with a small yellow watering can, water sprinkling. {GAR}.",
 "v15_q2": STY + f"Medium two shot. {PAPA} and {JOHNY} water the flowers together with their watering cans, smiling at each other. {GAR}.",
 "v15_reveal": STY + f"Medium close-up. {JOHNY} holds up one big bright yellow sunflower toward the camera, beaming proudly. {GAR}.",
 "v15_laugh": STY + f"Medium two shot. {PAPA} and {JOHNY} laugh as water sprinkles over them in the sunny garden. {GAR}.",
 "v16_intro": STY + f"Medium shot. {PAPA} carries a sleepy {JP} into the bedroom, the toddler rubbing his eyes. {BED}.",
 "v16_call": STY + f"Medium shot. {PAPA} sits on the edge of the small bed holding a picture storybook, smiling gently toward the camera. {BED}.",
 "v16_yes": STY + f"Medium close-up. {JP} sits in bed and nods sleepily with a big yawn. {BED}.",
 "v16_q1": STY + f"Medium shot. {JP} climbs into the small bed and pulls up the blue blanket, yawning. {BED}.",
 "v16_q2": STY + f"Medium close-up. {JP} lies in bed hugging a soft brown teddy bear tightly, smiling sleepily. {BED}.",
 "v16_reveal": STY + f"Medium shot. {PAPA} tucks the blue blanket around {JP}, who closes his eyes, hugging his teddy bear. {BED}.",
 "v16_laugh": STY + f"Medium shot. {PAPA} gently kisses the forehead of a sleeping {JP}, the lamp glowing softly and the moon smiling in the window. {BED}.",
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
