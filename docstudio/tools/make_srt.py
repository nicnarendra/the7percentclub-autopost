"""English captions for an episode from tts.py timings (sentence times). Uses each beat's "cap" (digits, $) when given.
usage: python make_srt.py <timings.json> <out.srt>"""
import json, re, sys
tm = json.load(open(sys.argv[1])); cues = []
def ts(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"
for b in tm["beats"]:
    if "sents" not in b: continue
    caps = re.split(r"(?<=[.?!:])\s+", b["cap"]) if b.get("cap") else None
    if caps and len(caps) != len(b["sents"]): caps = None
    for j, (s0, s1, said) in enumerate(b["sents"]):
        text = caps[j] if caps else said; words = text.split()
        chunks = [words[i:i + 11] for i in range(0, len(words), 11)]
        if len(chunks) > 1 and len(chunks[-1]) < 4: last = chunks.pop(); chunks[-1] += last
        total = sum(len(" ".join(c)) for c in chunks); t = s0
        for c in chunks:
            d = (s1 - s0) * len(" ".join(c)) / total; cues.append((t, t + d, " ".join(c))); t += d
out = [f"{i}\n{ts(a)} --> {ts(b)}\n{txt}\n" for i, (a, b, txt) in enumerate(cues, 1)]
open(sys.argv[2], "w", encoding="utf-8").write("\n".join(out)); print(len(cues), "captions")
