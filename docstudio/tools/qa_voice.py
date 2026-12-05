import json, sys, re, subprocess, numpy as np, difflib
from faster_whisper import WhisperModel
tm=json.load(open(sys.argv[1])); wav=sys.argv[2]
raw=subprocess.run(['ffmpeg','-v','error','-i',wav,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout
a=np.frombuffer(raw,np.float32)
m=WhisperModel('base.en',device='cpu',compute_type='int8')
norm=lambda s:re.sub(r'[^a-z0-9 ]','',s.lower().replace('-',' '))
bad=[]
for b in tm['beats']:
    if 'say' not in b: continue
    seg=a[int(b['start']*16000):int(b['end']*16000)+1600]
    txt=' '.join(s.text for s in m.transcribe(seg,language='en',beam_size=1)[0])
    r=difflib.SequenceMatcher(None,norm(b['say']).split(),norm(txt).split()).ratio()
    if r<0.85: bad.append((b['i'],round(r,2),b['say'],txt.strip()))
for x in bad: print(x)
print('flagged',len(bad))
