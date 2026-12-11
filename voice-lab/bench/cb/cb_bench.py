# Chatterbox Multilingual (Resemble AI, MIT) on GitHub CPU: whole script, one voice prompt, Hindi.
import json, os, sys, time, torch, soundfile as sf, numpy as np
_load = torch.load
torch.load = lambda *a, **k: _load(*a, **{**k, "map_location": "cpu"})
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = f"{H}/out"; os.makedirs(O, exist_ok=True)
S = json.load(open(f"{H}/script.json", encoding="utf-8"))
ref = f"{H}/ref_male.wav"
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
def gen(text, seed, ex=0.5, cfg=0.5):
    torch.manual_seed(seed)
    w = m.generate(text, language_id="hi", audio_prompt_path=ref, exaggeration=ex, cfg_weight=cfg)
    return w.squeeze().cpu().numpy()
t0 = time.time()
a = gen(S["text"], 1); sf.write(f"{O}/chatterbox_full_s1.wav", a, m.sr); print("full", len(a) / m.sr, time.time() - t0, flush=True)
# same voice prompt + same seed per sentence, joined with natural pauses (for long text the model may cut off)
parts = []
for i, l in enumerate(S["lines"]):
    b = gen(l, 1); parts += [b, np.zeros(int(0.28 * m.sr), np.float32)]; print("line", i, len(b) / m.sr, time.time() - t0, flush=True)
sf.write(f"{O}/chatterbox_lines_s1.wav", np.concatenate(parts[:-1]), m.sr)
