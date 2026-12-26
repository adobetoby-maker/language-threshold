"""Run from Funnel. Builds the shared, pinned chapter data, downloadable decks and voice-only clips."""
import csv,json,os,re,sys,subprocess as sp,html,hashlib
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,str(Path('../studio').resolve()))
import packs
root=Path('site/chapters')
packs.dest=root
opening=json.loads(Path('../studio/scene-map.json').read_text())['tracks']
names={'ja':['Before dawn','The cliff path','The thieving jay','Through the rain'],'es':['Before dawn','The cliff path','Through the rain']}
# Keep English glosses idiomatic and specific to the story.
sense={'corteza':'tree bark','anciano':'the Elder','rollito':'a small roll of bark','contar':'to count','llevar':'to carry','margen':'leeway','tarde':'late','樹皮':'tree bark','つく':'put (hands) on, catch a breath','余裕':'leeway','一本':'one long, thin item','おっきい':'big (informal)','うるさい':'noisy','長老':'the Elder','踏みまちがえる':'to miss a step','一歩':'one step','カケス':'a jay','お兄ちゃん':'big brother'}
def audio(lang,c):
    a,b=c['start'],c['end']
    out=root/'audio'/c['audio']
    if not out.exists() or os.getenv("REBUILD_AUDIO"):
        sp.run(['ffmpeg','-nostdin','-v','error','-y','-ss',str(a),'-t',str(round(b-a,3)),'-i',os.environ['FILM']+'/ch01-'+lang+'/audio/narration.mp3','-af','adelay=110:all=1,apad=pad_dur=0.14','-vn','-ac','1','-c:a','libmp3lame','-b:a','96k',str(out)],check=True)
def make(lang):
    name=packs.langs[lang];ja=lang=='ja'
    parts=[json.loads(p.read_text()) for p in sorted(Path('inputs',lang).glob('part-*.json'))]
    master=Path(os.environ['FILM'])/opening[lang]['source']
    duration=float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(master)]))
    assert abs(parts[-1]['lines'][-1]['end']-duration)<0.1
    # Voice activity gaps let us move approximate transcript boundaries away from the spoken word.
    sil=sp.run(['ffmpeg','-nostdin','-hide_banner','-i',str(master),'-af','silencedetect=noise=-39dB:d=0.095','-f','null','-'],stderr=sp.PIPE,text=True,check=True).stderr
    rests=list(zip(*[[float(v) for v in re.findall('silence_'+k+': ([0-9.]+)',sil)]for k in ['start','end']]))
    def snap(t):
        if t==0 or t>duration-.1:return t
        a,b=min(rests,key=lambda r:max(t-r[1],r[0]-t,0))
        return round((a+b)/2,3) if a-.23<t<b+.23 and abs((a+b)/2-t)<.55 else t
    lines=[]; ix={};deck=[]; info=[]
    for part in parts:
        k=part['part']
        group=[]
        for i,l in enumerate(part['lines']):
            group.append(l)
            last=i==len(part['lines'])-1 or part['lines'][i+1]['piece']!=l['piece']
            if not(last or re.search(r'[.!?。！？…][»”"」\']?$',l['text']) or l['end']-group[0]['start']>=9):continue
            first=group[0]
            for g in group:ix[g['i']]=len(lines)
            text=('' if ja else ' ').join(g['text'] for g in group)
            en=' '.join(g['en'] for g in group)
            ruby=''.join(re.sub(r'[ +]','',g.get('ruby','')) for g in group)
            line=dict(start=snap(first['start']),end=snap(l['end']),part=k,scene=l['piece'],text=text,en=en,ruby=ruby)
            lines.append(line);group=[]
        info.append(dict(title=names[lang][k-1],num=k))
    # The opening scenes have edited English and complete sentence cues in the first prototype.
    for s in opening[lang]['segments']:
        if s['first'] not in ix or ix[s['first']]!=ix[s['last']]:continue
        t=lines[ix[s['first']]]
        if t['text']==s['text']:t.update(en=s['en'])
    for i,t in enumerate(lines):
        assert t['end']>t['start'],t
        assert not i or abs(lines[i-1]['end']-t['start'])<.01
        if ja:assert re.sub(r'\{([^}|]+)\|[^}]+\}',r'\1',t['ruby'])==t['text']
    for part in parts:
        k=part['part']
        for word in part['core_deck']:
            w=next(v for v in part['words'] if v['lemma']==word and v['new_in_part'])
            idx=ix[w['example_line']]
            if word in ['長老','anciano','corteza','樹皮','数える','contar']:idx=1 if word in ('数える','contar') else 0
            s=lines[idx]
            assert s['part']==k
            match=re.search('|'.join(('' if ja else r'\b')+re.escape(f)+('' if ja else r'\b') for f in sorted(w['forms'],key=len,reverse=True)),s['text'],re.I)
            if not match:raise ValueError((word,w['forms'],s['text']))
            form=match.group()
            meaning=sense.get(word,w['meaning']).replace('; ',', ')
            if ja and w['pos']=='verb' and not meaning.startswith('to '):meaning='to '+meaning
            target='la Anciana' if word=='anciano' else word
            if word=='感じる' and form=='感じ':
                target=word=form
                w={**w,'reading':'かんじ','romaji':'kanji','pos':'noun'}
                meaning='feeling'
            note={'contar':'Contó means “he counted” here. The accent marks the final stressed syllable.','数える':'数えた is the plain past form of 数える. Jab has finished counting.','樹皮':'樹 means tree and 皮 means skin. Together they mean bark.'}.get(word,'')
            deck.append(dict(id=f'jt-1-{lang}-'+hashlib.sha256((word+w['pos']).encode()).hexdigest()[:12],word=target,english=meaning,reading=w.get('reading',''),romaji=w.get('romaji',''),lemma=word,form=form,pos=w['pos'],sentence=s['text'],gloss=s['en'],line=idx,part=k,note=note,start=s['start'],end=s['end'],audio=f'lt-jt1-{lang}-{idx:03}.mp3',topic=f'Kindled · Part {k}',tag=f'part{k}',chapter='Jab and Tonk · Chapter 1'))
    assert len({c['id'] for c in deck})==len(deck)
    out=dict(lang=lang,name=name,parts=info,cards=deck,lines=lines)
    (root/f'{lang}.js').write_text('window.chapter='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';')
    Path('studio',lang+'.json').write_text(json.dumps(out,ensure_ascii=False,indent=1))
    with (root/'files'/f'Kindled-{name}.csv').open('w',encoding='utf-8-sig',newline='') as f:
        keys=['part','word','english']+(['reading','romaji'] if ja else [])+['form','sentence','gloss']
        writer=csv.DictWriter(f,fieldnames=keys,extrasaction='ignore');writer.writeheader();writer.writerows(deck)
    clips={c['audio']:c for c in deck}
    with ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(lambda c:audio(lang,c),clips.values()))
    packs.deck(lang,deck,'Kindled · Jab and Tonk · Chapter 1',root/'files'/f'Kindled-{name}.apkg')
    print(lang,len(lines),'cues',len(deck),'cards',max(len(c['sentence']) for c in deck),'max sentence',len(rests),'silent gaps')
for lang in ('ja','es'):make(lang)
