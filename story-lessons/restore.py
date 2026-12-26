"""Import inputs only from the author's local rights-cleared workspace."""
import hashlib,json,shutil,sys
from pathlib import Path
root=Path(__file__).resolve().parent
source=Path(sys.argv[1]).resolve()
for name,expected in json.loads((root/'inputs.json').read_text()).items():
    p=(source/name).resolve()
    dest=(root/name).resolve()
    if not p.is_relative_to(source) or not dest.is_relative_to(root):
        raise ValueError(name)
    if hashlib.sha256(p.read_bytes()).hexdigest()!=expected:raise ValueError('Version mismatch for '+name)
    if dest.is_file() and hashlib.sha256(dest.read_bytes()).hexdigest()!=expected:raise ValueError('Will not overwrite changes to '+name)
    dest.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(p,dest)
