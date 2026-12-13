# Encode the 12 scene prompts + negative once with UMT5 (bf16, CPU) for Wan2.2-TI2V-5B.
import sys, torch, importlib.util
sys.path.insert(0, "kahaniwala/bedtime-475/cpuvid")
from prompts import P, NEG, STY
from transformers import AutoTokenizer, UMT5EncoderModel
MID = "Wan-AI/Wan2.2-TI2V-5B-Diffusers"
torch.set_num_threads(4)
tok = AutoTokenizer.from_pretrained(MID, subfolder="tokenizer")
te = UMT5EncoderModel.from_pretrained(MID, subfolder="text_encoder", torch_dtype=torch.bfloat16, low_cpu_mem_usage=True).eval()
def enc(text):
    x = tok([text], padding="max_length", max_length=512, truncation=True, add_special_tokens=True, return_tensors="pt")
    m = x.attention_mask; L = int(m.sum())
    with torch.no_grad():
        e = te(x.input_ids, m).last_hidden_state.float()
    e = e[:, :L]; return torch.cat([e, e.new_zeros(1, 512 - L, e.shape[-1])], 1)
emb = {k: enc(STY + v) for k, v in P.items()}; emb["neg"] = enc(NEG)
torch.save(emb, "emb.pt"); print({k: float(v.abs().max()) for k, v in emb.items()})
