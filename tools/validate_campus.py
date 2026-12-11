"""Whole-batch real Blender reimports, mapped IDs and metre bounds."""
from pathlib import Path
import bpy,json,math,hashlib,re
ROOT=Path(__file__).resolve().parents[1];metadata=json.loads((ROOT/'web/dist/assets/campus.json').read_text());expected={b['id'] for b in metadata['buildings']}
def summarize():
 objects=[o for o in bpy.context.scene.objects if o.type=='MESH'];points=[o.matrix_world@v.co for o in objects for v in o.data.vertices];assert points and all(math.isfinite(c) for p in points for c in p)
 ids={int(m.group(1)) for o in objects if (m:=re.search(r'Building_(\d+)',o.name))};assert ids==expected,(ids,expected)
 return {'mesh_objects':len(objects),'mapped_building_ids':sorted(ids),'lower':[min(p[i] for p in points) for i in range(3)],'upper':[max(p[i] for p in points) for i in range(3)],'triangles':sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in objects),'loaded_images':sum(i.type=='IMAGE' and i.size[0]>0 for i in bpy.data.images)}
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'models/HenanCampus.blend'));baseline=summarize();results={}
for kind,path in [('glb',ROOT/'web/dist/assets/campus.glb'),('fbx',ROOT/'models/HenanCampus.fbx')]:
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 for im in list(bpy.data.images):
  if im.type=='IMAGE':bpy.data.images.remove(im)
 if kind=='glb':bpy.ops.import_scene.gltf(filepath=str(path))
 else:bpy.ops.import_scene.fbx(filepath=str(path))
 r=summarize();error=max(abs(r[k][i]-baseline[k][i]) for k in ['lower','upper'] for i in range(3));assert error<.001;assert r['loaded_images']>=1;r.update(bounds_error_m=error,sha256=hashlib.sha256(path.read_bytes()).hexdigest(),passed=True);results[kind]=r
(ROOT/'reports/campus-reimport.json').write_text(json.dumps({'passed':True,'scope':'All mapped IDs, actual GLB/FBX texture loading, finite meshes and 1mm export parity; not surveyed likeness or Android rendering proof','baseline':baseline,'exports':results},indent=2)+'\n');print('WHOLE_CAMPUS_FORMATS_VALIDATED')
