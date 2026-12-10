# copy visuals/sfx fields from episode.json into e_timings.json after editing build_ep.py (no re-voicing needed if text is unchanged)
import json
ep=json.load(open('/tmp/fr/lufthansa-heist/episode.json')); tm=json.load(open('/tmp/fr/lufthansa-heist/e_timings.json'))
for a,b in zip(ep['beats'],tm['beats']):
    if 'chapter' in a: b['music']=a['music']; b['title']=a['title']; continue
    assert a['say']==b['say'], (a['say'],b['say'])
    for k in list(b.keys()):
        if k not in ('i','start','end','say','sents') and k not in a: del b[k]
    for k,v in a.items():
        if k!='say': b[k]=v
for k in ('intro_music','drone_chapters'): tm[k]=ep[k]
json.dump(tm,open('/tmp/fr/lufthansa-heist/e_timings.json','w'),indent=1); print('synced')
