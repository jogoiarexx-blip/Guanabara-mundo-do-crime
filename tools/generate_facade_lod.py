from PIL import Image,ImageDraw
from pathlib import Path
import random
out=Path(__file__).resolve().parents[1]/'assets/textures/facade-lod.webp'
r=random.Random(71);im=Image.new('RGB',(128,32));im.putdata([tuple(v+r.randint(-4,4) for v in (211,193,165)) for _ in range(128*32)])
d=ImageDraw.Draw(im);d.line((0,30,127,30),fill=(185,169,147),width=2)
for x in (24,64,104):
 d.rectangle((x-10,7,x+10,23),fill=(173,162,148));d.rectangle((x-8,8,x+8,22),fill=(66,104,121));d.line((x,8,x,22),fill=(109,135,143))
im.save(out,quality=90,method=6);print(out.name,out.stat().st_size)
