"""Read back both export formats in Blender; geometry acceptance only."""
from pathlib import Path
import bpy,json,math,hashlib
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1];P=ROOT/'models'
def summary():
    meshes=[o for o in bpy.context.scene.objects if o.type=='MESH'];points=[o.matrix_world@v.co for o in meshes for v in o.data.vertices]
    assert points and all(math.isfinite(c) for v in points for c in v)
    lower=[min(v[i] for v in points) for i in range(3)];upper=[max(v[i] for v in points) for i in range(3)]
    images=[im for im in bpy.data.images if im.type=='IMAGE' and im.size[0]>0 and im.name not in ['Render Result','Viewer Node']]
    return {'meshes':len(meshes),'triangles':sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in meshes),'lower_m':lower,'upper_m':upper,'loaded_images':len(images)}
bpy.ops.wm.open_mainfile(filepath=str(P/'LibraryExterior.blend'));reference=summary();assert reference['loaded_images']>=1
results={}
for ext in ['glb','fbx']:
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    for image in list(bpy.data.images):
        if image.type=='IMAGE':bpy.data.images.remove(image)
    if ext=='glb':bpy.ops.import_scene.gltf(filepath=str(P/'LibraryExterior.glb'))
    else:bpy.ops.import_scene.fbx(filepath=str(P/'LibraryExterior.fbx'))
    r=summary();assert r['loaded_images']>=1
    error=max(abs(r[k][i]-reference[k][i]) for k in ['lower_m','upper_m'] for i in range(3));assert error<.001,(ext,error)
    assert r['triangles']>=reference['triangles']*.99
    r.update(passed=True,bounds_error_m=error,sha256=hashlib.sha256((P/('LibraryExterior.'+ext)).read_bytes()).hexdigest());results[ext]=r
(ROOT/'reports/export-validation.json').write_text(json.dumps({'passed':True,'scope':'Actual Blender import; finite nonplanar geometry, textures and export bounds only. Not full building, survey, independent likeness or Android runtime acceptance.','reference':reference,'exports':results},indent=2)+'\n');print('EXPORTS_REIMPORTED_AND_VERIFIED')
