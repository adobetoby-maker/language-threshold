from export_cards import convert
from anki.collection import Collection,ImportAnkiPackageRequest
from pathlib import Path
import tempfile,json,sys
data=json.loads(Path(sys.argv[1]).read_text())
with tempfile.TemporaryDirectory() as root:
 root=Path(root)
 c=Collection(str(root/'compat.anki2'))
 try:
  for lang in ['Spanish','Japanese']:
   file=root/(lang+'.apkg')
   convert(data,lang,'orthopedics',file)
   req=ImportAnkiPackageRequest(package_path=str(file));req.options.with_scheduling=False;c.import_anki_package(req)
   notes=[c.get_note(n) for n in c.find_notes('') if c.get_note(n)['Language']==lang]
   assert {n['English']:n['Target'] for n in notes}=={row['english']:row['translations'][lang]['word'] for row in data if lang in row['translations']}
   print(lang,'checked',len(notes),'English prompts and target answers')
 finally:c.close()
