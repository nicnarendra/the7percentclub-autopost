# kjob: Kahani Wala weekly jobs (n1-n3: week 4-10 Jan 2027; k1-k7: 28 Dec-3 Jan). One Kaggle T4 x2 job for a set of stories or rhymes (k1/k2/k3.py set JOBN and run this).
# Stories: Vaidehi narration (Maya 2 Native, Apache-2.0) on GPU0, seeds 1-2 per part; Whisper (CPU) word timings.
# Rhymes: ACE-Step 1.5 (MIT) sung takes, girl voice, several seeds, Whisper ratio check against the lyrics.
# Then FLUX.1-schnell (Apache-2.0) stills on both GPUs, then FastWan2.2-TI2V-5B (Apache-2.0) clips via st2b.py, one clip per line.
import os, subprocess, sys, time, json, glob, textwrap
def sh(c, tail=2500):
    print("$", c, flush=True); r = subprocess.run(c, shell=True, capture_output=True, text=True); print((r.stdout + r.stderr)[-tail:], flush=True); return r.returncode
JOBS = {"n1": dict(stories=["story-12", "story-14", "story-15"], songs=[]),
        "n2": dict(stories=["story-13", "story-16"], songs=[]),
        "n3": dict(stories=[], songs=["rhyme-04", "rhyme-05"]),
        # n4: redo shots that did not match the script (week 4-10 Jan)
        "n4": dict(stories=["story-12", "story-14", "story-15"], songs=[], fseed=21, seeds=[11, 12],
                   only=["12_f06_sneeze", "14_w04_ears", "14_w06_sad", "14_w07_sneeze", "15_b06_books"],
                   sp={"12_f06_sneeze": "3D animated children's film still, high quality render, soft misty winter colours with warm highlights, cute expressive cartoon characters with big shiny eyes, clean composition, vertical frame, no text, no letters. Medium close shot in thick white fog. A tall ghost shape made of a white quilt with small red flowers, two big curved black buffalo horns poking out of the top, is caught in a bright torch beam and sneezes hard, a puff of mist bursting from under the quilt. In the bottom corner only the back of a small boy's head in a green woolly cap and his hand holding the torch. Village houses faint in the fog.",
                       "14_w04_ears": "3D animated children's film still, high quality render, warm cosy winter colours, soft knitted textures, cute expressive cartoon animals with big shiny eyes, clean composition, vertical frame, no text, no letters. Close-up. A very tall red and white striped knitted sweater standing on the snowy ground like a tube, its long neck stretched up high, a little bear cub completely hidden inside it, no face visible at all, only two tiny round brown bear ears poking out of the very top opening. Funny and cute.",
                       "14_w07_sneeze": "3D animated children's film still, high quality render, warm cosy winter colours, soft knitted textures, cute expressive cartoon animals with big shiny eyes, clean composition, vertical frame, no text, no letters. Close-up of a friendly cartoon giraffe's head and long spotted neck among frosty pine tree tops, eyes squeezed shut, nose scrunched, in the middle of a sneeze with a small puff of white mist from its nose, snow falling off the branches, the neck shivering with cold.",
                       "15_b06_books": "3D animated children's film still, high quality render, bright playful colours, cute expressive cartoon objects with big shiny eyes, clean composition, vertical frame, no text, no letters. Close-up. Inside an open blue school backpack: on top a teddy bear, dolls and a football, and squashed flat at the very bottom a stack of school textbooks with simple cartoon faces on their covers, round eyes and open gasping mouths, pages crumpled. Only books and toys, no people, no children."},
                   amot={"12_f06_sneeze": "the quilt ghost throws its horned head back and sneezes hard, the quilt flaps, a puff of mist bursts out, the fog swirls, the torch beam wobbles.",
                         "14_w04_ears": "the two little bear ears twitch and wiggle on top of the tall sweater neck, the sweater sways a little.",
                         "14_w06_sad": "the grandma bear slowly lowers the long sweater and sighs, her face stays the same.",
                         "14_w07_sneeze": "the giraffe scrunches its face and sneezes once, a small puff of white mist, snow shakes off the pine branches.",
                         "15_b06_books": "the squashed books puff their cheeks and gasp for air, their pages flutter, the toys on top wobble."}),
        "n5": dict(stories=["story-13", "story-16"], songs=[], fseed=23, seeds=[11, 12],
                   only=["13_c01_cry", "13_c07_squirrel", "13_c15_shadow", "13_c25_peacock", "16_p11_dadarun", "16_p12_untie", "16_p14_flyaway", "16_p19_flock"],
                   sp={"13_c07_squirrel": "3D animated children's film still, high quality render, rich warm jungle colours, cute expressive cartoon animals with big shiny eyes, clean composition, wide cinematic frame, no text, no letters. Medium shot. Gilhari Rani, a tiny cute cartoon squirrel with stripes on her back, a big bushy tail and a pink flower behind her ear, darts along a low branch of a huge banyan tree in a jungle courtroom, below her on log benches a grey elephant with a small orange cap, a brown bear in a checked scarf and a white rabbit watch her. Only animals, no people.", "13_c15_shadow": "3D animated children's film still, high quality render, rich warm jungle colours, cute expressive cartoon animals with big shiny eyes, clean composition, wide cinematic frame, no text, no letters. Wide shot. A moonlit jungle clearing at night, a big round moon, silver light, a small leaf bed in the roots of a banana tree with a bunch of yellow bananas beside it. The black silhouette of a small monkey with a long curly tail creeps on all fours toward the bananas, seen only as a dark shadow. Only the monkey shadow, no people.", "13_c25_peacock": "3D animated children's film still, high quality render, rich warm jungle colours, cute expressive cartoon animals with big shiny eyes, clean composition, wide cinematic frame, no text, no letters. Medium shot. A proud Indian peacock with a shining royal blue neck, a little crown of feathers on its head and a long trailing tail of green and gold eye-spot feathers with one feather clearly missing, runs into the jungle courtroom under a huge banyan tree flapping its wings, a round brown owl judge with big spectacles at a tree-stump table behind raises his eyebrows.", "16_p12_untie": "3D animated children's film still, high quality render, bright sunny festive colours, cute expressive cartoon characters with big shiny eyes, clean composition, wide cinematic frame, no text, no letters. Close-up on a sunny rooftop. An old grandfather's wrinkled hands holding small scissors snip a pink kite string tangled around the wings of a tiny brown house sparrow with a grey head and a black bib, resting gently in his palm. Behind, softly blurred, a little boy with spiky black hair and an orange vest watches. Only these two people.", "16_p19_flock": "3D animated children's film still, high quality render, bright sunny festive colours, cute expressive cartoon birds with big shiny eyes, clean composition, wide cinematic frame, no text, no letters. Wide shot of the clear blue sky. A red paper kite with a big smiling yellow sun drawn on it flies high, a flock of little brown house sparrows circles around it happily. Only the kite and the birds in the sky, nothing else."},
                   amot={"13_c01_cry": "the monkey sobs and holds out the banana peels, tears fall, the owl judge only blinks and stays the same owl.", "13_c07_squirrel": "the squirrel scampers quickly along the branch, tail bouncing, the animals below turn their heads to follow her.", "13_c15_shadow": "the small monkey-shaped shadow creeps slowly on all fours toward the bananas, leaves rustle, the moon glows.", "13_c25_peacock": "the peacock runs in flapping its wings, its long tail sweeping behind, the owl judge raises his eyebrows.", "16_p11_dadarun": "the grandfather walks steadily across the roof toward the boy, his face stays the same, the camera stays still.", "16_p12_untie": "the old hands snip the string and slowly free the sparrow's wings, the sparrow blinks.", "16_p14_flyaway": "the sparrow flaps and flies up into the sky, the boy jumps and waves, the grandfather smiles, faces stay the same.", "16_p19_flock": "the sparrows circle around the flying kite, the kite sways gently, the camera stays on the sky."}),
        "k1": dict(stories=["story-07", "story-08"], songs=[]),
        "k2": dict(stories=["story-09", "story-10", "story-11"], songs=[]),
        "k3": dict(stories=[], songs=["rhyme-02", "rhyme-03"]),
        # k5: redo bad shots only (no narration). keep = reuse the k1/k2 still, only re-animate.
        "k5": dict(stories=["story-08", "story-09", "story-10"], songs=[], fseed=7, seeds=[3, 4],
                   only=["08_t01_stopped", "08_t02_intro", "08_t03_chug", "08_t05_brake", "08_t24_go", "08_t04_passengers", "08_t10_worried", "08_t11_push",
                         "08_t14_golu", "08_t17_ask", "08_t22_lift", "08_t29_laugh", "08_t30_wheel", "09_k01_stop", "10_b01_promise", "10_b10_spring", "10_b11_hug"],
                   keep={"09_k01_stop": "out-k2", "10_b10_spring": "out-k2", "10_b11_hug": "out-k2"},
                   amot={"09_k01_stop": "the two clock hands tremble and stop, the brick clock tower stays exactly the same, the villagers below gasp and point up at it."}),
        # k6: train shots with no engine in frame (the video model kept adding faces to engines)
        "k6": dict(stories=["story-08"], songs=[], fseed=11, seeds=[5, 6, 7], only=["08_t03_chug", "08_t05_brake"],
                   sp={"08_t03_chug": "3D animated children's film still, high quality render, rich bright colours, cute expressive cartoon animals with big shiny eyes, clean composition, wide cinematic frame, no text, no letters. Wide side shot of a row of colourful toy-like wooden railway carriages in blue, yellow and green racing along a narrow track through a lush green cartoon jungle, happy cartoon animals (a lion with a crown, a giraffe with a pink scarf, a little monkey in a red cap) waving from the open windows, white smoke drifting over the carriage roofs, no engine in the frame, motion blur on the ferns.",
                       "08_t05_brake": "3D animated children's film still, high quality render, rich bright colours, cute expressive cartoon animals with big shiny eyes, clean composition, wide cinematic frame, no text, no letters. Low close shot of the iron wheels of a colourful wooden toy-like railway carriage screeching on the rails with bright orange sparks flying, above them through the open carriage windows surprised cartoon animals (a lion with a crown, a giraffe with a pink scarf, a little monkey in a red cap) lurch forward with wide eyes, lush green cartoon jungle behind, no engine in the frame."},
                   amot={"08_t03_chug": "the carriages race along the track from left to right, the wheels turn fast, smoke drifts over the roofs, the animals wave and cheer.",
                         "08_t05_brake": "the wheels lock and screech, bright sparks spray from the rails, the animals inside lurch forward in surprise and grab the window frames."}),
        # k7: story 09 clock face and myna shots redone (beard face, boy with wings), plus extra takes for long lines
        "k7": dict(stories=["story-09", "story-10"], songs=[], fseed=13, seeds=[8, 9],
                   only=["09_k03_stuck", "09_k06_nest", "09_k07_kind", "09_k05_climb", "10_b06_gather", "10_b11_hug"],
                   sp={"09_k03_stuck": "3D animated children's film still, high quality render, rich warm colours, cute expressive cartoon characters with big shiny eyes, clean composition, vertical frame, no text, no letters, no numbers. Close-up at night of the big round white clock face of Ghadi Dada, an old red brick clock tower, with simple dark tick marks instead of numbers, two kind cartoon eyes and one neat bushy white moustache under the centre, the long minute hand stuck just before the top, the eyes strained and worried, string lights below.",
                       "09_k06_nest": "3D animated children's film still, high quality render, rich warm colours, cute expressive cartoon characters with big shiny eyes, clean composition, vertical frame, no text, no letters, no numbers. Close-up. A small round twig nest with one pale blue egg wedged between two big brass gears inside an old clock tower, a small worried mother myna bird, brown with a bright yellow beak and yellow patches around her eyes, standing on the rim of the nest with her wings spread, warm lantern light, no people.",
                       "09_k07_kind": "3D animated children's film still, high quality render, rich warm colours, cute expressive cartoon characters with big shiny eyes, clean composition, vertical frame, no text, no letters, no numbers. Close-up at night of the big round white clock face of Ghadi Dada, an old red brick clock tower, with simple dark tick marks instead of numbers, two kind cartoon eyes and one neat bushy white moustache under the centre, the eyes looking down gently, the moustache curving into a tender smile, warm string lights below."},
                   amot={"09_k03_stuck": "the long minute hand shakes but stays stuck just before the top, the cartoon eyes squeeze and strain, the tower does not move.",
                         "09_k06_nest": "the mother myna flaps her wings worriedly over the egg and looks around, the lantern light flickers, the gears stay still.",
                         "09_k07_kind": "the clock's eyes look down softly and blink slowly, the moustache lifts in a gentle smile, the clock hands stay still."})}
