# Check every spoken line of the picked take on its own (whole-file transcripts can skip a stretch), lab only.
# usage: python remakes/verify.py <day> <take file name>
import json, sys, difflib, unicodedata, re, soundfile as sf
from faster_whisper import WhisperModel
day, take = sys.argv[1:3]; D = f"remakes/{day}/out"
L = json.load(open(f"remakes/{day}/lines.json", encoding="utf-8"))["voice"]
m = json.load(open(f"{D}/measure.json", encoding="utf-8"))[take]
a, sr = sf.read(f"{D}/{take}", dtype="float32")
w = WhisperModel("large-v3", device="cpu", compute_type="int8")
norm = lambda s: re.sub(r"[^\w]", "", unicodedata.normalize("NFC", s).replace("़", ""))
out = []
for i, (ln, want) in enumerate(zip(m["lines"], L)):
    s0, s1 = max(0, ln["start"] - 0.15), ln["end"] + 0.15
    sf.write("/tmp/seg.wav", a[int(s0 * sr):int(s1 * sr)], sr)
    segs, _ = w.transcribe("/tmp/seg.wav", language="hi", beam_size=5, condition_on_previous_text=False, vad_filter=False)
    heard = "".join(x.text for x in segs).strip()
    r = difflib.SequenceMatcher(None, norm(want), norm(heard)).ratio()
    out.append({"line": i, "match": round(r, 2), "want": want, "heard": heard}); print(i, round(r, 2), heard)
json.dump(out, open(f"{D}/verify.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
