from tempfile import TemporaryDirectory
from pathlib import Path
from PIL import Image,ImageOps
import subprocess,sys
raw=Path("art/materials/exports")
with TemporaryDirectory() as tmp:
 p=Path(tmp)
 src=p/"ashlar_albedo.png"
 src.symlink_to(raw.resolve()/src.name)
 normal=p/"ashlar_normal.png"
 def bad(name,reason):
  result=subprocess.run([sys.executable,'.agents/skills/material-maker/scripts/maps.py',str(p),str(p/'web')],capture_output=True,text=True)
  assert result.returncode!=0 and reason in result.stderr,(result.returncode,result.stderr)
  print(name, "rejected as expected")
 bad("Missing map","FileNotFoundError")
 Image.new("RGB",(1024,1024),(128,128,255)).save(normal)
 bad("Mismatched sizes","unmatched dimensions")
 Image.new("RGB",(2048,2048),(128,128,255)).save(normal)
 bad("Flat map","Unexpected normal convention")
 r,g,b=Image.open(raw/normal.name).convert('RGB').split()
 Image.merge("RGB",(r,ImageOps.invert(g),b)).save(normal)
 bad("Inverted green","Unexpected normal convention")