JOBN = os.environ.get("KJOB") or (sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] in JOBS else "k1")
CF = JOBS[JOBN]; STORIES, SONGS = CF["stories"], CF["songs"]; ONLY = CF.get("only"); KEEP = CF.get("keep", {})
O = "/kaggle/working/out"; os.makedirs(O, exist_ok=True); W0 = "/kaggle/working"; R = "/tmp/repo"; K = R + "/kahaniwala/"; G = K + "rhyme-01/gpu/"
ME = G + "kjob.py"
MID_PAT = ["model_index.json","scheduler/*","text_encoder/*","text_encoder_2/*","tokenizer/*","tokenizer_2/*","transformer/*","vae/*"]

def units():  # (key, still prompt, motion prompt, wide)
    out = []
    for st in STORIES + SONGS:
        g = {}; exec(open(K + st + "/prompts.py", encoding="utf-8").read(), g); tag = st.replace("story-", "").replace("rhyme-", "r")
        for k in g["P"]:
            if ONLY and tag + "_" + k not in ONLY: continue
            out.append((tag + "_" + k, CF.get("sp", {}).get(tag + "_" + k, g["P"][k]), g["A"][k], g["WIDE"]))
    return out

def worker(gi, keys):
    import torch
    from diffusers import FluxPipeline, FluxTransformer2DModel, AutoencoderKL, BitsAndBytesConfig
    from diffusers.image_processor import VaeImageProcessor
    from huggingface_hub import snapshot_download
    MID = snapshot_download("unsloth/FLUX.1-schnell", allow_patterns=MID_PAT)
    E = torch.load("/tmp/femb.pt"); S = {k: w for k, _, _, w in units()}
    q = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.float16)
    tr = FluxTransformer2DModel.from_pretrained(MID, subfolder="transformer", quantization_config=q, torch_dtype=torch.float16)
    pipe = FluxPipeline.from_pretrained(MID, transformer=tr, text_encoder=None, text_encoder_2=None, tokenizer=None, tokenizer_2=None, vae=None, torch_dtype=torch.float16)
    dev = "cuda:0"; pipe.to(dev)
    vae = AutoencoderKL.from_pretrained(MID, subfolder="vae", torch_dtype=torch.float32).to(dev); proc = VaeImageProcessor(vae_scale_factor=16)
    for k in keys:
        pe, pp = E[k]; Wd, Hd = (1344, 768) if S[k] else (768, 1344); t0 = time.time()
        try:
            lat = pipe(prompt_embeds=pe.to(dev), pooled_prompt_embeds=pp.to(dev), guidance_scale=0.0, num_inference_steps=4, height=Hd, width=Wd,
                       generator=torch.Generator(dev).manual_seed(CF.get("fseed", 1)), output_type="latent").images
            lat = pipe._unpack_latents(lat, Hd, Wd, pipe.vae_scale_factor)
            lat = (lat.float() / vae.config.scaling_factor) + vae.config.shift_factor
            with torch.no_grad(): img = vae.decode(lat.to(dev), return_dict=False)[0]
            proc.postprocess(img, output_type="pil")[0].save(f"{O}/{k}_1.jpg", quality=92)
            print(f"[gpu{gi}]", k, "nan" if torch.isnan(img).any() else "ok", round(time.time() - t0, 1), "s", flush=True)
        except Exception as e:
            print(f"[gpu{gi}]", k, "FAILED", repr(e)[:300], flush=True); torch.cuda.empty_cache()

