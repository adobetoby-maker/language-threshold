import os,tempfile,sys,re,csv,subprocess,json,zipfile
from pathlib import Path
from anki.collection import Collection,ImportAnkiPackageRequest
d=Path(__file__).resolve().parent.parent/'Downloads'
def test():
 with tempfile.TemporaryDirectory() as temp:
  c=Collection(str(Path(temp)/'check.anki2'))
  try:
   for i,name in enumerate(['Spanish','Japanese']):
    p=d/(name+'.apkg')
    req=ImportAnkiPackageRequest(package_path=str(p));req.options.with_scheduling=False
    for turn in range(2):
     log=c.import_anki_package(req)
     assert c.card_count()==52*(i+1),c.card_count()
     print(name,turn+1,c.card_count(),'total')
    cards=list(csv.reader((d/(name+'.csv')).open(encoding='utf-8-sig')))
    assert len(cards)==53
    notes=[c.get_note(n) for n in c.find_notes('') if c.get_note(n)['Language']==name]
    assert len(notes)==52
    audio=[]
    for note in notes:
     assert note['Target'] and note['English'] and note['Translation'] and note['Example']
     if name=='Japanese':assert note['Reading'] and note['Romaji']
     card=note.cards()[0]
     assert note['English'] in card.question() and note['Target'] in card.answer()
     if note['Recording']:
      clip=re.fullmatch(r'\[sound:([^\]]+)\]',note['Recording'])[1];audio.append(clip)
      assert (Path(c.media.dir())/clip).read_bytes()==(d/'audio'/clip).read_bytes()
      assert len(card.answer_av_tags())==1
    assert len(audio)==12
    for clip in set(audio):
     subprocess.run(['ffmpeg','-nostdin','-v','error','-xerror','-i',str(d/'audio'/clip),'-f','null','-'],check=True)
    print(name,len(notes),'cards,',len(audio),'linked sentences,',len(set(audio)),'decoded files')
  finally:c.close()
if __name__=='__main__':test()
