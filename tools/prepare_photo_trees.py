"""Campus-photo cutout trees; estimated placement filtered off water and plaza."""
import json,hashlib,random,math
from pathlib import Path
import cv2,numpy as np
from shapely.geometry import Polygon,Point
ROOT=Path(__file__).resolve().parents[1];source=ROOT/'.cache/highres/library-ground.jpg';im=cv2.imread(str(source))[1260:1620,3620:3870];hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);height,width=im.shape[:2];yy,xx=np.mgrid[:height,:width];envelope=abs(xx-(82+.11*yy))<np.minimum(155,12+.65*yy)
mask=((hsv[:,:,2]<132)|((hsv[:,:,0]>27)&(hsv[:,:,0]<100)&(hsv[:,:,1]>24)&(hsv[:,:,2]<190)))&envelope;mask[(yy>300)&((xx<47)|(xx>181))]=False;alpha=cv2.GaussianBlur(mask.astype('uint8')*255,(3,3),.5);rgba=cv2.cvtColor(im,cv2.COLOR_BGR2BGRA);rgba[:,:,3]=alpha;out=ROOT/'web/dist/assets/campus-tree.png';cv2.imwrite(str(out),rgba)
data=json.loads((ROOT/'web/dist/assets/campus.json').read_text());parcel=Polygon(data['boundary']);buildings=[Polygon(b['footprint']) for b in data['buildings']];waters=[Polygon(w['points']) for w in data['waters']];lib=next(b for b in data['buildings'] if b['kind']=='library');admin=next(b for b in data['buildings'] if b['kind']=='admin');axis=np.array(admin['center'])-lib['center'];axis/=np.linalg.norm(axis);across=np.array([-axis[1],axis[0]]);start=np.array(lib['center'])+axis*35;end=np.array(admin['center'])-axis*32;plaza=Polygon([start-across*60,start+across*60,end+across*60,end-across*60]);rng=random.Random(1421);trees=[];removed=0;original=0
for road in data['roads']:
 for a,b in zip(road['points'],road['points'][1:]):
  dx,dy=b[0]-a[0],b[1]-a[1];length=math.hypot(dx,dy)
  if length<10:continue
  for i in range(int(length/12)):
   for side in [-1,1]:
    t=(i+.5)/max(1,int(length/12));x=a[0]+t*dx-side*dy/length*(road['width']/2+2.5);y=a[1]+t*dy+side*dx/length*(road['width']/2+2.5);p=Point(x,y)
    if not parcel.contains(p) or any(g.contains(p) for g in buildings):continue
    h=rng.uniform(5.5,8);original+=1
    if plaza.buffer(1).covers(p) or any(w.buffer(1).covers(p) for w in waters):removed+=1;continue
    trees.append([round(x,4),round(y,4),round(h,3)])
assert original==data['trees'];(ROOT/'web/dist/assets/trees.json').write_text(json.dumps({'trees':trees,'positionAccuracy':'ESTIMATED_NOT_SURVEYED','source':'Derived cutout of a tree in user-provided library panorama','removedFromWaterOrPlaza':removed},separators=(',',':')))
report={'photo_source_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'original_procedural_trees':original,'photo_tree_instances':len(trees),'removed_from_plaza_or_water':removed,'cutout_dimensions':[width,height],'foreground_is_game_geometry':False,'method':'Two crossed alpha-tested photo planes, hardware instanced; no claim of scanned trees'};(ROOT/'reports/photo-trees.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
