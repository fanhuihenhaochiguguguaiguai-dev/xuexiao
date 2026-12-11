"""Direct whole-campus assembly from original OSM and new photographic assets.

All coordinates are metres. Heights and unmatched facade types are estimates,
explicitly exported as metadata; this is not a surveyed reconstruction.
"""
import bpy,json,math,random,hashlib,xml.etree.ElementTree as E
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'models';WEB=ROOT/'web/dist/assets';WEB.mkdir(parents=True,exist_ok=True)
random.seed(1421);bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene;scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
raw=E.parse(ROOT/'sources/osm-campus.osm').getroot();geo={n.get('id'):(float(n.get('lon')),float(n.get('lat'))) for n in raw.findall('node')};ways={w.get('id'):w for w in raw.findall('way')};tags=lambda w:{t.get('k'):t.get('v') for t in w.findall('tag')}
boundary=ways['182722924'];coords=[geo[n.get('ref')] for n in boundary.findall('nd')];lon=sum(x for x,y in coords[:-1])/len(coords[:-1]);lat=sum(y for x,y in coords[:-1])/len(coords[:-1]);kx=111319.490793*math.cos(math.radians(lat));ky=111319.490793
def points(w):return [((geo[n.get('ref')][0]-lon)*kx,(geo[n.get('ref')][1]-lat)*ky) for n in w.findall('nd')]
def mat(name,color,rough=.7,metal=0):
 m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;return m
stone=mat('Campus_Pale_Stone',(.69,.66,.61));orange=mat('Campus_Terracotta',(.57,.22,.075));frame=mat('Window_Stone_Frame',(.77,.76,.70));glass=mat('Blue_Glass',(.045,.13,.19),.22,.38);roofmat=mat('Roof_Concrete',(.36,.38,.37));grass=mat('Grass',(.16,.25,.095),.98);pave=mat('Rose_Stone_Paving',(.53,.46,.40),.9);roadmat=mat('Campus_Asphalt',(.19,.205,.20),.96);white=mat('Sports_White',(.87,.88,.83));trackmat=mat('Track_Terracotta',(.42,.15,.095));turf1=mat('Field_Grass_Light',(.18,.36,.11));turf2=mat('Field_Grass_Dark',(.12,.27,.08));water=mat('Water_Lakes',(.12,.23,.19),.15,.35);bank=mat('Lake_Stone_Bank',(.59,.57,.49));bark=mat('Tree_Bark',(.22,.15,.09));leaf=mat('Tree_Leaves',(.12,.24,.075),.94);metal=mat('Railing_Metal',(.41,.45,.46),.32,.65)
# Real source paving crop; no full panorama is exported.
from PIL import Image
tile=OUT/'textures/campus-paving-derived.jpg';Image.open(ROOT/'.cache/photos/scene_ef8a1b1d35eefd7f/d.jpg').crop((500,500,1000,1000)).resize((512,512)).save(tile,quality=90)
im=bpy.data.images.load(str(tile));im.pack();tex=pave.node_tree.nodes.new('ShaderNodeTexImage');tex.image=im;pave.node_tree.links.new(tex.outputs['Color'],pave.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
M=[stone,orange,frame,glass,roofmat,grass,pave,roadmat,white,trackmat,turf1,turf2,water,bank,bark,leaf,metal]
class Builder:
 def __init__(self):self.v=[];self.f=[];self.mi=[];self.uv=[]
 def face(self,vertices,material,uv=None):
  n=len(self.v);self.v.extend([tuple(p) for p in vertices]);self.f.append(list(range(n,len(self.v))));self.mi.append(M.index(material));self.uv.extend(uv or [(p[0]/3,p[1]/3) for p in vertices])
 def box(self,c,dim,material,angle=0):
  x,y,z=c;dx,dy,dz=[v/2 for v in dim];co,si=math.cos(angle),math.sin(angle);verts=[]
  for a,b,h in [(-dx,-dy,-dz),(dx,-dy,-dz),(dx,dy,-dz),(-dx,dy,-dz),(-dx,-dy,dz),(dx,-dy,dz),(dx,dy,dz),(-dx,dy,dz)]:verts.append((x+co*a-si*b,y+si*a+co*b,z+h))
  for f in [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:self.face([verts[i] for i in f],material)
 def finish(self,name):
  mesh=bpy.data.meshes.new(name);mesh.from_pydata(self.v,[],self.f);mesh.update();o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o)
  for m in M:mesh.materials.append(m)
  layer=mesh.uv_layers.new(name='MetricUV')
  for p,i in zip(mesh.polygons,self.mi):
   p.material_index=i
   for li in p.loop_indices:layer.data[li].uv=self.uv[mesh.loops[li].vertex_index]
  return o
def inside(p,poly):
 x,y=p;c=False
 for a,b in zip(poly,poly[1:]+poly[:1]):
  if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]:c=not c
 return c
