# usage: python mix_scored.py <timings.json> <narr.wav> <out.wav>
# Scored mix for a Short or episode: music cues follow the story's emotional arc (cue list in the timings file or below)
import json, os, sys, subprocess, numpy as np, soundfile as sf
HERE=os.path.dirname(os.path.abspath(__file__)); MUSIC=os.path.join(HERE,"..","music"); SFX=os.path.join(HERE,"..","public","sfx")
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR=48000
def load(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).reshape(-1,2).copy()
tm=json.load(open(sys.argv[1])); narr=sys.argv[2]; out=sys.argv[3]
B=tm['beats']; TOT=tm['total']+1.5; N=int(TOT*SR)
voice=np.zeros((N,2),np.float32); v=load(narr); voice[:len(v)]=v[:N]; voice*=0.1/np.sqrt(np.mean(voice[voice[:,0]!=0]**2))
env=np.abs(voice[:,0]); env=uniform_filter1d(env,int(SR*0.05)); env=np.clip(env/(np.percentile(env,90)+1e-6),0,1)
env=uniform_filter1d(maximum_filter1d(env[::480],60),40); env=np.repeat(env,480)[:N]
gain=(1-0.55*env).astype(np.float32)
bed=np.zeros((N,2),np.float32)
for c in tm['score']:   # {track, from, to, offset, level, fade_in, fade_out}
    a=int(c['from']*SR); L=int(min(c['to'],TOT)*SR)-a
    m=load(f"{MUSIC}/{c['track']}.mp3")[int(c.get('offset',0)*SR):]
    while len(m)<L: m=np.concatenate([m,m])
    m=m[:L]; e=np.sqrt(uniform_filter1d(m[:,0]**2+1e-9,int(3*SR))); m=m*(np.median(e)/e)[:,None]
    m/=(np.sqrt(np.mean(m**2))+1e-6)
    r=np.ones(L,np.float32); fi=int(c.get('fade_in',1.0)*SR); fo=int(c.get('fade_out',1.5)*SR)
    if fi: r[:fi]=np.linspace(0,1,fi)
    if fo: r[-fo:]=np.minimum(r[-fo:],np.linspace(1,0,fo))
    bed[a:a+L]+=m*r[:,None]*c.get('level',0.04)
bed*=gain[:,None]
fx=np.zeros((N,2),np.float32); S=SFX+"/"
for f in tm.get('fx',[]):  # {name, at, vol, dur(optional, for loops), fade}
    x=load(S+f['name']+'.wav'); a=int(f['at']*SR)
    if 'dur' in f:
        L=int(f['dur']*SR); x=np.tile(x,(L//len(x)+1,1))[:L]; fd=int(f.get('fade',1.0)*SR)
        r=np.ones(L,np.float32); r[:fd]=np.linspace(0,1,fd); r[-fd:]=np.linspace(1,0,fd); x=x*r[:,None]
    x=x[:N-a]; fx[a:a+len(x)]+=x*f['vol']
mix=voice+bed+fx
sf.write(out+'.raw.wav',mix,SR,subtype='FLOAT')
subprocess.run(['ffmpeg','-v','error','-y','-i',out+'.raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000','-c:a','pcm_s16le',out],check=True)
# Sound sheet for tools/sound_check.py (owner's rule 12 Dec 2026): each score cue may carry "mood" and "story", each fx cue
# a "why" (reveal|turn|hit|transition|ambience); tm["turns"] lists story turns (seconds). Writes <out>.sound.json.
if all(c.get('mood') for c in tm['score']):
    import re
    spk=env>0.25; db=lambda y: float(20*np.log10(np.sqrt(np.mean(y**2))+1e-9))
    sc=sorted(tm['score'],key=lambda c:c['from']); secs=[]
    for j,c in enumerate(sc):
        end=sc[j+1]['from'] if j+1<len(sc) else tm['total']
        secs.append({'start':round(c['from'],2),'end':round(end,2),'story':c.get('story',''),'mood':c['mood'],'music':c['track']})
    if secs: secs[0]['start']=0.0
    ln=subprocess.run(['ffmpeg','-nostats','-i',out,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    SND={'kind':tm.get('kind','short'),'duration':round(tm['total'],2),'sections':secs,
         'cues':[{'t':round(f['at'],2),'sfx':f['name'],'why':f.get('why','hit')} for f in tm.get('fx',[])],'turns':tm.get('turns',[]),
         'speech':{'voice_db':round(db(voice[:,0][spk]),1),'music_db':round(db(bed[:,0][spk]),1)},
         'loudness':{'I':float(re.findall(r'I:\s+(-?[\d.]+) LUFS',ln)[-1]),'TP':float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',ln)[-1])}}
    json.dump(SND,open(out+'.sound.json','w'),indent=1); print('sound sheet',out+'.sound.json')
print('ok',TOT)