if len(sys.argv) > 2 and sys.argv[1] == "worker":
    worker(int(sys.argv[2]), json.loads(open(sys.argv[3]).read())); sys.exit(0)

sh("nvidia-smi --query-gpu=name,memory.total --format=csv; free -g; nproc; df -h /kaggle/working | tail -1")
print("JOB", JOBN, STORIES, SONGS, flush=True)
PV = None
# ---- A1. narration in its own venv on GPU0, in the background
if STORIES and not ONLY:
    us = []
    for st in STORIES:
        v = json.load(open(K + st + "/voice.json", encoding="utf-8"))
        for i, p in enumerate(v["parts"]): us.append((f"{st[-2:]}_p{i+1}", " ".join(p)))
    json.dump(us, open(f"{W0}/units.json", "w"), ensure_ascii=False)
    open(f"{W0}/job.py", "w").write('''
import json, time, numpy as np, soundfile as sf
from maya3 import Maya3TTS
units = json.load(open("/kaggle/working/units.json"))
tts = Maya3TTS.from_pretrained("maya-research/maya2-native", max_seats=1)
for name, text in units:
    for s in [1, 2]:
        t0 = time.time()
        try:
            a = np.asarray(tts.generate(text, lang="hi", voice="Vaidehi", normalize=True, seed=s), dtype=np.float32)
            sf.write(f"/kaggle/working/out/nar_{name}_{s}.wav", a, 24000); print("take", name, s, round(len(a)/24000, 1), "s in", round(time.time()-t0), "s", flush=True)
        except Exception as e:
            print("take", name, s, "failed", repr(e)[:400], flush=True)
tts.close()
''')
    VOICE = ("pip install -q uv && uv venv -q /tmp/maya && uv pip install -q --python /tmp/maya/bin/python soundfile numpy "
             "\"maya3 @ git+https://github.com/MayaResearch/maya2-native\" --extra-index-url https://download.pytorch.org/whl/cu128 "
             f"--index-strategy unsafe-best-match && CUDA_VISIBLE_DEVICES=0 /tmp/maya/bin/python {W0}/job.py")
    PV = subprocess.Popen(f"({VOICE}) > {O}/voice_log.txt 2>&1", shell=True)

