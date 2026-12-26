from pathlib import Path
from base64 import b64encode
import json
d=Path(__file__).resolve().parent.parent/'Downloads'
for name in ['Japanese','Spanish']:
 files={ext:b64encode((d/f'{name}.{ext}').read_bytes()).decode() for ext in ['apkg','csv','pdf','json']}
 (d/(name+'-local.js')).write_text('window.offlineDownloads='+json.dumps(files)+';')