parcel=points(boundary)[:-1];ground=Builder();ground.face([(x,y,-.06) for x,y in parcel],grass);ground.finish('Campus_Ground')
def polygon_floor(poly,z,material,name):
 b=Builder();b.face([(x,y,z) for x,y in poly],material);return b.finish(name)
roads=[];pitches=[];waters=[]
for id,w in ways.items():
 t=tags(w);p=points(w)
 if not p or not inside((sum(v[0] for v in p)/len(p),sum(v[1] for v in p)/len(p)),parcel):continue
 if t.get('highway') in ['service','living_street','footway']:
  width=3.2 if t.get('highway')=='footway' else 8;roads.append({'id':id,'points':p,'width':width});b=Builder()
  for a,c in zip(p,p[1:]):
   dx,dy=c[0]-a[0],c[1]-a[1];L=math.hypot(dx,dy)
   if L<.05:continue
   nx,ny=-dy/L*width/2,dx/L*width/2;b.face([(a[0]+nx,a[1]+ny,.035),(a[0]-nx,a[1]-ny,.035),(c[0]-nx,c[1]-ny,.035),(c[0]+nx,c[1]+ny,.035)],pave if width<4 else roadmat)
  b.finish('Road_'+id)
 if t.get('natural')=='water':waters.append({'id':id,'points':p});polygon_floor(p[:-1],.075,water,'Water_'+id)
 if t.get('leisure')=='pitch':pitches.append({'id':id,'points':p,'sport':t.get('sport','unknown')})
data=[];trees=Builder();paths=Builder();decor=Builder();building_polys=[]
def nearest_road(p):
 best=None
 for road in roads:
  for a,b in zip(road['points'],road['points'][1:]):
   v=Vector((b[0]-a[0],b[1]-a[1]));u=Vector((p[0]-a[0],p[1]-a[1]));t=max(0,min(1,u.dot(v)/max(v.dot(v),1e-6)));q=(a[0]+t*v.x,a[1]+t*v.y);d=math.dist(p,q)
   if best is None or d<best[0]:best=(d,q)
 return best[1] if best else p
