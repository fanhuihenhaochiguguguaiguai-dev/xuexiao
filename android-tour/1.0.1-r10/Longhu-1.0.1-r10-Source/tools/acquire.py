"""Fetch redistributable CC0 materials; cache animation reference only for embedding in the final game."""
from pathlib import Path
import subprocess as sp, json, hashlib,concurrent.futures as cf
Path('ref').mkdir(exist_ok=True)
Path('assets').mkdir(exist_ok=True)
def get(src,name,digest=None):
    p=Path('ref')/name
    if not p.exists():sp.run(['curl','--retry','2','--max-time','95','-fLsS',src,'-o',str(p)],check=True)
    if digest:assert hashlib.new('md5' if len(digest)==32 else 'sha256',p.read_bytes()).hexdigest()==digest,name
    return str(p)
def poly(spec):
    asset,key,alias,size=spec
    j=json.load(open(get('https://api.polyhaven.com/files/'+asset,asset+'.json')))
    a=j[key]['1k']['jpg'] if key!='tonemapped' else j[key]
    raw=get(a['url'],'photo' if key=='tonemapped' else alias+'.jpg',a['md5'])
    sp.run(['convert',raw,'-resize',size,'-strip','-quality','91','assets/'+alias+'.jpg'],check=True)
    print(asset,alias,flush=True)
if __name__=='__main__':
    get('https://threejs.org/examples/models/gltf/Soldier.glb','actor.glb','dfb230fc1f942f259dd00281a1186953ad602fc5d69067ce63e24b2aa439736b')
    if '--actor-only' in __import__('sys').argv:raise SystemExit(0)
    with cf.ThreadPoolExecutor(5) as t:
        list(t.map(poly,[
           ('asphalt_02','Diffuse','road','1024'),('concrete_pavement','Diffuse','paver','1024'),('grass_ground','Diffuse','grass','1024'),('red_brick_03','Diffuse','brick','768'),('concrete_wall_004','Diffuse','concrete','768'),('cobblestone_pavement','Diffuse','walk','768'),('kloofendal_38d_partly_cloudy_puresky','tonemapped','sky','3200x1600')]))

