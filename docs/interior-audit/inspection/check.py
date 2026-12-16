from pathlib import Path
from zipfile import ZipFile
import hashlib,json,os,re
from PIL import Image
root=Path('../..').resolve()
archive=root.parent/'Moonpine-Gate-F-Approved.zip'
with ZipFile(archive) as z:
 assert z.testzip() is None
 names={n for n in z.namelist() if not n.endswith('/')}
 for n in names:
  p=root.parent/n
  assert z.read(n)==p.read_bytes(),n
 print(archive.name,hashlib.sha256(archive.read_bytes()).hexdigest(),len(names),'original files identical, CRC check passed')
 extras=[p for p in root.rglob('*') if p.is_file() and not p.is_relative_to(Path.cwd()) and not any(k in p.parts for k in ('.git','node_modules','dist','.tmp','__pycache__')) and not p.name.endswith('.blend1') and str(p.relative_to(root.parent)) not in names]
 print('Additional source files outside audit vs approved archive',extras)
 assert not extras
for p in (root/'public').rglob('*'):
 if p.is_file():assert p.read_bytes()==(root/'dist'/p.relative_to(root/'public')).read_bytes()
print('Public and served build assets identical')
for folder,count in [('architectural-diagrams',17),('screenshots',22)]:
 files=list(Path(folder).glob('*.png'));assert len(files)==count
 for p in files:Image.open(p).verify()
 print(folder,count,'valid PNGs')
for p in Path('.').rglob('*.json'): json.loads(p.read_bytes())
for p in Path('.').rglob('*.md'):
 for link in re.findall(r'\]\(([^)]+)\)',p.read_text()):
  assert (p.parent/link).exists(), (p,link)
print('JSON and local Markdown link checks passed')
