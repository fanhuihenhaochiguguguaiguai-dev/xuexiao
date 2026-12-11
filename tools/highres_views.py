"""Fetch only visible tiles explicitly listed in the public krpano XML.

Native pixels, no super-resolution. Cached tiles are hash-checked; generated
views are private reference inputs. Cube faces from one station stay one pose.
"""
import argparse,concurrent.futures,hashlib,json,math,threading,urllib.request,urllib.error,xml.etree.ElementTree as E
from pathlib import Path
import cv2,numpy as np
ROOT=Path(__file__).resolve().parents[1];CACHE=ROOT/'.cache/highres';CACHE.mkdir(parents=True,exist_ok=True)
SPECS={
 'library-ground':{'scene':'scene_ef8a1b1d35eefd7f','yaw':-135,'pitch':10,'fov':90,'width':4000,'height':2400},
 'library-aerial':{'scene':'scene_c5fd9763ca141592','yaw':-45,'pitch':-40,'fov':100,'width':4000,'height':3000},
 'bridge-library':{'scene':'scene_9c55ae29d225b8b9','yaw':45,'pitch':5,'fov':90,'width':3200,'height':2000},
}
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def mapping(spec,y0,rows,size):
 w,h=spec['width'],spec['height'];f=w/(2*math.tan(math.radians(spec['fov'])/2));yy,xx=np.mgrid[y0:y0+rows,:w].astype('float32');a=(xx+.5-w/2)/f;b=-(yy+.5-h/2)/f
 yaw,pitch=np.deg2rad([spec['yaw'],-spec['pitch']]);cy,sy,cp,sp=np.cos(yaw),np.sin(yaw),np.cos(pitch),np.sin(pitch)
 x=cy*a+sy*sp*b+sy*cp;y=cp*b-sp;z=-sy*a+cy*sp*b+cy*cp
 ax,ay,az=abs(x),abs(y),abs(z);faces=np.empty(x.shape,np.uint8);u=np.empty_like(x);v=np.empty_like(x)
 for i,(mask,U,V) in enumerate([((az>=ax)&(az>=ay)&(z>0),x/az,-y/az),((az>=ax)&(az>=ay)&(z<=0),-x/az,-y/az),((ax>az)&(ax>=ay)&(x<0),z/ax,-y/ax),((ax>az)&(ax>=ay)&(x>=0),-z/ax,-y/ax),((ay>ax)&(ay>az)&(y>0),x/ay,z/ay),((ay>ax)&(ay>az)&(y<=0),x/ay,-z/ay)]):
  faces[mask]=i;u[mask]=U[mask];v[mask]=V[mask]
 return faces,np.clip((u+1)*size/2-.5,0,size-1).astype('float32'),np.clip((v+1)*size/2-.5,0,size-1).astype('float32')
def render(name):
 spec=SPECS[name];root=E.parse(ROOT/'.cache/public-tour.xml').getroot();scene=next(s for s in root.findall('scene') if s.get('name','').lower()==spec['scene']);image=next(i for i in scene.findall('image') if i.get('multires')=='true');level=max(image.findall('level'),key=lambda l:int(l.get('tiledimagewidth')));size=int(level.get('tiledimagewidth'));tile=int(image.get('tilesize'));template=level.find('cube').get('url');needed=set()
 for y0 in range(0,spec['height'],128):
  faces,u,v=mapping(spec,y0,min(128,spec['height']-y0),size)
  for U in [np.floor(u),np.ceil(u)]:
   for V in [np.floor(v),np.ceil(v)]:
    codes=faces.astype('int32')*10000+(V.astype('int32')//tile)*100+U.astype('int32')//tile;needed.update(map(int,np.unique(codes)))
 receipts_path=CACHE/'tiles.json';receipts=json.loads(receipts_path.read_text()) if receipts_path.exists() else {};stop=threading.Event()
 def get(code):
  if stop.is_set():raise RuntimeError('Stopped after source access failure')
  face='fblrud'[code//10000];row=(code%10000)//100;col=code%100;url=template.replace('%s',face).replace('%v',str(row+1)).replace('%h',str(col+1));path=CACHE/spec['scene']/f'{face}-{size}-{row+1}-{col+1}.jpg';path.parent.mkdir(parents=True,exist_ok=True);key=hashlib.sha256(url.encode()).hexdigest();prior=receipts.get(key);cached=bool(path.exists() and prior and digest(path)==prior['sha256'])
  if not cached:
   try:
    with urllib.request.urlopen(url,timeout=35) as response:data=response.read()
   except urllib.error.HTTPError as error:
    if error.code in [401,403]:stop.set()
    raise
   path.write_bytes(data)
  pixels=cv2.imread(str(path));expected=(min(tile,size-row*tile),min(tile,size-col*tile));assert pixels is not None and pixels.shape[0]>=expected[0] and pixels.shape[1]>=expected[1],(url,expected)
  return code,path,{'url':url,'sha256':digest(path),'bytes':path.stat().st_size,'dimensions':list(pixels.shape[1::-1]),'expected_used_dimensions':list(expected[::-1]),'cache_hit':cached,'scene':spec['scene']}
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as executor:files=list(executor.map(get,sorted(needed)))
 for code,path,receipt in files:receipts[hashlib.sha256(receipt['url'].encode()).hexdigest()]=receipt
 receipts_path.write_text(json.dumps(receipts,indent=2)+'\n');faces_data={}
 for code,path,receipt in files:
  face=code//10000;row=(code%10000)//100;col=code%100
  if face not in faces_data:faces_data[face]=np.zeros((size,size,3),np.uint8)
  data=cv2.imread(str(path));h,w=min(tile,size-row*tile),min(tile,size-col*tile);faces_data[face][row*tile:row*tile+h,col*tile:col*tile+w]=data[:h,:w]
 result=np.zeros((spec['height'],spec['width'],3),np.uint8)
 for y0 in range(0,spec['height'],128):
  faces,u,v=mapping(spec,y0,min(128,spec['height']-y0),size);part=result[y0:y0+faces.shape[0]]
  for face,data in faces_data.items():
   mask=faces==face
   if not mask.any():continue
   mapped=cv2.remap(data,u,v,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);part[mask]=mapped[mask]
 output=CACHE/(name+'.jpg');cv2.imwrite(str(output),result,[cv2.IMWRITE_JPEG_QUALITY,97]);report_path=ROOT/'reports/highres-inputs.json';report=json.loads(report_path.read_text()) if report_path.exists() else {'source_config_url':json.loads((ROOT/'.cache/public-tour-config.json').read_text())['krp_xml'],'source_config_sha256':digest(ROOT/'.cache/public-tour.xml'),'originals_redistributed':False,'views':{}}
 report['views'][name]={'spec':spec,'native_cube_edge':size,'projection_focal_px':spec['width']/(2*math.tan(math.radians(spec['fov'])/2)),'requested_tiles':len(files),'new_downloads':sum(not r['cache_hit'] for c,p,r in files),'all_required_tiles_decoded_and_covered':True,'output_sha256':digest(output),'tiles':[r for c,p,r in files]};report_path.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'view':name,'tiles':len(files),'native_cube_edge':size,'new_downloads':report['views'][name]['new_downloads']}),flush=True)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('views',nargs='+',choices=list(SPECS));args=p.parse_args()
 for name in args.views:render(name)
