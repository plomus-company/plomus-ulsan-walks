from pathlib import Path as P
import json,base64,shutil
target=P('web')
target.mkdir(exist_ok=True)
for icon in ['icon.svg','manifest.webmanifest']:
 shutil.copyfile(P('assets')/icon,target/icon)
images=json.loads(P('assets/icons.json').read_text())
for k in [180,192,512]:
 name=f'icon-{k}.png'
 (target/name).write_bytes(base64.b64decode(images[name],validate=True))
from pathlib import Path as P
import subprocess,json,shutil,zlib
sites=json.load(open('directory.data'))
common='\n'.join(P(file+'.js').read_text()for file in ['landscape','fallback','scene','game'])
from pack_relief import pack
common=pack(common)
r=subprocess.run(['node_modules/.bin/esbuild','--bundle','--minify','--legal-comments=inline'],input=common.encode(),stdout=subprocess.PIPE,check=True)
lib='/*'+P('node_modules/three/LICENSE').read_text()+'*/\n'+r.stdout.decode()
assert len(lib)>300000
template=P('template.html').read_text()
slug='ulsan'
d=json.load(open('region.json'))
assert d['slug']==slug and d['name']=='울산' and len(d['places'])==3
assert len(sites)==17 and len(set(s['slug'] for s in sites))==17
assert all(s['url'].startswith('https://') for s in sites)
assert [p['time'] for p in d['places']]==['morning','dusk','night']
for p in d['places']:
 assert len(set(p['answers']))==3 and type(p['correct'])==int and 0<=p['correct']<=2
 assert all(p[key] for key in ['name','en','theme','model','fact','question','item'])
assert not any(c in json.dumps([d,sites],ensure_ascii=False) for c in '<>')
dest=target
js='const D='+json.dumps(d,ensure_ascii=False)+',destinations='+json.dumps(sites,ensure_ascii=False)+';\n'+lib
page=template.replace('__TAG__',d['tag']).replace('__NAME__',d['name']).replace('/*GAME*/',js.replace('</script','<\\/script'))
(dest/'index.html').write_text(page)
(dest/'sw.js').write_text(P('worker.js').read_text().replace('__REVISION__',slug+'-'+str(zlib.crc32(page.encode()))))
print(slug,len(page),len(d['sources']))

# Locally packaged artwork for this region, also available offline.
for key,value in json.loads(P('assets/scenery.json').read_text()).items():
 assert key in {f'scenery-{j}.webp' for j in range(4)}
 (target/key).write_bytes(base64.b64decode(value,validate=True))

# Original AI-generated surface atlas, bundled locally. See README for the layout.
atlas=base64.b64decode(P('assets/surfaces.b64').read_text(),validate=True)
assert atlas[8:12]==b'WEBP'
(target/'surfaces.webp').write_bytes(atlas)

# Keep photographs in separate files, independent of the initial JS bundle.
for file,photo in json.loads(P('assets/field.json').read_text()).items():
 assert file in ['field-%d.jpg'%i for i in range(12)]
 (target/file).write_bytes(base64.b64decode(photo,validate=True))
shutil.copyfile('assets/credits.txt',target/'credits.txt')
