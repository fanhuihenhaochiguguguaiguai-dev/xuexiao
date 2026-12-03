"""Assemble the archived castle kit into a walkable palace and bake PBR tiles."""
import math
import json
import sys
from pathlib import Path

import bpy

project = Path(__file__).resolve().parents[1]
source = project.parent / "upstream" / "castle"
sys.path.insert(0, str(source))
from scene.common import MB, NT
from scene import gothic, mats

# Blender 5.x renamed scalar texture outputs. Match those names when using the
# installed Blender 4.3 without modifying the archived shader implementations.
original_node = NT.n
def compatible_node(self, typ, **options):
    node = original_node(self, typ, **options)
    for socket in node.outputs:
        if socket.name == "Fac":
            socket.name = "Factor"
    return node
NT.n = compatible_node
original_attribute = NT.attr
def compatible_attribute(self, name, typ="GEOMETRY"):
    node = original_attribute(self, name, typ)
    for socket in node.outputs:
        if socket.name == "Fac":
            socket.name = "Factor"
    return node
NT.attr = compatible_attribute

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
builder = MB("Palace")
floor = MB("Palace floor")
floor.box(-18, 18, -15, 15, -0.15, 0, gothic.STONE)
outline = [(-18, -15), (18, -15), (18, 15), (-18, 15)]
for index, start in enumerate(outline):
    end = outline[(index + 1) % 4]
    # Open arched ground floor supports courtyard and outside exploration.
    floors = [(6.0, gothic.W(w=3, spring=3.2, sharp=1.0, open=True), 0),
              (5.5, gothic.W(w=2.2, spring=2.5, tracery=True), 0.9)]
    gothic.facade(builder, start, end, 0, floors, bay=5.0)
    gothic.corbel_table(builder, start, end, 11.2)
gothic.plinth(builder, outline, 0, h=0.6)
gothic.cornice(builder, outline, 11.5)
gothic.low_parapet(builder, outline, 11.5, h=1.2)
for x, y in outline:
    gothic.round_tower(builder, x, y, 0, 2.7, 15, 7, segs=24)
gothic.balustrade(builder, [(-10, 5), (10, 5)], 0, ball=True, urns=3)
objects = [builder.to_object(recalc=False, weld=True), floor.to_object(recalc=False)]

