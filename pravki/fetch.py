import json,re,subprocess,sys
s=open(sys.argv[1]).read();j=json.JSONDecoder().raw_decode(s[s.index('{'):])[0]
print(j['status_counts'])
names={'Xw0IGfLXWBDTMChJCkQ0':'L','QJVjOXl1PiwpCzrSc6Iy':'D','BmRfLoWGOMvRmNTSSAWE':'sfx_ding','WCna2hGjOZAasyvFaI4X':'sfx_fall','JqJFxib2FCUjsWoSOGsT':'sfx_type','ew4bpJFmmfDUUqRb0SMm':'sfx_trombone','7etKTZaIfaKEM18irUZ4':'sfx_boom','QwungCHT9CQMnNhtSUPC':'sfx_ring','Gz1OqHf9wbIacasEvKIB':'sfx_amb'}
for g in j['generation_links']:
    r=subprocess.run(['curl','-sS','-m','40','-o',f"out/{names[g['generation_id']]}.mp3",'-w','%{http_code} %{size_download}',g['fallback_download_url']],capture_output=True,text=True);print(names[g['generation_id']],r.stdout,r.stderr[:200])
sc=json.load(open('script.json'));W={}
for m in j['media']:
    if 'words' not in m:continue
    k=names[m['generation_id']];lines=[];cur=[];tag=False
    for w in m['words']:
        t=w['text']
        if t.startswith('['):
            tag=True
            if cur:lines.append(cur);cur=[]
        if not tag:cur.append([w['start'],w['end'],t])
        if t.endswith(']'):tag=False
    if cur:lines.append(cur)
    ids=[i for i,wh,_ in sc if wh==k];print(k,len(lines),len(ids));assert len(lines)==len(ids)
    for i,l in zip(ids,lines):W[i]=l;print(i,round(l[0][0],2),round(l[-1][1],2),' '.join(x[2] for x in l))
json.dump(W,open('words.json','w'))
