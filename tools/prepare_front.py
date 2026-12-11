"""New photo-constrained facade mesh input; no previous scene/model is read."""
from pathlib import Path
import hashlib,json,math
import cv2,numpy as np
from shapely.geometry import Polygon,MultiPoint,GeometryCollection,Point,box
from shapely.ops import triangulate,unary_union
from shapely import constrained_delaunay_triangles
ROOT=Path(__file__).resolve().parents[1];C=json.loads((ROOT/'configs/library-front.json').read_text())
im=cv2.imread(str(ROOT/'.cache/library-reference.jpg'));assert im.shape[:2]==(1200,2000)
native_path=ROOT/'.cache/highres/library-ground.jpg';native=cv2.imread(str(native_path)) if native_path.exists() else None
if native is not None:
    input_report=json.loads((ROOT/'reports/highres-inputs.json').read_text())['views']['library-ground'];assert hashlib.sha256(native_path.read_bytes()).hexdigest()==input_report['output_sha256'];assert native.shape[:2]==(2400,4000)
f=C['image']['focal_px'];pitch=math.radians(C['image']['pitch_degrees']);cp,sp=math.cos(pitch),math.sin(pitch)
def ray(x,y):
    v=(600-y)/f;return np.array([(x-1000)/f,cp-v*sp,sp+v*cp])
profile=[];vertical=[]
for xb,yb,xt,yt in C['vertical_pairs_xy']:
    b,t=ray(xb,yb),ray(xt,yt);height=C['scale']['rule_storey_m']*C['scale']['visible_window_center_intervals']
    depth=height/(t[2]/t[1]-b[2]/b[1]);heading=(b[0]/b[1]+t[0]/t[1])/2
    profile.append([heading,depth]);vertical.append({'bottom':[xb,yb],'top':[xt,yt],'inferred_depth_m':depth,'horizontal_ray_disagreement_m':float(abs(depth*b[0]/b[1]-depth*t[0]/t[1]))})
profile.sort();headings,depths=np.array(profile).T
curve=np.polyfit(headings,depths,3)
def distance(heading):return float(np.polyval(curve,heading))
g=ray(*C['ground_pixel']);camera_height=-distance(g[0]/g[1])*g[2]/g[1]
def position(pixel,offset=0):
    r=ray(*pixel);heading=r[0]/r[1];y=distance(heading)+offset
    return [float(heading*y),float(y),float(camera_height+y*r[2]/r[1])]
facade=Polygon(C['facade_outline']);clerestory=Polygon(C['clerestory_outline'])
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);blue=cv2.inRange(hsv,np.array([85,45,25]),np.array([130,255,230]));blue[:385]=0;blue[680:]=0;blue[:,:795]=0;blue[:,1510:]=0
_,labels,stats,centers=cv2.connectedComponentsWithStats(blue);windows=[]
for x,y,w,h,area in stats[1:]:
    if area<75 or w<8 or h<8:continue
    p=box(int(x)-2,int(y)-3,int(x+w)+2,int(y+h)+3)
    if facade.contains(p):windows.append(p)
holes=unary_union(windows);stone=facade.difference(holes)
vertices=[];uv=[];faces=[];groups=[]
def add_face(points,group,offset=0):
    start=len(vertices)
    for p in points:vertices.append(position(p,offset));uv.append([(p[0]-540)/1380,1-(p[1]-140)/690])
    faces.append(list(range(start,len(vertices))));groups.append(group)
def add_polygon(poly,group,offset=0):
    def subdivide(points):
        lengths=[np.linalg.norm(np.array(points[i])-points[(i+1)%3]) for i in range(3)];i=int(np.argmax(lengths))
        if lengths[i]<=32:add_face(points,group,offset);return
        a,b,c=points[i],points[(i+1)%3],points[(i+2)%3];m=((a[0]+b[0])/2,(a[1]+b[1])/2)
        subdivide([a,m,c]);subdivide([m,b,c])
    for t in constrained_delaunay_triangles(poly).geoms:subdivide(list(t.exterior.coords)[:-1])
add_polygon(stone,'photo_stone')
add_polygon(clerestory.difference(facade),'photo_clerestory')
for window in windows:
    points=list(window.exterior.coords)[:-1];add_polygon(window,'photo_glass',C['window_recess_m'])
    for a,b in zip(points,points[1:]+points[:1]):
        start=len(vertices);vertices.extend([position(a),position(b),position(b,C['window_recess_m']),position(a,C['window_recess_m'])]);uv.extend([[(p[0]-540)/1380,1-(p[1]-140)/690] for p in [a,b,b,a]]);faces.append(list(range(start,start+4)));groups.append('photo_reveal')
