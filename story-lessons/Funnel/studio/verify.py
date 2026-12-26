from anki.collection import Collection,ImportAnkiPackageRequest
import json, csv, tempfile, subprocess, pathlib
P=pathlib.Path
with tempfile.TemporaryDirectory() as tmp:
 a=Collection(str(P(tmp)/'check.anki2'))
 try:
  for code,total in [('ja',79),('es',67)]:
   data=json.load(open('studio/'+code+'.json'))
   name=data['name']
   p=P('site/chapters/files/Kindled-'+name)
   assert len(data['cards'])==total==len(list(csv.DictReader(p.with_suffix('.csv').open(encoding='utf-8-sig'))))
   req=ImportAnkiPackageRequest(package_path=str(p.with_suffix('.apkg').resolve()))
   req.options.with_scheduling=False
   for n in [1,2]:
    a.import_anki_package(req)
    notes=[a.get_note(id) for id in a.find_notes('') if a.get_note(id)['Language']==name]
    assert len(notes)==total
    for note in notes:
     clip=note['Recording'][7:-1]
     assert (P(a.media.dir())/clip).read_bytes()==(P('site/chapters/audio')/clip).read_bytes()
     assert note['Target'] and note['Example'] and note['Translation']
   assert all((P('site/chapters/art')/(s['scene']+'.jpg')).exists() for s in data['lines'])
   for c in data['cards']:
    dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','site/chapters/audio/'+c['audio']]))
    assert abs((c['end']-c['start']+.25)-dur)<.1
   print(name,'passed double Anki import, captions, CSV, illustrations and audio file checks',total)
 finally:a.close()
