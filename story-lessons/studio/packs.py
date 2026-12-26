"""Generate the two draft word packs from local content. No remote requests."""
import base64,csv,hashlib,html,json,os,re,shutil,subprocess,sys
from pathlib import Path
import genanki
studio=Path(__file__).resolve().parent
base=studio.parent
dest=base/'Downloads'
film=Path(os.environ.get('FILM','film'))
source=json.loads((studio/'scene-map.json').read_text())
genres, examples=json.loads(subprocess.check_output(['node','-e',(studio/'genres.js').read_text()+'\nconsole.log(JSON.stringify([genres,examples]))']))
langs={'ja':'Japanese','es':'Spanish'}
def safe(s):return html.escape(str(s))
def as_card(item):
    """Accept app FlashcardEntry terms, or a ModuleDeckPair with an explicit target."""
    target=item['language']
    if target not in langs.values():raise ValueError('Specify Spanish or Japanese as target')
    if 'english' in item:
        word,meaning=item['translation'],item['english']
    else:
        word,meaning=item['word'],item['translation']
    if not word.strip() or not meaning.strip():raise ValueError('Empty card')
    return dict(id=item['id'],word=word,english=meaning,reading=item.get('reading',''),romaji=item.get('romanization',''),sentence=item.get('example',''),gloss=item.get('exampleTranslation',''),audio=item.get('audio',''),topic=item.get('topic','Vocabulary'),tag=item.get('tag','vocabulary'),lemma=item.get('lemma',word),chapter=item.get('chapter',''),note=item.get('note',''))
def materials(lang):
    language=langs[lang];ja=lang=='ja'
    cards=[]
    for index,group in enumerate(genres):
        for j,(meaning,es,jp,hira,rom) in enumerate(group['items']):
            a,b,c=examples[index][j]
            cards.append(as_card(dict(id='magic-'+group['slug']+'-'+str(j+1),language=language,english=meaning,translation=jp if ja else es,reading=hira if ja else '',romanization=rom if ja else '',example=b if ja else a,exampleTranslation=c,topic=group['title'],tag=group['slug'])))
    t=source['tracks'][lang];master=film/t['source']
    if hashlib.sha256(master.read_bytes()).hexdigest()!=t['sha256']:raise ValueError('Recording changed, check timestamps before export')
    for word in t['wordLinks']:
        line=t['segments'][word['line']];filename='lt-kindled-01-'+line['id']+'.mp3'
        clip=dest/'audio'/filename
        subprocess.run(['ffmpeg','-nostdin','-y','-loglevel','error','-i',str(master),'-ss',str(line['start']),'-t',str(line['end']-line['start']),'-map','0:a:0','-map_metadata','-1','-c:a','copy',str(clip)],check=True)
        form=word['form']
        assert form in line['text']
        readings={'数えた':'かぞえた','泣いて':'ないて'}
        cards.append(as_card(dict(id='kindled-jab-tonk-01-'+str(word['id']),language=language,word=form,translation=word['meaning'],reading=readings.get(form,word['reading']),romanization=word['rom'],example=line['text'],exampleTranslation=line['en'],audio=filename,topic='Kindled · Scene '+str(line['scene']+1),tag='kindled',lemma=word['lemma'],chapter='Jab and Tonk · Chapter 1',note=word['note'])))
    assert len(cards)==len(set(x['id'] for x in cards))==52
    return cards