# The captured roof fascia is clipped from the source; rear extent is an
# explicitly estimated test section, not the aerial silhouette reconstructed.
edge=C['canopy_front_edge'];band=Polygon(edge+[[1750,240],[1635,247],[1514,284],[1450,326],[1330,344],[1095,365],[862,374],[802,356],[661,334],[639,320]])
shell=band.difference(unary_union([facade,clerestory]))
# Open sky between the roof tip and its supports is not building geometry.
# Restrict this rejection to the roof shell so blue glazing remains intact.
sky=cv2.inRange(hsv,np.array([90,70,150]),np.array([125,255,255]));roofmask=np.zeros(im.shape[:2],np.uint8);cv2.fillPoly(roofmask,[np.array(band.exterior.coords,np.int32)],255);sky=cv2.bitwise_and(sky,roofmask)
contours,_=cv2.findContours(sky,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
for contour in contours:
    if cv2.contourArea(contour)>20:
        cut=Polygon(contour[:,0,:]).buffer(0).simplify(.7)
        shell=shell.difference(cut)
add_polygon(shell,'photo_canopy')
canopy_faces=[]
for a,b in zip(edge,edge[1:]):
    va=np.array(position(a));vb=np.array(position(b));back=np.array([0,C['canopy_depth_m'],0]);thick=np.array([0,0,-C['canopy_thickness_m']])
    canopy_faces.extend([[va.tolist(),vb.tolist(),(vb+back).tolist(),(va+back).tolist()],[(va+thick).tolist(),(va+back+thick).tolist(),(vb+back+thick).tolist(),(vb+thick).tolist()]])
mask=np.zeros(im.shape[:2],np.uint8)
parts=[facade,clerestory]+(list(shell.geoms) if hasattr(shell,'geoms') else [shell])
for poly in parts:
    cv2.fillPoly(mask,[np.array(poly.exterior.coords,np.int32)],255)
    for ring in poly.interiors:cv2.fillPoly(mask,[np.array(ring.coords,np.int32)],0)
if native is not None:
    atlas=native[280:1660,1080:3840].copy();native_mask=cv2.resize(mask[140:830,540:1920],(2760,1380),interpolation=cv2.INTER_NEAREST);atlas[native_mask==0]=[173,170,166]
else:
    atlas=im[140:830,540:1920].copy();atlas[mask[140:830,540:1920]==0]=[173,170,166]
textures=ROOT/'models/textures';textures.mkdir(parents=True,exist_ok=True);cv2.imwrite(str(textures/'library-front-derived.jpg'),atlas,[cv2.IMWRITE_JPEG_QUALITY,94])
spec={'vertices':vertices,'faces':faces,'uv':uv,'groups':groups,'canopy_faces':canopy_faces,'camera_height_m':camera_height,'camera_pitch_degrees':C['image']['pitch_degrees'],'profile':profile,'texture':'textures/library-front-derived.jpg','source_geometry':'NEW_EMPTY_SCENE_NO_PREVIOUS_MODEL_IMPORTED','scale':'USER_3.9M_RULE_NOT_MEASURED_1_TO_1','window_recesses':len(windows),'unknown_back':'NO_BACKSIDE_CREATED'}
(ROOT/'.cache/front-mesh.json').write_text(json.dumps(spec))
report={'status':'PHOTO_CONSTRAINED_GEOMETRY_PILOT','old_model_imported':False,'window_openings':len(windows),'canopy_segments':len(edge)-1,'user_scale_rule_m':3.9,'measured_scale_passed':False,'camera_height_inferred_m':camera_height,'calibration':vertical,'profile_fit_rms_m':float(np.sqrt(np.mean((np.polyval(curve,headings)-depths)**2))),'source_photo_sha256':hashlib.sha256((ROOT/'.cache/library-reference.jpg').read_bytes()).hexdigest(),'model_input_sha256':hashlib.sha256((ROOT/'.cache/front-mesh.json').read_bytes()).hexdigest(),'limitations':C['unknowns'],'independent_multiview_validation':'NOT_PASSED','pilot_failure_fixed':'Unconstrained triangulation left gaps next to openings; replaced by constrained triangles and bounded subdivision'}
(ROOT/'reports/front-calibration.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({'window_openings':len(windows),'faces':len(faces),'camera_height_m':camera_height}))
if native is not None:
    report['native_photo']={'source_sha256':input_report['output_sha256'],'native_cube_edge':input_report['native_cube_edge'],'atlas_dimensions':list(atlas.shape[1::-1]),'upscaled':False,'geometry_changed_by_resolution_upgrade':False};(ROOT/'reports/front-calibration.json').write_text(json.dumps(report,indent=2)+'\n')