for w in ways.values():
 t=tags(w)
 if 'building' not in t:continue
 poly=points(w)[:-1];cx=sum(x for x,y in poly)/len(poly);cy=sum(y for x,y in poly)/len(poly)
 if not inside((cx,cy),parcel):continue
 id=int(w.get('id'));index=(id-574483812) if 574483813<=id<=574483831 else 20
 if index<=4:name=f'北区楼群 {index}';levels=16;kind='north';wall=stone
 elif index<=11:name=f'生活楼群 {index-4}';levels=7;kind='dorm';wall=stone
 elif index==12:name='生活服务楼';levels=2;kind='service';wall=orange
 elif index==13:name='图书馆';levels=9;kind='library';wall=stone
 elif index==14:name='办公楼 A / B';levels=5;kind='admin';wall=stone
 elif index<=19:name=['砺志楼5','砺志楼4','砺志楼3','致能楼2','致能楼1'][index-15];levels=6;kind='teaching';wall=stone
 else:name='体育场看台';levels=2;kind='stadium';wall=stone
 height=levels*3.9;b=Builder();area=sum(a[0]*c[1]-c[0]*a[1] for a,c in zip(poly,poly[1:]+poly[:1]));sign=1 if area>0 else -1
 if kind=='stadium':
  a,c=max(zip(poly,poly[1:]+poly[:1]),key=lambda ab:math.dist(*ab));angle=math.atan2(c[1]-a[1],c[0]-a[0]);length=math.dist(a,c);ux,uy=math.cos(angle),math.sin(angle);nx,ny=-uy,ux
  for step in range(10):b.box((cx+nx*(step-4.5)*.8,cy+ny*(step-4.5)*.8,.3+step*.36/2),(length,.8,.6+step*.36),stone,angle)
  for k in range(9):b.box((cx+ux*(k/8-.5)*length-nx*4,cy+uy*(k/8-.5)*length-ny*4,3.5),(.38,.38,7),frame)
  b.box((cx,cy,7.65),(length+3,13,.3),roofmat,angle)
 for edge,(a,c) in enumerate(zip(poly,poly[1:]+poly[:1])):
  if kind=='stadium':break
  dx,dy=c[0]-a[0],c[1]-a[1];L=math.hypot(dx,dy)
  if L<.05:continue
  nx,ny=sign*dy/L,-sign*dx/L
  if kind=='library' and edge in [4,5,6]:continue
  material=orange if kind in ['dorm','teaching'] and L<24 else wall
  cuts=[0.,1.]
  if kind=='admin':
   uaxis=Vector((.827,.562));ua=(Vector(a)-Vector((cx,cy))).dot(uaxis);uc=(Vector(c)-Vector((cx,cy))).dot(uaxis)
   if abs(uc-ua)>1e-6:
    cuts+= [(v-ua)/(uc-ua) for v in [-12,12] if 0<(v-ua)/(uc-ua)<1]
  cuts.sort()
  for ta,tb in zip(cuts,cuts[1:]):
   aa=(a[0]+dx*ta,a[1]+dy*ta);cc=(a[0]+dx*tb,a[1]+dy*tb);bottom=7.8 if kind=='admin' and abs((Vector(((aa[0]+cc[0])/2,(aa[1]+cc[1])/2))-Vector((cx,cy))).dot(uaxis))<12 else 0
   b.face([(*aa,bottom),(*cc,bottom),(*cc,height),(*aa,height)],material,[(ta*L/3,bottom/3),(tb*L/3,bottom/3),(tb*L/3,height/3),(ta*L/3,height/3)])
  # Physical frame strips and recessed-colour glass; exact bay count unmeasured.
  bays=max(1,int(L/3.2));spacing=L/bays
  for level in range(levels):
   z=level*3.9+2.05
   for bay in range(bays):
    q=(bay+.5)/bays;x=a[0]+dx*q;y=a[1]+dy*q;wid=min(1.72,spacing*.66);h=1.95;ux,uy=dx/L,dy/L
    if kind=='admin' and z<7.8 and abs((Vector((x,y))-Vector((cx,cy))).dot(uaxis))<13:continue
    for W,H,depth,m in [(wid+.22,h+.22,.055,frame),(wid,h,.075,glass)]:
     b.face([(x-ux*W/2+nx*depth,y-uy*W/2+ny*depth,z-H/2),(x+ux*W/2+nx*depth,y+uy*W/2+ny*depth,z-H/2),(x+ux*W/2+nx*depth,y+uy*W/2+ny*depth,z+H/2),(x-ux*W/2+nx*depth,y-uy*W/2+ny*depth,z+H/2)],m)
  for level in range(1,levels):
   if kind=='admin' and level<2:continue
   z=level*3.9;b.face([(a[0]+nx*.09,a[1]+ny*.09,z-.10),(c[0]+nx*.09,c[1]+ny*.09,z-.10),(c[0]+nx*.09,c[1]+ny*.09,z+.10),(a[0]+nx*.09,a[1]+ny*.09,z+.10)],frame)
 # Roof is an estimated envelope; library central opening remains visible.
 if kind not in ['library','stadium']:b.face([(x,y,height) for x,y in poly],roofmat)
 obj=b.finish('Building_'+str(id));obj['building_id']=id;obj['name_reference']=name;obj['height_estimated']=True;obj['floor_height_m']=3.9;obj['source']='Original OSM outline + referenced reusable facade; not surveyed';building_polys.append(poly)
 bounds=[min(x for x,y in poly),min(y for x,y in poly),max(x for x,y in poly),max(y for x,y in poly)]
 data.append({'id':id,'name':name,'kind':kind,'levels':levels,'height':height,'center':[cx,cy],'footprint':poly,'bounds':bounds,'heightEstimated':True,'facade':'PHOTO_FRONT_AND_ESTIMATED_SIDES' if kind=='library' else 'REFERENCE_INSPIRED_REUSED_TEMPLATE','nameCorrespondence':'REFERENCE_TITLE_NOT_SURVEYED'})
 # Continuous paths to the road network are deliberately marked estimated.
 anchor=min(poly,key=lambda p:math.dist(p,nearest_road(p)));end=nearest_road(anchor);dx,dy=end[0]-anchor[0],end[1]-anchor[1];L=math.hypot(dx,dy)
 if L>.5:
  nx,ny=-dy/L*1.6,dx/L*1.6;paths.face([(anchor[0]+nx,anchor[1]+ny,.05),(anchor[0]-nx,anchor[1]-ny,.05),(end[0]-nx,end[1]-ny,.05),(end[0]+nx,end[1]+ny,.05)],pave)
 # A small metre-based entrance terrace, without inventing an interior.
