from PIL import Image, ImageDraw
from pathlib import Path
import random, json
ROOT=Path(__file__).resolve().parents[1]; OUT=ROOT/'assets/textures'; OUT.mkdir(parents=True,exist_ok=True)
# Rebuilding source invalidates an old compressed output; regenerate it explicitly.
(OUT/'city-atlas.ktx2').unlink(missing_ok=True)
T=256; P=16; N=T-2*P
names=['facade','asphalt','sidewalk','roof','wood','brick','sand','grass']; colors=[(211,193,165),(66,69,70),(167,165,154),(136,91,75),(139,104,72),(159,91,70),(221,198,147),(75,115,63)]
r=random.Random(27); atlas=Image.new('RGB',(T*4,T*2))
for idx,(name,c) in enumerate(zip(names,colors)):
 im=Image.new('RGB',(N,N)); im.putdata([tuple(max(0,min(255,v+r.randint(-7,7))) for v in c) for _ in range(N*N)])
 d=ImageDraw.Draw(im)
 if name=='facade':
  for y in range(0,N,56): d.line((0,y,N,y),fill=(185,169,147),width=2)
 elif name=='sidewalk':
  for y in range(0,N,28):
   for x in range(0,N,28): d.rectangle((x,y,x+27,y+27),outline=(119,119,114),width=1)
 elif name in ('brick','roof'):
  for y in range(0,N,16):
   d.line((0,y,N,y),fill=(103,72,64),width=2)
   for x in range(-16,N,32): d.line((x+(y//16%2)*16,y,x+(y//16%2)*16,y+16),fill=(103,72,64))
 elif name=='wood':
  for y in range(0,N,32): d.line((0,y,N,y),fill=(96,66,47),width=2)
  for _ in range(65):
   x,y=r.randrange(N),r.randrange(N); d.line((x,y,min(N,x+r.randrange(8,45)),y),fill=(128,91,65))
 # Extrude edges, including corners, into gutters to reduce mip bleeding.
 tile=Image.new('RGB',(T,T)); tile.paste(im,(P,P)); tile.paste(im.crop((0,0,1,N)).resize((P,N)),(0,P)); tile.paste(im.crop((N-1,0,N,N)).resize((P,N)),(T-P,P)); tile.paste(tile.crop((0,P,T,P+1)).resize((T,P)),(0,0)); tile.paste(tile.crop((0,T-P-1,T,T-P)).resize((T,P)),(0,T-P)); atlas.paste(tile,((idx%4)*T,(idx//4)*T))
atlas.save(OUT/'city-atlas.webp',quality=88,method=6); atlas.save(OUT/'city-atlas.png',optimize=True)
(OUT/'manifest.json').write_text(json.dumps({'webp':'city-atlas.webp','ktx2':'city-atlas.ktx2' if (OUT/'city-atlas.ktx2').exists() else None,'tiles':names},indent=2)+'\n')
for f in (OUT/'city-atlas.webp',OUT/'city-atlas.png'): print(f.name,f.stat().st_size)