# Procedural EEVEE materials need image textures in native glTF. Bake reusable
# one-metre tiles at 4096px, preserving the source geometry and UV coordinates.
materials = {material.name: material for obj in objects for material in obj.data.materials}
bpy.context.scene.render.engine = "CYCLES"
bpy.context.scene.cycles.samples = 1
bpy.context.scene.render.bake.use_pass_direct = False
bpy.context.scene.render.bake.use_pass_indirect = False
bpy.context.scene.render.bake.use_pass_color = True
for name, original in materials.items():
    bpy.ops.mesh.primitive_plane_add(size=1)
    tile = bpy.context.object
    attribute = tile.data.attributes.new("rnd", "FLOAT", "FACE")
    attribute.data[0].value = 0.55
    tile.data.materials.append(original)
    nodes = original.node_tree.nodes
    shader = next(node for node in nodes if node.type == "BSDF_PRINCIPLED")
    color_image = bpy.data.images.new(name + " source color", width=4096, height=4096)
    bake_node = nodes.new("ShaderNodeTexImage")
    bake_node.image = color_image
    nodes.active = bake_node
    output_surface = next(node for node in nodes if node.type == "OUTPUT_MATERIAL").inputs["Surface"]
    original_surface = output_surface.links[0].from_socket
    albedo_emission = nodes.new("ShaderNodeEmission")
    albedo = shader.inputs["Base Color"]
    if albedo.is_linked:
        original.node_tree.links.new(albedo.links[0].from_socket, albedo_emission.inputs["Color"])
    else:
        albedo_emission.inputs["Color"].default_value = albedo.default_value
    original.node_tree.links.new(albedo_emission.outputs[0], output_surface)
    bpy.ops.object.bake(type="EMIT")
    original.node_tree.links.new(original_surface, output_surface)
    color_image.pack()
    material = bpy.data.materials.new("Baked " + name)
    material.use_nodes = True
    native_shader = material.node_tree.nodes.get("Principled BSDF")
    image_node = material.node_tree.nodes.new("ShaderNodeTexImage")
    image_node.image = color_image
    uv = material.node_tree.nodes.new("ShaderNodeTexCoord")
    mapping = material.node_tree.nodes.new("ShaderNodeVectorMath")
    mapping.operation = "SCALE"
    mapping.inputs[3].default_value = 1
    material.node_tree.links.new(uv.outputs["UV"], mapping.inputs[0])
    material.node_tree.links.new(mapping.outputs[0], image_node.inputs["Vector"])
    material.node_tree.links.new(image_node.outputs["Color"], native_shader.inputs["Base Color"])
    native_shader.inputs["Metallic"].default_value = shader.inputs["Metallic"].default_value
    native_shader.inputs["Roughness"].default_value = shader.inputs["Roughness"].default_value
    # Preserve the original material's normal detail as a tangent-space bake.
    normal = bpy.data.images.new(name + " source normal", width=4096, height=4096)
    normal.colorspace_settings.name = "Non-Color"
    bake_node.image = normal
    bpy.ops.object.bake(type="NORMAL")
    normal.pack()
    normal_image = material.node_tree.nodes.new("ShaderNodeTexImage")
    normal_image.image = normal
    normal_node = material.node_tree.nodes.new("ShaderNodeNormalMap")
    material.node_tree.links.new(mapping.outputs[0], normal_image.inputs["Vector"])
    material.node_tree.links.new(normal_image.outputs["Color"], normal_node.inputs["Color"])
    material.node_tree.links.new(normal_node.outputs["Normal"], native_shader.inputs["Normal"])
    roughness = bpy.data.images.new(name + " source roughness", width=4096, height=4096)
    roughness.colorspace_settings.name = "Non-Color"
    bake_node.image = roughness
    emission = nodes.new("ShaderNodeEmission")
    rough_input = shader.inputs["Roughness"]
    if rough_input.is_linked:
        original.node_tree.links.new(rough_input.links[0].from_socket, emission.inputs["Color"])
    else:
        value = rough_input.default_value
        emission.inputs["Color"].default_value = (value, value, value, 1)
    surface = next(node for node in nodes if node.type == "OUTPUT_MATERIAL").inputs["Surface"]
    previous = surface.links[0].from_socket
    original.node_tree.links.new(emission.outputs[0], surface)
    bpy.ops.object.bake(type="EMIT")
    original.node_tree.links.new(previous, surface)
    roughness.pack()
    rough_image = material.node_tree.nodes.new("ShaderNodeTexImage")
    rough_image.image = roughness
    material.node_tree.links.new(mapping.outputs[0], rough_image.inputs["Vector"])
    material.node_tree.links.new(rough_image.outputs["Color"], native_shader.inputs["Roughness"])
    if shader.inputs["Emission Color"].is_linked or shader.inputs["Emission Strength"].default_value > 0:
        glow = bpy.data.images.new(name + " source emission", width=4096, height=4096)
        bake_node.image = glow
        bpy.ops.object.bake(type="EMIT")
        glow.pack()
        glow_image = material.node_tree.nodes.new("ShaderNodeTexImage")
        glow_image.image = glow
        material.node_tree.links.new(mapping.outputs[0], glow_image.inputs["Vector"])
        material.node_tree.links.new(glow_image.outputs["Color"], native_shader.inputs["Emission Color"])
        native_shader.inputs["Emission Strength"].default_value = 1.0
    for obj in objects:
        for slot in obj.material_slots:
            if slot.material == original:
                slot.material = material
    bpy.data.objects.remove(tile, do_unlink=True)

bpy.ops.object.select_all(action="DESELECT")
for obj in objects:
    obj.select_set(True)
destination = project / "art" / "palace" / "palace.gltf"
destination.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(destination), use_selection=True,
    export_format="GLTF_SEPARATE", export_image_format="AUTO", export_animations=False)
provenance = {
    "source": "https://github.com/Leonxlnx/castle-cinematic",
    "commit": "8635c0ebb937d424cd6ab2a7f0cdd171bcef457e",
    "generator": "scene/gothic.py and scene/common.py",
    "adaptation": "walkable courtyard assembled from archived facade, tower and balustrade generators",
    "materials": "4096px albedo, tangent normal, roughness and emission tiles baked from archived procedural shaders",
    "meshes": [{"name": obj.name, "vertices": len(obj.data.vertices), "polygons": len(obj.data.polygons)} for obj in objects],
}
(destination.parent / "SOURCE.json").write_text(json.dumps(provenance, indent=2))
print("PALACE_EXPORTED", destination)
