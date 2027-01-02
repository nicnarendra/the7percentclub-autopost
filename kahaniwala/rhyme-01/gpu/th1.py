# th1: Kahani Wala thumbnail art for the three long videos (Johny Johny 5 min, moon court, socks).
# FLUX.1-schnell (Apache-2.0), 1344x768, 3 seeds per idea, both T4 GPUs. Text is added later on the editor side.
import os, subprocess, sys, time, json
def sh(c):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-2500:], flush=True); return r.returncode
O = "/kaggle/working/out"; os.makedirs(O, exist_ok=True)
MID_PAT = ["model_index.json","scheduler/*","text_encoder/*","text_encoder_2/*","tokenizer/*","tokenizer_2/*","transformer/*","vae/*"]
SEEDS = [1, 2, 3]
T = "YouTube thumbnail art for a kids cartoon, 3D animated children's film still, Pixar quality render, very bright saturated colours, strong warm rim light around the characters, high contrast, crisp sharp detail, big expressive faces filling the frame, shallow depth of field, no text, no letters, no words. "
JOHNY = "Johny, a cute chubby two-year-old toddler boy with big round brown eyes, rosy cheeks, light brown skin and a fluffy mop of dark curly hair, wearing small orange overalls over a white t-shirt"
PAPA = "his young dad, a tall friendly man with short neat black hair, a short trimmed black beard and kind brown eyes, light brown skin, wearing a green and white checked shirt"
KIT = "a bright cartoon kitchen with sunny yellow cupboards and mint-green counters"
OWL = "Ullu Baba, a wise old round brown cartoon owl judge with big round spectacles and fluffy white eyebrows"
FOX = "a slim orange cartoon fox with a white-tipped bushy tail and sly half-closed eyes"
BUF = "a big round dark grey cartoon water buffalo lady with curved horns, long eyelashes and a pink flower behind her ear"
CH = "Chintu, a small cute brown cartoon monkey with a cream face and big round amber eyes, wearing a little red cap"
TIN = "Tinku, a tiny cute baby turtle with a light green shell with yellow patterns and big shy dark eyes"
FROG = "a chubby bright green cartoon frog with big bulging eyes and an orange belly"
NIGHT = "a jungle pond at night with lotus leaves, fireflies and deep blue moonlight"
GOLU = "Golu, a cute 6-year-old Indian cartoon boy with short messy black hair and round cheeks, wearing blue striped pajamas"
MICE = "tiny cute grey cartoon mice wearing little yellow hard hats"
NROOM = "a cosy kid's bedroom at night with dark blue moonlight"
P = {
 "jj_sugar": T + f"Close-up. {JOHNY} stands on the right side of the frame with both hands over his mouth and cheeks puffed full, big guilty sparkly eyes looking at the camera, a big glass jar of white sugar cubes tipped over beside him with sugar cubes spilling. The left side of the frame is a plain bright sunny yellow kitchen wall. {KIT}.",
 "jj_caught": T + f"Close-up. On the right, {PAPA} leans in with one eyebrow raised and a playful suspicious smile, and in front of him {JOHNY} looks up with huge surprised eyes, white sugar crumbs on his lips, hugging a glass sugar jar. The left third of the frame is a plain soft yellow wall. {KIT}.",
 "jj_laugh": T + f"Medium close-up. {PAPA} carries {JOHNY} on his shoulders, both laughing with huge open-mouthed smiles, positioned on the right side of the frame, a bright blue sky with fluffy clouds fills the left side, sunny green garden below.",
 "jj_face": T + f"Extreme close-up. {JOHNY} giggles with a big open-mouthed laugh, eyes squeezed happily, holding one sugar cube up near his face, on the right side of the frame, plain bright orange-yellow background on the left.",
 "mc_judge": T + f"Close-up. On the right side of the frame, {OWL} looks shocked with huge wide eyes and open beak, holding up a wooden gavel, and behind him a big bright full moon glows in the night sky. The left side is dark blue starry night sky. {NIGHT}.",
 "mc_suspects": T + f"Wide shot at night. Three suspects stand in a row in a spotlight on a log stage: {FOX}, {BUF} and {CH}, each looking nervous, and a giant full moon glows behind them. A plain dark blue night sky fills the top left. {NIGHT}.",
 "mc_pond": T + f"Close-up. Two {FROG}s on a lotus leaf on the right stare down into the dark empty pond water in total shock with mouths wide open, the water shows no moon reflection, and the bright full moon shines in the sky above. The left side is calm dark blue water. {NIGHT}.",
 "mc_tinku": T + f"Close-up. {TIN} on a lotus leaf on the right side of the frame hugs a glowing silvery moonbeam reflection with a shy secret smile, big shining eyes, while the full moon above looks surprised. The left side is calm dark blue water and starry sky. {NIGHT}.",
 "sk_torch": T + f"Close-up. {GOLU} lies on the floor on the right side of the frame peeking under his bed with a torch, his face lit up in total surprise, huge eyes and open mouth, while under the bed glow tiny lanterns and {MICE} look back at him. The left side is a dark blue bedroom wall. {NROOM}.",
 "sk_sock": T + f"Close-up. {GOLU} on the right side of the frame holds up one single red sock with a puzzled frowning face and one eyebrow raised, and behind his shoulder two {MICE} peek out giggling. The left side is a plain warm orange wall.",
 "sk_mice": T + f"Close-up at floor level. {MICE} pull a long striped sock with a rope like a team, heading under a bed into a tiny warm mouse town lit by candle lanterns, and a giant curious boy's eye peeks in from the top right. The left side is a dark warm background.",
 "sk_train": T + f"Medium shot. {GOLU} lies on his tummy on the right side of the frame grinning with delight at a tiny toy train made of colourful socks driven by {MICE}, warm candle glow under a bed. The left side is a dark blue bedroom wall.",
}

