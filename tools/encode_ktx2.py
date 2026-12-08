from pathlib import Path
import shutil,subprocess,json
p=Path(__file__).resolve().parents[1]/'assets/textures'; exe=shutil.which('toktx')
if not exe: raise SystemExit('Instale KTX-Software (toktx) e adicione ao PATH. O WebP continua funcional.')
tmp=p/'city-atlas.tmp.ktx2'; out=p/'city-atlas.ktx2'
subprocess.run([exe,'--t2','--encode','uastc','--uastc_quality','2','--zcmp','9','--genmipmap','--assign_oetf','srgb',str(tmp),str(p/'city-atlas.png')],check=True)
tmp.replace(out); m=json.loads((p/'manifest.json').read_text());m['ktx2']=out.name;(p/'manifest.json').write_text(json.dumps(m,indent=2)+'\n');print(out.name,out.stat().st_size)
