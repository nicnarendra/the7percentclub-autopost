import json, sys, subprocess, numpy as np, wave
src, mj, take, out, outj = sys.argv[1:6]
raw = subprocess.run(["ffmpeg","-v","error","-i",src,"-f","f32le","-ac","1","-ar","48000","-"],capture_output=True,check=True).stdout
x = np.frombuffer(raw,np.float32).copy(); SR=48000; H=480
e = np.array([np.sqrt(np.mean(x[i:i+H]**2)+1e-12) for i in range(0,len(x)-H,H)]); db = 20*np.log10(e)
sil = db < -38; runs=[]; i=0
while i < len(sil):
    if sil[i]:
        j=i
        while j < len(sil) and sil[j]: j+=1
        if (j-i)*H/SR >= 0.25: runs.append((i*H, j*H))
        i=j
    else: i+=1
KEEP=int(0.16*SR); F=int(0.01*SR)
pieces=[]; cur=0; tmap=[(0.0,0.0)]; outpos=0
for a,b in runs:
    if a==0: a=0
    cut0, cut1 = a+KEEP, b-KEEP
    if cut1 <= cut0: continue
    pieces.append(x[cur:cut0]); outpos += cut0-cur; tmap.append((cut0/SR, outpos/SR)); tmap.append((cut1/SR, outpos/SR)); cur=cut1
pieces.append(x[cur:]); outpos += len(x)-cur; tmap.append((len(x)/SR, outpos/SR))
y=np.concatenate(pieces)
with wave.open(out,"wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype("<i2").tobytes())
ti=np.array([a for a,b in tmap]); to=np.array([b for a,b in tmap])
f=lambda t: float(np.interp(t, ti, to))
M=json.load(open(mj)); m=M[take]
m2={**m,"dur":round(len(y)/SR,2),"lines":[{**l,"start":round(f(l["start"]),3),"end":round(f(l["end"]),3)} for l in m["lines"]],
    "words":[{**w_,"start":round(f(w_["start"]),3),"end":round(f(w_["end"]),3)} for w_ in m.get("words",[])] if isinstance(m.get("words"),list) and m["words"] and isinstance(m["words"][0],dict) else m.get("words")}
json.dump({take:m2}, open(outj,"w"), ensure_ascii=False, indent=1)
print("pauses", len(runs), "dur", round(len(x)/SR,2), "->", round(len(y)/SR,2))
