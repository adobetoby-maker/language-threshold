"""Export one English-support app module to Anki. Read only the specified authored card list."""
import argparse,json,re
from pathlib import Path
from packs import as_card,deck,langs
def convert(items,language,module,path):
    lang=next(k for k,n in langs.items() if n==language)
    if not re.fullmatch(r'[a-z0-9-]+',module):raise ValueError('Use the module slug')
    rec=[];seen=set()
    for row in items:
        if row.get('language',language)!=language or row.get('nativeLanguage','English')!='English':raise ValueError('Wrong language pair')
        if 'translations' in row:
            target=row['translations'].get(language)
            if not target:continue
            raw=dict(id=row['id'],language=language,translation=row['english'],**{k:target.get(k) or '' for k in ['word','romanization','example','exampleTranslation']})
        else:
            raw=dict(row,language=language)
        if raw.get('audio'):raise ValueError('Attach media only through the verified local story source')
        if raw['id'] in seen:raise ValueError('Duplicate card ID')
        seen.add(raw['id'])
        card=as_card(dict(raw,tag=module,topic=module.replace('-',' ').title()))
        if any(re.search(r'\[sound:|\[anki:tts',v,re.I) for v in card.values() if isinstance(v,str)):raise ValueError('Use plain text')
        rec.append(card)
    if not rec:raise ValueError('No matching cards')
    if path.exists():raise FileExistsError(path)
    deck(lang,rec,module,path)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('input',type=Path);p.add_argument('language',choices=list(langs.values()));p.add_argument('module');p.add_argument('output',type=Path)
    args=p.parse_args();convert(json.loads(args.input.read_text()),args.language,args.module,args.output)