paths.finish('Estimated_Connecting_Footpaths')
# The two campus ponds and narrow teaching-area channel are visible in the
# provided panoramic photographs and source plan but absent from OSM. Their
# present contours are approximate, explicitly separate from map observations.
libdata=next(d for d in data if d['kind']=='library');admindata=next(d for d in data if d['kind']=='admin');axis=Vector((admindata['center'][0]-libdata['center'][0],admindata['center'][1]-libdata['center'][1])).normalized();across=Vector((-axis.y,axis.x));origin=Vector(libdata['center'])+axis*115
plaza=Builder();start=Vector(libdata['center'])+axis*35;end=Vector(admindata['center'])-axis*32;corners=[start-across*60,start+across*60,end+across*60,end-across*60];plaza.face([(p.x,p.y,.06) for p in corners],pave);plaza.finish('Estimated_Library_South_Plaza')
stair=Builder();frontcenter=(Vector(libdata['footprint'][5])+Vector(libdata['footprint'][6]))/2;angle=math.atan2(across.y,across.x)
stair.box((frontcenter.x,frontcenter.y,1.95),(48,7,3.9),pave,angle)
for step in range(24):
 p=frontcenter+axis*(3.5+(23-step)*.42);h=(step+1)*3.9/24;stair.box((p.x,p.y,h/2),(44,.44,h),pave,angle)
stair.finish('Estimated_Library_Entrance_Stairs')
for side,label in [(-1,'Estimated_Pond_West'),(1,'Estimated_Pond_East')]:
 center=origin+across*(side*77);poly=[]
 for i in range(80):
  a=i*math.tau/80;v=center+axis*(math.cos(a)*51)+across*(math.sin(a)*22);poly.append((v.x,v.y))
 waters.append({'id':label,'points':poly+[poly[0]],'estimated':True,'source':'User panoramic lake views and campus source plan; contour not surveyed'});polygon_floor(poly,.12,water,label)
 shore=Builder()
 for a,b in zip(poly,poly[1:]+poly[:1]):shore.box(((a[0]+b[0])/2,(a[1]+b[1])/2,.12),(math.dist(a,b),.55,.18),bank,math.atan2(b[1]-a[1],b[0]-a[0]))
 shore.finish(label+'_Bank')
channel=Builder();centers=[]
for d in data:
 if d['kind']=='teaching':
  p=max(d['footprint'],key=lambda p:p[0]);centers.append((p[0]+6,p[1]))
for a,b in zip(centers,centers[1:]):
 dx,dy=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dy);nx,ny=-dy/L*2.5,dx/L*2.5;poly=[(a[0]+nx,a[1]+ny),(a[0]-nx,a[1]-ny),(b[0]-nx,b[1]-ny),(b[0]+nx,b[1]+ny)];channel.face([(x,y,.13) for x,y in poly],water);waters.append({'id':'Estimated_Teaching_Channel','points':poly+[poly[0]],'estimated':True})
channel.finish('Estimated_Teaching_Water_Channel')
if len(centers)>=3:
 a,c=Vector(centers[1]),Vector(centers[2]);mid=(a+c)/2;along=(c-a).normalized();cross=Vector((-along.y,along.x));bridge=Builder();angle=math.atan2(cross.y,cross.x)
 for i in range(12):
  d=(i-5.5)*1.0;p=mid+cross*d;h=.28+.45*(1-(d/6)**2);bridge.box((p.x,p.y,h),(1.08,5.6,.35),bank,angle)
  for side in [-1,1]:
   q=p+along*(side*2.7);bridge.box((q.x,q.y,h+.7),(.22,.22,1.4),frame)
 for side in [-1,1]:
  p=mid+along*(side*2.7);bridge.box((p.x,p.y,1.65),(12,.22,.22),frame,angle)
 bridge.finish('Estimated_Stone_Footbridge')