# ---- A2. sung takes with ACE-Step (both GPUs), before the stills
if SONGS:
    A = "/tmp/ace"
    sh("pip install -q uv"); sh(f"git clone --depth 1 https://github.com/ACE-Step/ACE-Step-1.5 {A}")
    sh(f"sed -i 's/self.dtype = torch.float16/self.dtype = torch.float32/' {A}/acestep/core/generation/handler/init_service_orchestrator.py")
    t = time.time(); rc = sh(f"cd {A} && uv sync 2>&1 | tail -30", 4000); print("uv sync rc", rc, round(time.time() - t), "s", flush=True)
    SJ = []
    for r in SONGS:
        s = json.load(open(K + r + "/song.json", encoding="utf-8"))
        lyr = "[Intro]\n\n" + "\n\n".join(f"[{h}]\n" + "\n".join(ls) for h, ls in s["sections"]) + "\n\n[Outro]"
        SJ.append(dict(name=r.replace("rhyme-", "r"), caption=s["caption"], lyrics=lyr, seeds=s["seeds"], bpm=s["bpm"], duration=s["duration"],
                       ref=" ".join(l for _, ls in s["sections"] for l in ls)))
    json.dump(SJ, open("/tmp/jobs.json", "w"), ensure_ascii=False)
    open("/tmp/gen.py", "w").write(textwrap.dedent('''
        import sys, os, json, time, shutil, traceback, torch
        A = "/tmp/ace"; sys.path.insert(0, A); os.chdir(A); O = "/kaggle/working/out"
        from acestep.handler import AceStepHandler
        from acestep.llm_inference import LLMHandler
        from acestep.inference import GenerationParams, GenerationConfig, generate_music
        from acestep.model_downloader import ensure_main_model, ensure_lm_model, get_checkpoints_dir
        ck = get_checkpoints_dir(); print("ckpt", ck, ensure_main_model(ck), flush=True)
        dit = AceStepHandler()
        print(dit.initialize_service(project_root=A, config_path="acestep-v15-turbo", device="cuda", offload_to_cpu=False), flush=True)
        llm = LLMHandler(); avail = llm.get_available_5hz_lm_models(); lm = "acestep-5Hz-lm-1.7B"
        if lm not in avail: print(ensure_lm_model(lm, checkpoints_dir=ck), flush=True)
        print(llm.initialize(checkpoint_dir=str(ck), lm_model_path=lm, backend="pt", device="cuda:1" if torch.cuda.device_count() > 1 else "cuda", offload_to_cpu=torch.cuda.device_count() < 2, dtype=torch.float32), flush=True)
        TK = O + "/takes.json"; takes = json.load(open(TK)) if os.path.exists(TK) else []
        j = json.load(open("/tmp/jobs.json"))[int(sys.argv[1])]
        for s in j["seeds"]:
            t = time.time()
            try:
                p = GenerationParams(task_type="text2music", caption=j["caption"], lyrics=j["lyrics"], vocal_language="hi",
                                     bpm=j["bpm"], keyscale="C major", timesignature="4", duration=j["duration"], inference_steps=8, shift=3.0,
                                     seed=s, thinking=True, use_cot_language=False)
                c = GenerationConfig(batch_size=1, use_random_seed=False, seeds=[s], audio_format="wav")
                r = generate_music(dit, llm, p, c, save_dir="/tmp/gen_out")
                if not r.success: print("FAIL", j["name"], s, r.error, flush=True); continue
                a = r.audios[0]; dst = f"{O}/{j['name']}_s{s}.wav"; shutil.copy(a["path"], dst)
                takes.append(dict(file=os.path.basename(dst), job=j["name"], seed=s, secs=round(time.time() - t, 1))); print("OK", dst, flush=True)
            except Exception:
                print("ERR", j["name"], s, traceback.format_exc()[-3000:], flush=True)
            json.dump(takes, open(TK, "w"), ensure_ascii=False, indent=1, default=str)
    '''))
    for ji in range(len(SJ)):
        sh(f"cd {A} && uv run --no-sync python /tmp/gen.py {ji} >> {O}/gen_log.txt 2>&1; grep -a '^OK\\|^FAIL\\|^ERR' {O}/gen_log.txt | tail -12")
    import re, difflib
    open("/tmp/sw.py", "w").write(textwrap.dedent('''
        import glob, json, os, re, difflib, numpy as np, soundfile as sf, torch
        from scipy.signal import resample_poly
        from transformers import pipeline
        O = "/kaggle/working/out"; SJ = {j["name"]: j for j in json.load(open("/tmp/jobs.json"))}
        asr = pipeline("automatic-speech-recognition", model="openai/whisper-large-v3", torch_dtype=torch.float16, device=0)
        def norm(x): return re.sub(r"[^\\u0900-\\u097F ]", "", x).replace("ं", "").replace("़", "").split()
        res = {}
        for f in sorted(glob.glob(O + "/r*_s*.wav")):
            k = os.path.basename(f); ref = SJ[k.split("_")[0]]["ref"]
            a, sr = sf.read(f); a = a.mean(1) if a.ndim > 1 else a; a = resample_poly(a, 16000, sr).astype(np.float32)
            try:
                o = asr({"raw": a, "sampling_rate": 16000}, generate_kwargs={"language": "hindi", "task": "transcribe", "num_beams": 5}, return_timestamps="word")
                words = [dict(w=c["text"], t=[round(x, 2) if x is not None else None for x in c["timestamp"]]) for c in o.get("chunks", [])]
            except Exception:
                o = asr({"raw": a, "sampling_rate": 16000}, generate_kwargs={"language": "hindi", "task": "transcribe"}, return_timestamps=True); words = []
            ratio = difflib.SequenceMatcher(None, norm(ref), norm(o["text"])).ratio()
            res[k] = dict(text=o["text"], ratio=round(ratio, 3), dur=round(len(a) / 16000, 1), words=words); print(k, res[k]["ratio"], o["text"], flush=True)
            json.dump(res, open(O + "/song_whisper.json", "w"), ensure_ascii=False, indent=1)
    '''))
    sh("pip install -q -U transformers accelerate"); sh(f"{sys.executable} /tmp/sw.py 2>&1 | grep -v Warning | tail -20", 6000)

