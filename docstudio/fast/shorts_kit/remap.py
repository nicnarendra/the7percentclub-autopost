import json,sys,importlib.util,pprint
for c in sys.argv[1:]:
    o=json.load(open(f'/tmp/fr_old/{c}/s_timings.json')); n=json.load(open(f'/tmp/fr/{c}/s_timings.json'))
    ob,nb=o['beats'],n['beats']
    d=[round((nb[i]['end']-nb[i]['start'])-(ob[i]['end']-ob[i]['start']),3) for i in range(1,len(ob))]
    assert all(abs(x)<0.01 for x in d), (c,d)
    oe,ne=ob[1]['start'],nb[1]['start']
    os1=ob[0]['sents'][1][0] if len(ob[0]['sents'])>1 else None
    ns1=nb[0]['sents'][1][0] if len(nb[0]['sents'])>1 else None
    pts=[(0,0)]+([(os1,ns1)] if os1 and ns1 else [])+[(oe,ne)]
    def f(t):
        if t>=oe: return round(t+ne-oe,2)
        for (a,A),(b,B) in zip(pts,pts[1:]):
            if a<=t<=b: return round(A+(t-a)*(B-A)/(b-a),2)
    spec=importlib.util.spec_from_file_location('s',f'/tmp/fr_old/{c}/score.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    S=m.SC['short']; S['turns']=[f(t) for t in S['turns']]
    for x in S['score']: x['from']=f(x['from']); x['to']=f(x['to']) if x['to']<o['total']-0.05 else round(n['total'],2)
    for x in S['fx']: x['at']=f(x['at'])
    src=open(f'/tmp/fr_old/{c}/score.py').read().split('\n')
    hdr=[l for l in src if l.startswith('#')][:1]
    open(f'examples/{c}/score.py','w').write('\n'.join(hdr)+'\n# Times re-fitted 27 Dec 2026 to the new opening line (hook first); later beats shifted by %.2f s.\nSC = %s\n'%(ne-oe,pprint.pformat(m.SC,width=140,sort_dicts=False)))
    lastS=nb[0]['sents'][-1][0]-nb[0]['start']
    for obj in (json.load(open(f'/tmp/fr/{c}/short.json')),):
        for v in obj['beats'][0]['v']:
            if v.get('dt')=='S1': v['dt']=round(lastS,2)
        json.dump(obj,open(f'/tmp/fr/{c}/short.json','w'),indent=1,ensure_ascii=False)
    for v in n['beats'][0]['v']:
        if v.get('dt')=='S1': v['dt']=round(lastS,2)
    json.dump(n,open(f'/tmp/fr/{c}/s_timings.json','w'),indent=1,ensure_ascii=False)
    print(c,'shift %.2f'%(ne-oe),'first sentence %.2f s'%(nb[0]['sents'][0][1]-nb[0]['start']),'total',round(n['total'],1))