# Import only this new project's photographic library asset, then place it
# against the original OSM front outline. No former campus mesh is accessed.
bpy.ops.import_scene.gltf(filepath=str(OUT/'LibraryExterior.glb'));photo_objects=list(bpy.context.selected_objects);lib=next(d for d in data if d['kind']=='library');P=lib['footprint'];front=[Vector(P[i]) for i in [7,6,5,4]];lengths=[(b-a).length for a,b in zip(front,front[1:])];total=sum(lengths);allx=[(o.matrix_world@v.co).x for o in photo_objects for v in o.data.vertices];xmin,xmax=min(allx),max(allx)
def frontpoint(t):
 distance=max(0,min(1,t))*total
 for a,b,L in zip(front,front[1:],lengths):
  if distance<=L:return a+(b-a)*(distance/L),(b-a).normalized()
  distance-=L
 return front[-1],(front[-1]-front[-2]).normalized()
for o in photo_objects:
 o.data.transform(o.matrix_world);o.matrix_world.identity();o.name='Library_Photo_'+o.name
 for v in o.data.vertices:
  p,tangent=frontpoint((v.co.x-xmin)/(xmax-xmin));v.co=(p.x,p.y,max(0,v.co.z))
 o['estimated_placement']=True;o['source']='New native photo facade; OSM arc placement and vertical envelope estimated'
# Campus trees: shade, trunks and dense layered canopies, all placement estimated.
def tree(x,y,h=7):
 trees.box((x,y,h*.33),(.28,.28,h*.66),bark)
 for z,r in [(h*.55,h*.26),(h*.72,h*.23),(h*.86,h*.17)]:
  verts=[(x+math.cos(a*math.tau/8)*r,y+math.sin(a*math.tau/8)*r,z) for a in range(8)];top=(x,y,z+r*.9)
  for a,b in zip(verts,verts[1:]+verts[:1]):trees.face([a,b,top],leaf)
tree_count=0
for road in roads:
 for a,b in zip(road['points'],road['points'][1:]):
  dx,dy=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dy)
  if L<10:continue
  for i in range(int(L/12)):
   for side in [-1,1]:
    t=(i+.5)/max(1,int(L/12));x=a[0]+t*dx-side*dy/L*(road['width']/2+2.5);y=a[1]+t*dy+side*dx/L*(road['width']/2+2.5)
    if inside((x,y),parcel) and not any(inside((x,y),p) for p in building_polys):tree(x,y,random.uniform(5.5,8));tree_count+=1
trees.finish('Estimated_Roadside_Trees')
# Every mapped court is included, using conventional markings where unmeasured.
for court in pitches:
 poly=court['points'][:-1];polygon_floor(poly,.10,trackmat if court['sport']!='soccer' else turf1,'Court_'+court['id'])
 for a,b in zip(poly,poly[1:]+poly[:1]):
  dx,dy=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dy)
  if L>0:decor.box(((a[0]+b[0])/2,(a[1]+b[1])/2,.13),(L,.12,.025),white,math.atan2(dy,dx))
 if court['sport']=='soccer':
  cx=sum(x for x,y in poly)/len(poly);cy=sum(y for x,y in poly)/len(poly);longest=max(zip(poly,poly[1:]+poly[:1]),key=lambda ab:math.dist(*ab));angle=math.atan2(longest[1][1]-longest[0][1],longest[1][0]-longest[0][0]);L=math.dist(*longest)
  # Standard track dimensions are a reference, not a claim of measured lanes.
  ring=Builder();co,si=math.cos(angle),math.sin(angle)
  def xy(u,v):return (cx+co*u-si*v,cy+si*u+co*v)
  def oval(radius):
   result=[]
   for center,start in [(42.2,-math.pi/2),(-42.2,math.pi/2)]:
    for j in range(49):
     a=start+j*math.pi/48;result.append(xy(center+math.cos(a)*radius,math.sin(a)*radius))
   return result
  for lane in range(8):
   inner,outer=oval(36.5+lane*1.22),oval(36.5+(lane+1)*1.22)
   for j in range(len(inner)):
    k=(j+1)%len(inner);ring.face([(*inner[j],.09),(*inner[k],.09),(*outer[k],.09),(*outer[j],.09)],trackmat)
  for r in [36.5+j*1.22 for j in range(9)]:
   line=oval(r)
   for a,b in zip(line,line[1:]+line[:1]):ring.box(((a[0]+b[0])/2,(a[1]+b[1])/2,.105),(math.dist(a,b),.08,.015),white,math.atan2(b[1]-a[1],b[0]-a[0]))
  ring.finish('Estimated_400m_Track')
  decor.box((cx,cy,.14),(.12,68,.025),white,angle)
  for i in range(80):
   a=i*math.tau/80;b=(i+1)*math.tau/80;r=9.15;va=(cx+math.cos(a)*r,cy+math.sin(a)*r);vb=(cx+math.cos(b)*r,cy+math.sin(b)*r);decor.box(((va[0]+vb[0])/2,(va[1]+vb[1])/2,.14),(math.dist(va,vb),.1,.02),white,math.atan2(vb[1]-va[1],vb[0]-va[0]))