# ---- B. stills: encode prompts on GPU1 (T5 8-bit), FLUX worker on GPU1 now, GPU0 once the voice is done
sh("pip install -q -U diffusers transformers accelerate bitsandbytes sentencepiece protobuf faster-whisper")
import torch, gc
from huggingface_hub import snapshot_download
MID = snapshot_download("unsloth/FLUX.1-schnell", allow_patterns=MID_PAT); print("downloaded", MID, flush=True)
from diffusers import FluxPipeline
SH = units(); E = {}
for k, src in KEEP.items():
    sh(f"cp {G}{src}/{k}_1.jpg {O}/{k}_1.jpg")
SH = [u for u in SH if u[0] not in KEEP]
try:
    from transformers import T5EncoderModel, BitsAndBytesConfig as TBB
    te2 = T5EncoderModel.from_pretrained(MID, subfolder="text_encoder_2", quantization_config=TBB(load_in_8bit=True), device_map={"": 1})
    pipe = FluxPipeline.from_pretrained(MID, text_encoder_2=te2, transformer=None, vae=None, torch_dtype=torch.float16)
    pipe.text_encoder.to("cuda:1"); edev = "cuda:1"
except Exception as e:
    print("8-bit T5 failed, CPU", repr(e)[:300], flush=True)
    pipe = FluxPipeline.from_pretrained(MID, transformer=None, vae=None, torch_dtype=torch.bfloat16); edev = "cpu"
