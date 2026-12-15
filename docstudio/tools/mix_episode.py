# usage: python mix_episode.py <timings.json> <narr.wav> <out.wav>  (chapter beats carry "music"; first entry = tm['intro_music'])
# Score scene by scene (owner's rule, 12 Dec 2026): every chapter carries "music" and "mood"; any beat can start a new cue with
# music=..., mood=... where the story turns. tm['intro_mood'] scores the cold open. Writes <out>.sound.json for
# python tools/sound_check.py (moods in audio/moods.json); a failure there means re-score, don't render.
import json, os, sys, subprocess, numpy as np, soundfile as sf
HERE=os.path.dirname(os.path.abspath(__file__)); MUSIC=os.path.join(HERE,'..','music'); SFXD=os.path.join(HERE,'..','public','sfx')+'/'
SR=48000
def load(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).reshape(-1,2).copy()
tm=json.load(open(sys.argv[1])); B=tm['beats']; TOT=tm['total']+3; N=int(TOT*SR)
voice=np.zeros((N,2),np.float32); v=load(sys.argv[2]); voice[:len(v)]=v[:N]; voice*=0.1/np.sqrt(np.mean(voice[voice[:,0]!=0]**2))
# ducking envelope from voice
env=np.abs(voice[:,0]); k=int(SR*0.05); env=np.convolve(env[::100],np.ones(k//100)/(k//100),'same'); env=np.repeat(env,100)[:N]
env=np.clip(env/ (np.percentile(env,90)+1e-6),0,1); 
# smooth release
from scipy.ndimage import maximum_filter1d, uniform_filter1d
env=uniform_filter1d(maximum_filter1d(env[::480],60),40); env=np.repeat(env,480)[:N]
gain=(1-0.55*env).astype(np.float32)
# music sections
secs=[(0.0,tm.get('intro_music','Gathering Darkness'),tm.get('intro_mood','suspense'),'cold open')]+[(b['start'],b['music'],b.get('mood',''),b.get('title') or b.get('story') or (b.get('say') or '')[:60]) for b in B if b.get('music')]
bed=np.zeros((N,2),np.float32); F=int(1.5*SR)
for j,(s,name,_m,_st) in enumerate(secs):
    e=secs[j+1][0]+1.5 if j+1<len(secs) else TOT
    a=int(s*SR); L=int(e*SR)-a; m=load(next(q for q in (f'{MUSIC}/{name}.mp3',os.path.join(HERE,'..','..','audio','music',name+'.mp3')) if os.path.exists(q)))  # case tracks, then the shared library
    m=np.tile(m,(L//len(m)+1,1))[:L]; ramp=np.ones(L,np.float32); ramp[:F]=np.linspace(0,1,F); FO=int(4*SR) if j+1<len(secs) else F; ramp[-FO:]=np.minimum(ramp[-FO:],np.linspace(1,0,FO))
    m=m*ramp[:,None]; m/= (np.sqrt(np.mean(m**2))+1e-6)
    bed[a:a+L]+=m[:N-a]*0.032
fx=np.zeros((N,2),np.float32); S=SFXD
def add(name,t,vol):
    x=load(S+name+'.wav'); a=int(t*SR); x=x[:N-a]; fx[a:a+len(x)]+=x*vol
# --- editing-skill sound design: ticks on entrances, hits on stamps, risers into reveals, music drops, drones
import os
hits=[]; ticks=[]; drops=[]
nb=lambda j: B[j+1]['start'] if j+1<len(B) else TOT
for j,b in enumerate(B):
    if b.get('chapter') or 'v' not in b: continue
    v=b['v']; fr=b['start']-0.25 if j else 0.0; d=nb(j)-b['start']+0.5
    if isinstance(v,list):
        for k,x in enumerate(v):
            i2=x.get('at',k); st=b['sents'][i2][0]-0.12 if k and i2<len(b['sents']) else fr
            ticks.append((st+0.02,0.2))
            if x.get('stamp'): hits.append(st+1.2)
        continue
    if v['t'] in ('cockpit',) and v.get('stamp'): hits.append(fr+min(1.4,d*0.45))
    if v['t'] in ('photo','evidence','suspect','placard','note','tie'): ticks.append((fr+0.02,0.22))
    if v['t']=='list':
        n=len(v['items']); st=min(0.9,(d-0.8)/n); ticks+= [(fr+0.3+i*st,0.16) for i in range(n)]
    if v.get('stamp'):
        at={'evidence':fr+min(1.2,d*0.35),'seat':fr+0.8,'suspect':fr+1.0}.get(v['t'],fr+1.0); hits.append(at)
    if v['t']=='matchcut':
        ts=[0];dd=0.27
        while ts[-1]<2.7: ts.append(ts[-1]+dd); dd=max(0.067,dd*0.85)
        ticks+=[(fr+t,0.2) for t in ts[:-1]]; hits.append(fr+2.7)
    if b.get('sfx')=='boom': drops.append(b['start']+0.05); hits.append(None)
for t,vol in ticks: add('tick',t,vol)
for t in [h for h in hits if h]: add('thud',t,0.4)
for t in drops+[h for h in hits if h]: 
    if t>2.3: add('riser',t-2.2,0.12)
g2=np.ones(N,np.float32)
for t in drops:
    a=int((t-0.4)*SR); b2=int((t+1.4)*SR); c2=int((t+2.6)*SR); g2[a:b2]=0.12; g2[b2:c2]=np.minimum(g2[b2:c2],np.linspace(0.12,1,c2-b2))
bed*=g2[:,None]
for b in B:
    if b.get('chapter') in tm.get('drone_chapters',[]):
        nxt=next((x['start'] for x in B if x.get('chapter')==b['chapter']+1),TOT); a=int(b['start']*SR); L=int(nxt*SR)-a
        x=load(S+'drone.wav'); x=np.tile(x,(L//len(x)+1,1))[:L]; r=np.ones(L,np.float32); f=int(3*SR); r[:f]=np.linspace(0,1,f); r[-f:]=np.linspace(1,0,f)
        fx[a:a+L]+=x*r[:,None]*0.07
bed*=gain[:,None]
add('boom',0.4,0.5)
for j,b in enumerate(B):
    if b.get('chapter'): add('whoosh',b['start'],0.45); add('thud',b['start']+0.5,0.35); continue
    if b.get('sfx'): add(b['sfx'],b['start']+0.05,{'thud':0.45,'boom':0.6,'whoosh':0.4,'alarm':0.25}[b['sfx']])
    if b.get('amb'):
        nxt=next((x['start'] for x in B[j+1:] if x.get('chapter')),TOT); a=int(b['start']*SR); L=int(min(nxt,b['start']+40)*SR)-a
        x=load(S+b['amb']+'.wav'); x=np.tile(x,(L//len(x)+1,1))[:L]; r=np.ones(L,np.float32); f=int(2*SR); r[:f]=np.linspace(0,1,f); r[-f:]=np.linspace(1,0,f)
        fx[a:a+L]+=x*r[:,None]*0.06
mix=voice+bed+fx
OUT=sys.argv[3]
spk=env>0.25; db=lambda y: float(20*np.log10(np.sqrt(np.mean(y**2))+1e-9))
turns=sorted({round(t,2) for t in drops}|{round(b['start'],2) for b in B if b.get('sfx') in ('boom','thud')})
cues=[{'t':round(t,2),'sfx':'tick','why':'transition'} for t,_ in ticks]+[{'t':round(t,2),'sfx':'thud','why':'hit'} for t in hits if t]
cues+=[{'t':round(t,2),'sfx':'drop','why':'turn'} for t in drops]+[{'t':round(b['start']+0.05,2),'sfx':b['sfx'],'why':'hit'} for b in B if b.get('sfx')]
cues+=[{'t':round(b['start'],2),'sfx':'whoosh','why':'transition'} for b in B if b.get('chapter')]
SND={'kind':'episode','duration':round(tm['total'],2),'sections':[{'start':round(a,2),'end':round(secs[j+1][0] if j+1<len(secs) else tm['total'],2),'story':st,'mood':m,'music':n} for j,(a,n,m,st) in enumerate(secs)],
     'cues':cues,'turns':turns,'speech':{'voice_db':round(db(voice[:,0][spk]),1),'music_db':round(db(bed[:,0][spk]),1)}}
sf.write(OUT+'.raw.wav',mix,SR,subtype='FLOAT')
subprocess.run(['ffmpeg','-v','error','-y','-i',OUT+'.raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000','-c:a','pcm_s16le',OUT],check=True)
import re
ln=subprocess.run(['ffmpeg','-nostats','-i',OUT,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
SND['loudness']={'I':float(re.findall(r'I:\s+(-?[\d.]+) LUFS',ln)[-1]),'TP':float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',ln)[-1])}
json.dump(SND,open(OUT+'.sound.json','w'),indent=1); print('sound sheet',OUT+'.sound.json')
print('ok',TOT)