css=""".card{font-family:-apple-system,BlinkMacSystemFont,Arial,sans-serif;font-size:18px;line-height:1.5;background:#0a131e;color:#fff5df;text-align:center;margin:0;padding:20px 12px}
.lt{max-width:510px;background:#132131;border:1px solid #ffffff22;border-radius:20px;margin:auto;padding:24px 16px;color:#fff6e7;overflow-wrap:anywhere}
.k{font-size:11px;letter-spacing:1.5px;color:#f0c37d;text-transform:uppercase}.q{font:32px Georgia,serif;line-height:1.25;margin:24px auto 16px}
.a{font-size:29px;line-height:1.4;margin:15px 0 5px;font-weight:600}.muted{font-size:15px;color:#c3d0dc;margin:10px auto}.reading{color:#8fdfc0;font-size:16px}
.divider{border-top:1px solid #ffffff26;margin:18px 0 15px}.brand{margin-top:16px;font-size:12px}.brand a{color:#e7bf7c}b{color:#f0c37d}
.nightMode .lt{background:#132131;color:#fff6e7}"""
fields=['English','Target','Reading','Romaji','Example','Translation','Recording','Theme','Base','Explanation','Language','Source']
front='<div class="lt"><div class="k">{{Theme}}</div><div class="q">{{English}}</div><div class="muted">How would you say this in {{Language}}?</div></div>'
back='''<div class="lt"><div class="k">{{Theme}}</div><div class="muted">{{English}}</div><div class="a">{{Target}}</div>{{#Reading}}<div class="reading">{{Reading}} · {{Romaji}}</div>{{/Reading}}{{#Base}}<div class="muted">Base form · {{Base}}</div>{{/Base}}<div class="divider"></div>{{#Example}}<div>{{Example}}</div><div class="muted">{{Translation}}</div>{{/Example}}{{#Recording}}<div>{{Recording}}</div>{{/Recording}}{{#Explanation}}<div class="muted">{{Explanation}}</div>{{/Explanation}}<div class="k">{{Source}}</div><div class="brand"><a href="https://languagethreshold.com/">Language Threshold</a></div></div>'''
def deck(lang,cards,module=None,output=None):
    name=langs[lang];prior=lang=='ja'
    m=genanki.Model(1911038921+int(prior),'Language Threshold '+name+' · Story v1',fields=[dict(name=n) for n in fields],templates=[dict(name='English to '+name,qfmt=front,afmt=back)],css=css)
    deck_id=1907265002+int(prior) if not module else 1000000000+int(hashlib.sha256((name+'-'+module).encode()).hexdigest()[:8],16)%1000000000
    d=genanki.Deck(deck_id,'Language Threshold::'+name+'::'+(module or 'Magic and Fantasy'),description='Language Threshold · '+name+' · '+module if module else 'Forty fantasy terms and twelve cards with the original '+name+' narration from Kindled, Jab and Tonk. Study from English.')
    for i,c in enumerate(cards):
        fields1=[safe(c[x]) for x in ['english','word','reading','romaji','sentence','gloss']]
        fields1[4]=fields1[4].replace(fields1[1],'<b>'+fields1[1]+'</b>',1)
        fields1.extend(['[sound:'+c['audio']+']' if c['audio'] else '',safe(c['topic']),safe(c['lemma']) if c['lemma']!=c['word'] else '',safe(c['note']),name,safe(c['chapter']) or ('Practice sentence' if c['sentence'] else '')])
        d.add_note(genanki.Note(model=m,fields=fields1,guid=genanki.guid_for('lt-module-'+module if module else 'lt-story-v1',lang,c['id']),tags=['LT::'+name+'::'+c['tag']],due=i+1))
    pkg=genanki.Package(d)
    pkg.media_files=sorted({str(dest/'audio'/c['audio']) for c in cards if c['audio']})
    pkg.write_to_file(str(output or dest/(name+'.apkg')))
    print(name,'cards',len(cards),'unique clips',len(pkg.media_files))
def run():
    for n in (1,42):
        shutil.copyfile(film/f'ch01/stills/s{n:03}.png',dest/f'art/{n}.png')
    for lang,name in langs.items():
        cards=materials(lang)
        (dest/(name+'.json')).write_text(json.dumps({'target':name,'support':'English','cards':cards},ensure_ascii=False,indent=2))
        with (dest/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
            writer=csv.writer(f)
            keys=['english','word']+(['reading','romaji'] if lang=='ja' else [])+['lemma','sentence','gloss','topic','note','id']
            writer.writerow(['English',name]+(['Kana','Romaji'] if lang=='ja' else [])+['Dictionary form','Example','Example in English','Theme','Usage note','ID'])
            for c in cards:writer.writerow([c[k] for k in keys])
        deck(lang,cards)
if __name__=='__main__':run()
