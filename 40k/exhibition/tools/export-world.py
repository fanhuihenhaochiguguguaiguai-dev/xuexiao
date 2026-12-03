"""Export browser GLBs from the preserved Astartes build and scene sources."""
import ast
from pathlib import Path
import runpy
import shutil
import sys
import tempfile
import textwrap

import bpy
from mathutils import Euler, Vector

project = Path(__file__).resolve().parent.parent
source = project.parent / "upstream" / "astartes"
output = project / "assets"
output.mkdir(exist_ok=True)

scene_path = source / "lux_scene.py"
scene_text = scene_path.read_text()
scene_ast = ast.parse(scene_text, filename=str(scene_path))

def export(name, **options):
    bpy.ops.export_scene.gltf(
        filepath=str(output / name), export_format="GLB",
        export_image_format="AUTO",
        export_tangents=False, **options
    )

# Execute the upstream architecture only. The later part of lux_scene.py
# builds a film rig and invokes offline rendering.
architecture, separator, _ = scene_text.partition("# ---------------------------------------------------------------- 烛台（三层立式）")
if not separator:
    raise RuntimeError("Upstream architecture boundary changed")
sys.argv = sys.argv[:sys.argv.index("--")] if "--" in sys.argv else sys.argv
exec(compile(architecture, str(scene_path), "exec"), {"__file__": str(scene_path)})

# The scene's window surfaces were modeled for a fixed indoor camera.
# Bake transforms and group them apart from the shadow-casting stonework.
bpy.ops.object.select_all(action="DESELECT")
windows = [o for o in bpy.context.scene.objects if o.name.startswith("glass_") or o.name == "rose_glass"]
for obj in bpy.context.scene.objects:
    if obj in windows:
        for material in obj.data.materials:
            material.use_backface_culling = False

def merge(objects, name):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = name

carpet = bpy.data.objects["carpet"]
floor = bpy.data.objects["floor"]
vault = bpy.data.objects["vault"]
# The planar projection retains the pattern of the original carpet image.
# Bake the original object-space Voronoi pattern to the roof UVs. The
# built-in glTF material can use the result on WebGPU and WebGL 2.
vault_uv = vault.data.uv_layers.new(name="Vault projection")
for polygon in vault.data.polygons:
    for loop in polygon.loop_indices:
        vert = vault.data.vertices[vault.data.loops[loop].vertex_index].co
        vault_uv.data[loop].uv = ((vert.x + 5.5) / 11, (vert.y + 2) / 34)
vault_material = vault.data.materials[0]
vault_material.use_backface_culling = False
nodes = vault_material.node_tree.nodes
shader = nodes["Principled BSDF"]
vault_texture = bpy.data.images.new("Original vault pattern", width=1024, height=2048)
image_node = nodes.new("ShaderNodeTexImage")
image_node.image = vault_texture
nodes.active = image_node
bpy.ops.object.select_all(action="DESELECT")
vault.select_set(True)
bpy.context.view_layer.objects.active = vault
bpy.context.scene.render.engine = "CYCLES"
bpy.context.scene.cycles.samples = 1
bpy.context.scene.render.bake.margin = 8
bpy.ops.object.bake(type="EMIT")
vault_texture.pack()
for prop in ("Base Color", "Emission Color"):
    for link in list(shader.inputs[prop].links):
        vault_material.node_tree.links.remove(link)
    vault_material.node_tree.links.new(image_node.outputs["Color"], shader.inputs[prop])
shader.inputs["Emission Strength"].default_value = 0.62

# Repeat the upstream rose window and its stone rings on the new street
# elevation. The original window remains at the rear of the nave.
rose = bpy.data.objects["rose_glass"]
facade_rose = rose.copy()
facade_rose.data = rose.data.copy()
facade_rose.name = "Facade rose glass"
facade_rose.location = (0, -1.03, 8.8)
facade_rose.scale = (0.47, 0.47, 0.47)
bpy.context.collection.objects.link(facade_rose)
windows.append(facade_rose)
for obj in list(bpy.context.scene.objects):
    if obj.type == "MESH" and (obj.name.startswith("Torus") or obj.name.startswith("rose_spoke_")):
        detail = obj.copy()
        detail.data = obj.data.copy()
        detail.name = "Facade " + obj.name
        detail.location = (obj.location.x * 0.47, -1.17, 8.8 + (obj.location.z - 16.0) * 0.47)
        detail.scale *= 0.47
        bpy.context.collection.objects.link(detail)