decor.finish('Court_Markings')
scene.world.use_nodes=True;bg=scene.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.55,.69,.85,1);bg.inputs[1].default_value=.55
bpy.ops.object.light_add(type='SUN',location=(0,0,100));sun=bpy.context.object;sun.data.energy=2.8;sun.data.angle=.08;sun.rotation_euler=(math.radians(28),math.radians(-32),math.radians(-20))
bpy.ops.object.camera_add(location=(680,-800,820));camera=bpy.context.object;camera.rotation_euler=(Vector((35,20,10))-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.type='ORTHO';camera.data.ortho_scale=1020;camera.data.clip_end=4000;scene.camera=camera;scene.render.engine='CYCLES';scene.cycles.samples=16;scene.cycles.use_denoising=False;scene.render.threads_mode='FIXED';scene.render.threads=4;scene.render.resolution_x=1440;scene.render.resolution_y=960;scene.render.resolution_percentage=75;scene.view_settings.view_transform='AgX';scene.render.image_settings.file_format='PNG';scene.render.film_transparent=False
mesh_objects=[o for o in scene.objects if o.type=='MESH'];bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'HenanCampus.blend'));bpy.ops.object.select_all(action='DESELECT')
for o in mesh_objects:o.select_set(True)
bpy.context.view_layer.objects.active=mesh_objects[0];bpy.ops.export_scene.gltf(filepath=str(WEB/'campus.glb'),export_format='GLB',use_selection=True,export_extras=True)
bpy.ops.export_scene.fbx(filepath=str(OUT/'HenanCampus.fbx'),use_selection=True,path_mode='COPY',embed_textures=True,axis_forward='-Z',axis_up='Y')
metadata={'version':'rebuild-campus-1','coordinateSystem':'Metres; X east, scene Z north in Blender; glTF Y up','origin':[lon,lat],'floorHeight':3.9,'buildings':data,'roads':roads,'waters':waters,'pitches':pitches,'boundary':parcel,'trees':tree_count,'quality':{'layout':'Original OSM map reference','heights':'ESTIMATED; floor spacing nominal 3.9m','facades':'Library native photo front; other facades reused reference-inspired templates','pathsAndTrees':'ESTIMATED','surveyed1to1':False,'completeInteriors':False}}
(WEB/'campus.json').write_text(json.dumps(metadata,ensure_ascii=False,separators=(',',':')));(ROOT/'reports/campus-assembly.json').write_text(json.dumps({'building_count':len(data),'building_ids':[d['id'] for d in data],'roads':len(roads),'water_areas':len(waters),'courts':len(pitches),'trees':tree_count,'mesh_triangles':sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in mesh_objects),'old_campus_imported':False,'new_library_asset_reused':True,'quality':metadata['quality'],'glb_sha256':hashlib.sha256((WEB/'campus.glb').read_bytes()).hexdigest()},ensure_ascii=False,indent=2)+'\n')
scene.render.filepath=str(ROOT/'previews/campus-overview.png');bpy.ops.render.render(write_still=True);print('WHOLE_CAMPUS_ASSEMBLED',len(data),'BUILDINGS',flush=True)