with torch.no_grad():
    for k, v, _, _ in SH:
        pe, pp, _ = pipe.encode_prompt(prompt=v, prompt_2=v, device=edev, max_sequence_length=256)
        E[k] = (pe.to(torch.float16).cpu(), pp.to(torch.float16).cpu())
torch.save(E, "/tmp/femb.pt"); print("encoded", len(E), flush=True); del pipe
try: del te2
except Exception: pass
gc.collect(); torch.cuda.empty_cache()
keys = [k for k, _, _, _ in SH]
def wk(g, f): return subprocess.Popen([sys.executable, ME, "worker", str(g), f], env={**os.environ, "CUDA_VISIBLE_DEVICES": str(g)})
open("/tmp/k1.json", "w").write(json.dumps(keys[1::2])); P1 = wk(1, "/tmp/k1.json")
PW = None
if PV:
    PV.wait(); print(open(f"{O}/voice_log.txt").read()[-3000:], flush=True)
    open("/tmp/w.py", "w").write(r'''
import glob, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
wm = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=3); res = {}
for f in sorted(glob.glob("/kaggle/working/out/nar_*_1.wav")) + sorted(glob.glob("/kaggle/working/out/nar_*_2.wav")):
    a, sr = sf.read(f); a = a.mean(1) if a.ndim > 1 else a; a = resample_poly(a, 16000, sr).astype(np.float32)
    segs, _ = wm.transcribe(a, language="hi", beam_size=5, word_timestamps=True, vad_filter=True, condition_on_previous_text=False, vad_parameters=dict(min_silence_duration_ms=300, max_speech_duration_s=12))
    ws = [dict(w=x.word, s=round(x.start, 2), e=round(x.end, 2), p=round(x.probability, 2)) for sg in segs for x in sg.words]
    k = f.split("/")[-1]; res[k] = dict(text="".join(w["w"] for w in ws), words=ws); print(k, res[k]["text"], flush=True)
    json.dump(res, open("/kaggle/working/out/whisper.json", "w"), ensure_ascii=False, indent=1)
''')
    PW = subprocess.Popen(f"{sys.executable} /tmp/w.py > {O}/whisper_log.txt 2>&1", shell=True)