for material in bpy.data.materials:
    if material.name in ("stone", "stone_d"):
        node = material.node_tree.nodes["Principled BSDF"]
        for prop in ("Base Color", "Normal"):
            for link in list(node.inputs[prop].links):
                material.node_tree.links.remove(link)

merge(windows, "StainedGlass")
merge([o for o in bpy.context.scene.objects if o.name not in ("StainedGlass", carpet.name, floor.name, vault.name)], "CathedralStone")
export("cathedral.glb", export_animations=False)

# Reuse the upstream binding and its existing two-bone walking solver.
with tempfile.TemporaryDirectory(prefix="40k-rig-") as temp:
    work = Path(temp)
    shutil.copy2(source / "build_hero4.py", work)
    (work / "model").symlink_to(source / "model", target_is_directory=True)
    runpy.run_path(str(work / "build_hero4.py"), run_name="__main__")

rig = bpy.data.objects["MarineRig"]
bpy.context.scene.render.fps = 24
# Select the exact upstream solver body by AST and its final keyframe call.
solver = next(
    node for node in scene_ast.body
    if isinstance(node, ast.If) and ast.unparse(node.test) == "ANIM and rig_o and (not MOCAP)"
)
solver_lines = scene_text.splitlines()
end = next(index for index, line in enumerate(solver_lines[solver.lineno:], solver.lineno)
           if 'rig_o.keyframe_insert("location", frame=f)' in line)
motion_constants = {
    "TAB_X", "TAB_Y", "TAB_Z", "_TZ_MIN"
}
motion_nodes = [
    node for node in scene_ast.body
    if (isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id in motion_constants for t in node.targets))
    or (isinstance(node, ast.FunctionDef) and node.name == "_tab")
]
motion_source = "\n".join(ast.get_source_segment(scene_text, node) for node in motion_nodes)
solver_source = textwrap.dedent("\n".join(solver_lines[solver.lineno:end + 1]))
motion_code = compile(motion_source + "\n" + solver_source, str(scene_path), "exec")

def retain_clip(name):
    action = rig.animation_data.action
    action.name = name
    track = rig.animation_data.nla_tracks.new()
    track.name = name
    track.strips.new(name, 1, action)
    track.mute = True
    rig.animation_data.action = None
    rig.location = (0, 0, 0)
    for bone in rig.pose.bones:
        bone.rotation_euler = (0, 0, 0)

for name, frames, stride, arm_sway in (("Walk", 32, 1.95, 0.17), ("Run", 23, 2.65, 0.25)):
    bpy.context.view_layer.update()
    exec(motion_code, {
        "bpy": bpy, "math": __import__("math"), "Euler": Euler, "Vector": Vector, "rig_o": rig,
        "FPS_": 24, "TOTAL": frames + 1, "CYCLE_S": frames / 24, "STRIDE_W": stride,
        "ARM_SWAY": arm_sway, "ELBOW": 0.20, "HIP_ROLL": 0.013, "LEAN": -0.05,
        "PHOFF": 0, "HERO_X": 0, "HERO_Y0": 0, "INPLACE": True
    })
    retain_clip(name)

for name, keys in (
    ("Idle", [(1, 0.00, 0.00), (25, 0.018, 0.018), (49, 0.00, 0.00)]),
    ("Jump", [(1, 0.04, -0.06), (7, -0.10, 0.15), (14, 0.14, -0.14), (22, 0.00, 0.00)])
):
    for frame, chest, thigh in keys:
        rig.pose.bones["chest"].rotation_euler.x = chest
        for side in ("L", "R"):
            rig.pose.bones["thigh_" + side].rotation_euler.x = thigh
        for b in rig.pose.bones:
            b.keyframe_insert("rotation_euler", frame=frame)
        rig.keyframe_insert("location", frame=frame)
    retain_clip(name)

for track in rig.animation_data.nla_tracks:
    track.mute = False
bpy.context.scene.frame_set(1)
export("marine-playable.glb", export_animation_mode="NLA_TRACKS", export_force_sampling=True)
