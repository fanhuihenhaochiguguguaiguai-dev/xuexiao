"""Build a new editable Blender model and render its actual mesh, CPU only."""
from pathlib import Path
import bpy,json,math,hashlib
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1];S=json.loads((ROOT/'.cache/front-mesh.json').read_text())
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for block in list(bpy.data.materials):bpy.data.materials.remove(block)
scene=bpy.context.scene;scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
image=bpy.data.images.load(str(ROOT/'models'/S['texture']));image.pack()
materials={}
for name in ['photo_stone','photo_clerestory','photo_glass','photo_reveal','photo_canopy']:
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;n.clear();t=n.new('ShaderNodeTexImage');t.image=image;e=n.new('ShaderNodeEmission');m.node_tree.links.new(t.outputs['Color'],e.inputs['Color']);o=n.new('ShaderNodeOutputMaterial');path=n.new('ShaderNodeLightPath');mix=n.new('ShaderNodeMixShader');transparent=n.new('ShaderNodeBsdfTransparent');m.node_tree.links.new(path.outputs['Is Camera Ray'],mix.inputs[0]);m.node_tree.links.new(transparent.outputs[0],mix.inputs[1]);m.node_tree.links.new(e.outputs[0],mix.inputs[2]);m.node_tree.links.new(mix.outputs[0],o.inputs[0]);materials[name]=m
mesh=bpy.data.meshes.new('New_photo_constrained_facade');mesh.from_pydata(S['vertices'],[],S['faces']);mesh.update();obj=bpy.data.objects.new('Library_front_NEW_photo_constraints',mesh);bpy.context.collection.objects.link(obj)
for m in materials.values():mesh.materials.append(m)
indices={k:i for i,k in enumerate(materials)};layer=mesh.uv_layers.new(name='PhotoProjectionUV')
for polygon,group in zip(mesh.polygons,S['groups']):
    polygon.material_index=indices[group]
    for loop in polygon.loop_indices:layer.data[loop].uv=S['uv'][mesh.loops[loop].vertex_index]
obj['source_geometry']='New scene; no former campus imported';obj['metric_acceptance']='NOT_MEASURED';obj['recess_estimation_m']=.22;obj['partial']='Front sample, no back, missing lower wings/staircase'
roofmat=bpy.data.materials.new('Estimated_canopy_underside');roofmat.diffuse_color=(.39,.31,.27,1);roofmat.use_nodes=True;roofmat.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.75
roofmesh=bpy.data.meshes.new('Roof_test_depth_NEW');v=[];f=[]
for quad in S['canopy_faces']:start=len(v);v.extend(quad);f.append(list(range(start,start+4)))
roofmesh.from_pydata(v,[],f);roofmesh.materials.append(roofmat);roof=bpy.data.objects.new('Canopy_depth_ESTIMATED',roofmesh);bpy.context.collection.objects.link(roof)
scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.38,.43,.49,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.6
bpy.ops.object.light_add(type='AREA',location=(-40,10,80));light=bpy.context.object;light.name='Preview_light';light.data.energy=140000;light.data.shape='DISK';light.data.size=60;light.rotation_euler=(Vector((5,75,15))-light.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(0,0,S['camera_height_m']));camera=bpy.context.object;camera.name='Reference_matched_camera';direction=Vector((0,math.cos(math.radians(10)),math.sin(math.radians(10))));camera.rotation_euler=direction.to_track_quat('-Z','Y').to_euler();camera.data.lens=18;camera.data.sensor_width=36;scene.camera=camera
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=24;scene.cycles.use_denoising=False;scene.render.threads_mode='FIXED';scene.render.threads=4;scene.render.resolution_x=2000;scene.render.resolution_y=1200;scene.render.resolution_percentage=65;scene.render.image_settings.file_format='PNG';scene.render.film_transparent=True;scene.view_settings.view_transform='Standard';scene.view_settings.look='None';scene.view_settings.exposure=0;scene.view_settings.gamma=1
out=ROOT/'models';bpy.ops.wm.save_as_mainfile(filepath=str(out/'LibraryExterior.blend'))
objects=[obj,roof];bpy.ops.object.select_all(action='DESELECT')
for o in objects:o.select_set(True)
bpy.context.view_layer.objects.active=obj
bpy.ops.export_scene.gltf(filepath=str(out/'LibraryExterior.glb'),export_format='GLB',use_selection=True,export_extras=True)
# FBX has no portable KHR_materials_unlit. Explicit base-color textures retain
# the source appearance as a renderer-dependent fallback; do not claim parity.
for m in materials.values():
    nodes=m.node_tree.nodes;bs=nodes.new('ShaderNodeBsdfPrincipled');bs.inputs['Roughness'].default_value=.65;t=next(n for n in nodes if n.type=='TEX_IMAGE');o=next(n for n in nodes if n.type=='OUTPUT_MATERIAL');m.node_tree.links.new(t.outputs['Color'],bs.inputs['Base Color']);m.node_tree.links.new(bs.outputs[0],o.inputs[0])
bpy.ops.export_scene.fbx(filepath=str(out/'LibraryExterior.fbx'),use_selection=True,path_mode='COPY',embed_textures=True,axis_forward='-Z',axis_up='Y')
# Return original capture-light materials before rendering and final saving.
for m in materials.values():
    o=next(n for n in m.node_tree.nodes if n.type=='OUTPUT_MATERIAL');mix=next(n for n in m.node_tree.nodes if n.type=='MIX_SHADER');m.node_tree.links.new(mix.outputs[0],o.inputs[0])
bpy.ops.wm.save_as_mainfile(filepath=str(out/'LibraryExterior.blend'))
scene.render.filepath=str(ROOT/'previews/library-front-actual.png');bpy.ops.render.render(write_still=True)
camera.location=(-20,25,11);target=Vector((10,74,20));camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.lens=20;scene.render.filepath=str(ROOT/'previews/library-oblique-actual.png');bpy.ops.render.render(write_still=True)
report={'actual_blender_render':True,'engine':'Cycles CPU 24 samples','old_project_used':False,'partial_front_only':True,'photo_lighting':'CAPTURED_STATIC_UNLIT','fbx_material':'BASE_COLOR_IMAGE_RENDERER_DEPENDENT','mesh_objects':len(objects),'vertices':sum(len(o.data.vertices) for o in objects),'triangles':sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in objects),'source_windows_recessed':S['window_recesses'],'metric_1_to_1':'NOT_VERIFIED','hashes':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in out.iterdir() if p.suffix in ['.blend','.glb','.fbx']}}
(ROOT/'reports/model-build.json').write_text(json.dumps(report,indent=2)+'\n');print('NEW_FRONT_MODEL_RENDERED')
