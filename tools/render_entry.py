"""Render the new entry camera on the existing model; not a browser screenshot."""
from pathlib import Path
import bpy,json,math
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1];proof=json.loads((ROOT/'reports/web-engine-check.json').read_text());view=proof['viewportChecks'][0];bpy.ops.wm.open_mainfile(filepath=str(ROOT/'models/HenanCampus.blend'));s=bpy.context.scene;c=s.camera;p=view['camera'];t=view['target'];c.location=(p[0],-p[2],p[1]);target=Vector((t[0],-t[2],t[1]));c.rotation_euler=(target-c.location).to_track_quat('-Z','Y').to_euler();c.data.type='PERSP';c.data.sensor_fit='VERTICAL';c.data.sensor_height=24;c.data.lens=24/(2*math.tan(math.radians(55)/2));c.data.clip_end=6000;s.render.resolution_x=915;s.render.resolution_y=412;s.render.resolution_percentage=100;s.cycles.samples=24;old=bpy.data.objects.get('Estimated_Roadside_Trees')
if old:old.hide_render=True
tex=bpy.data.images.load(str(ROOT/'web/dist/assets/campus-tree.png'));m=bpy.data.materials.new('PhotoTreePreview');m.use_nodes=True;n=m.node_tree.nodes;n.clear();t=n.new('ShaderNodeTexImage');t.image=tex;e=n.new('ShaderNodeEmission');transparent=n.new('ShaderNodeBsdfTransparent');mix=n.new('ShaderNodeMixShader');o=n.new('ShaderNodeOutputMaterial');m.node_tree.links.new(t.outputs['Color'],e.inputs['Color']);m.node_tree.links.new(t.outputs['Alpha'],mix.inputs[0]);m.node_tree.links.new(transparent.outputs[0],mix.inputs[1]);m.node_tree.links.new(e.outputs[0],mix.inputs[2]);m.node_tree.links.new(mix.outputs[0],o.inputs[0]);verts=[];faces=[];uv=[]
for i,(x,y,h) in enumerate(json.loads((ROOT/'web/dist/assets/trees.json').read_text())['trees']):
 a=math.radians(i*137.5%360);co,si=math.cos(a),math.sin(a)
 for direction in [(co,si),(-si,co)]:
  dx,dy=direction[0]*h*.345,direction[1]*h*.345;start=len(verts);verts.extend([(x-dx,y-dy,0),(x+dx,y+dy,0),(x+dx,y+dy,h),(x-dx,y-dy,h)]);faces.append(list(range(start,start+4)));uv.extend([(0,0),(1,0),(1,1),(0,1)])
mesh=bpy.data.meshes.new('PhotoTreePreview');mesh.from_pydata(verts,[],faces);mesh.materials.append(m);layer=mesh.uv_layers.new()
for polygon in mesh.polygons:
 for li in polygon.loop_indices:layer.data[li].uv=uv[mesh.loops[li].vertex_index]
tree=bpy.data.objects.new('PhotoTreePreview',mesh);bpy.context.collection.objects.link(tree);tree.visible_shadow=False
s.render.filepath=str(ROOT/'previews/entry-camera-model.png');bpy.ops.render.render(write_still=True);print('MODEL_ENTRY_CAMERA_RENDERED_NOT_BROWSER_QA')
