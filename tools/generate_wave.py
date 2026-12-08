from PIL import Image
import math
from pathlib import Path
p=Path(__file__).resolve().parents[1]/'assets/textures/wave.webp'
im=Image.new('RGB',(128,128));px=im.load()
for y in range(128):
 for x in range(128):
  v=math.sin(2*math.pi*(x/64+.27*math.sin(y*2*math.pi/64)))
  px[x,y]=(36,40,42) if v>.20 else (224,217,194)
im.save(p,'WEBP',quality=92)

# Extract the existing atlas tiles without the mip gutters for repeatable road materials.
atlas=Image.open(p.parent/'city-atlas.png')
for name,col in [('road',1),('walk',2)]:
 atlas.crop((col*256+16,16,col*256+240,240)).resize((256,256),Image.Resampling.LANCZOS).save(p.parent/(name+'.webp'),'WEBP',quality=88)