open("/tmp/k0.json", "w").write(json.dumps(keys[0::2])); P0 = wk(0, "/tmp/k0.json")
P0.wait(); P1.wait()
miss = [k for k in keys if not os.path.exists(f"{O}/{k}_1.jpg")]
if miss:
    print("retry stills", miss, flush=True); open("/tmp/k2.json", "w").write(json.dumps(miss)); wk(0, "/tmp/k2.json").wait()

# ---- C. one clip per line (a second seed for long story lines), via st2b.py
import soundfile as sf
chains = []
for st in STORIES:
    g = {}; exec(open(K + st + "/prompts.py", encoding="utf-8").read(), g); ks = list(g["P"]); wide = g["WIDE"]
    v = json.load(open(K + st + "/voice.json", encoding="utf-8")); li = 0
    for pi, lines in enumerate(v["parts"]):
        try: D = sf.info(f"{O}/nar_{st[-2:]}_p{pi+1}_1.wav").duration
        except Exception: D = 5.0 * len(lines)
        tot = sum(len(l) for l in lines)
        for l in lines:
            d = D * len(l) / tot + 0.4; key = ks[li]; li += 1; nm = f"{st[-2:]}_{key}"
            if ONLY and nm not in ONLY: continue
            chains.append(dict(seeds=CF.get("seeds") or ([1, 2] if d > 5.8 else [1]), shots=[dict(name=nm, img=f"{O}/{nm}_1.jpg", prompt=CF.get("amot", {}).get(nm, g["A"][key]), nf=81)],
                               W=832 if wide else 480, H=480 if wide else 832))