def worker(gi, keys):
    import torch
    from diffusers import FluxPipeline, FluxTransformer2DModel, AutoencoderKL, BitsAndBytesConfig
    from diffusers.image_processor import VaeImageProcessor
    from huggingface_hub import snapshot_download
    MID = snapshot_download("unsloth/FLUX.1-schnell", allow_patterns=MID_PAT)
    E = torch.load("/tmp/emb.pt")
    q = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.float16)
    tr = FluxTransformer2DModel.from_pretrained(MID, subfolder="transformer", quantization_config=q, torch_dtype=torch.float16)
    pipe = FluxPipeline.from_pretrained(MID, transformer=tr, text_encoder=None, text_encoder_2=None, tokenizer=None, tokenizer_2=None, vae=None, torch_dtype=torch.float16)
    dev = "cuda:0"; pipe.to(dev)
    vae = AutoencoderKL.from_pretrained(MID, subfolder="vae", torch_dtype=torch.float32).to(dev); proc = VaeImageProcessor(vae_scale_factor=16)
    Hd, Wd = 768, 1344
    for k in keys:
        pe, pp = E[k]
        for s in SEEDS:
            t0 = time.time()
            try:
                lat = pipe(prompt_embeds=pe.to(dev), pooled_prompt_embeds=pp.to(dev), guidance_scale=0.0, num_inference_steps=4, height=Hd, width=Wd,
                           generator=torch.Generator(dev).manual_seed(s), output_type="latent").images
                lat = pipe._unpack_latents(lat, Hd, Wd, pipe.vae_scale_factor)
                lat = (lat.float() / vae.config.scaling_factor) + vae.config.shift_factor
                with torch.no_grad(): img = vae.decode(lat.to(dev), return_dict=False)[0]
                proc.postprocess(img, output_type="pil")[0].save(f"{O}/{k}_{s}.jpg", quality=93)
                print(f"[gpu{gi}]", k, s, "ok", round(time.time() - t0, 1), "s", flush=True)
            except Exception as e:
                print(f"[gpu{gi}]", k, s, "FAILED", repr(e)[:300], flush=True); torch.cuda.empty_cache()

if len(sys.argv) > 1 and sys.argv[1] == "worker":
    worker(int(sys.argv[2]), json.loads(open(sys.argv[3]).read())); sys.exit(0)

sh("nvidia-smi --query-gpu=name,memory.total --format=csv")
sh("pip install -q -U diffusers transformers accelerate bitsandbytes sentencepiece protobuf")
import torch, gc
from huggingface_hub import snapshot_download
MID = snapshot_download("unsloth/FLUX.1-schnell", allow_patterns=MID_PAT); print("downloaded", flush=True)
from diffusers import FluxPipeline
E = {}
try:
    from transformers import T5EncoderModel, BitsAndBytesConfig as TBB
    te2 = T5EncoderModel.from_pretrained(MID, subfolder="text_encoder_2", quantization_config=TBB(load_in_8bit=True), device_map={"": 1})
    pipe = FluxPipeline.from_pretrained(MID, text_encoder_2=te2, transformer=None, vae=None, torch_dtype=torch.float16)
    pipe.text_encoder.to("cuda:1"); edev = "cuda:1"
except Exception as e:
    print("8-bit T5 failed, CPU", repr(e)[:300], flush=True)
    pipe = FluxPipeline.from_pretrained(MID, transformer=None, vae=None, torch_dtype=torch.bfloat16); edev = "cpu"
with torch.no_grad():
    for k, v in P.items():
        pe, pp, _ = pipe.encode_prompt(prompt=v, prompt_2=v, device=edev, max_sequence_length=256)
        E[k] = (pe.to(torch.float16).cpu(), pp.to(torch.float16).cpu()); print("encoded", k, flush=True)
torch.save(E, "/tmp/emb.pt"); del pipe
try: del te2
except Exception: pass
gc.collect(); torch.cuda.empty_cache()
keys = list(P); me = os.path.abspath(__file__)
open("/tmp/k0.json", "w").write(json.dumps(keys[0::2])); open("/tmp/k1.json", "w").write(json.dumps(keys[1::2]))
ps = [subprocess.Popen([sys.executable, me, "worker", str(g), f"/tmp/k{g}.json"], env={**os.environ, "CUDA_VISIBLE_DEVICES": str(g)}) for g in (0, 1)]
for p in ps: p.wait()
sh(f"ls {O} | wc -l")
print("ALL DONE")
