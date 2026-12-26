"""Read-only adapter from film production material to a self-contained lesson preview."""
import os,sys,json,re,hashlib,subprocess,base64
from pathlib import Path
folder=Path(__file__).resolve().parent; out=folder.parent
film=Path(os.environ["FILM"])
def read(p):return json.loads(p.read_text())
def uri(type,b): return 'data:'+type+';base64,'+base64.b64encode(b).decode()
def digest(p):
 return hashlib.sha256(p.read_bytes()).hexdigest()
spec=read(folder/'editorial.json')
scenes,cues,en,focus=(spec[key] for key in ('scenes','cues','en','focus'))
data={'scenes':scenes,'tracks':{},'art':{}}
ledger={'id':'kindled/jab-and-tonk/ch01','chapter':'Nine Days to Meridian','scope':'Private scene preview, opening only','support':'English','tracks':{},'images':{}}
for lang in ['es','ja']:
 p=film/('ch01-'+lang); a=p/'audio/narration.mp3'; pairs=read(p/'build/pairs.json'); vocab=read(p/'build/vocab.json')
 lines=[];words=[];start=0
 for idx,(first,last,end) in enumerate(cues[lang]):
  group=pairs[first:last+1]; s=group[0]['id'];assert all(x['id']==s for x in group)
  raw=(' ' if lang=='es' else '').join(x['tr'] for x in group)
  if lang=='ja':raw=re.sub(r'[+ ]','',raw)
  plain=re.sub(r'\{([^|]+)\|[^}]+\}',r'\1',raw)
  lines.append(dict(id=f'{lang}-{s}-{first}',scene=int(s[1:])-1,first=first,last=last,raw=raw,text=plain,en=en[lang][idx],start=start,end=end))
  start=end
 for i,entry in enumerate(focus):
  lemma,form,meaning,rom,note=(*entry[:3],'',entry[7]) if lang=='es' else (entry[3],entry[4],entry[6],entry[5],entry[8])
  v=next(x for x in vocab if x['lemma']==lemma)
  assert form in v['forms'], form
  hits=[k for k,l in enumerate(lines) if l['scene']==i//4 and form in l['text'] and any(j in v['lines'] for j in range(l['first'],l['last']+1))]
  assert hits,form
  k=hits[0];words.append(dict(id=i,lemma=lemma,form=form,meaning=meaning,line=k,rom=rom,reading=v.get('reading',''),note=note))
 # Copy unmodified MP3 frames once per language, never mix narration with a second voice.
 audio=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(a),'-t',str(start+.08),'-map','0:a:0','-map_metadata','-1','-c:a','copy','-f','mp3','-'])
 data['tracks'][lang]=dict(lines=lines,words=words,audio=uri('audio/mpeg',audio))
 ledger['tracks'][lang]=dict(source=str(a.relative_to(film)),sha256=digest(a),segments=lines,wordLinks=words)
for n in (1,2,3,26,42):
 f=film/f'ch01/stills/s{n:03}.png'
 data['art'][str(n)]=uri('image/png',f.read_bytes())
 ledger['images'][str(n)]=str(f.relative_to(film))
(out/'studio/scene-map.json').write_text(json.dumps(ledger,ensure_ascii=False,indent=2))
html=(folder/'preview.html').read_text().replace('/*GENRES*/',(folder/'genres.js').read_text()).replace('/*CONTENT*/',json.dumps(data,ensure_ascii=False).replace('</','<\\/')).replace('/*ICONS*/',(folder/'icons.json').read_text())
(out/'Kindled.html').write_text(html)
print('Built',len(html),'bytes')