for r in SONGS:
    g = {}; exec(open(K + r + "/prompts.py", encoding="utf-8").read(), g); tag = r.replace("rhyme-", "r")
    for key in g["P"]:
        nm = f"{tag}_{key}"; chains.append(dict(seeds=[1], shots=[dict(name=nm, img=f"{O}/{nm}_1.jpg", prompt=g["A"][key], nf=81)], W=480, H=832))
chains = [c for c in chains if os.path.exists(c["shots"][0]["img"])]
sty = ("3D animated preschool cartoon, cute human characters, smooth lively character animation, expressive faces, static camera. " if SONGS else
       "3D animated children's film, cute cartoon characters, smooth lively character animation, expressive faces, static camera. ")
cfg = {"W": 480, "H": 832, "NF": 81, "whisper": False, "style": sty, "chains": chains}
json.dump(cfg, open(G + JOBN + ".json", "w"), ensure_ascii=False, indent=1); json.dump(cfg, open(O + f"/{JOBN}.json", "w"), ensure_ascii=False, indent=1)
print("animating", len(chains), "lines", sum(len(c["seeds"]) for c in chains), "clips", flush=True)
os.environ["ST2B_CFG"] = JOBN + ".json"
sh(f"{sys.executable} {G}st2b.py", 6000)
if PW: PW.wait()
for f in ("job.py", "units.json"):
    try: os.remove(f"{W0}/{f}")
    except Exception: pass
sh(f"ls {O} | wc -l; du -sh {O}; tail -3 {O}/whisper_log.txt 2>/dev/null")
print("ALL DONE")
