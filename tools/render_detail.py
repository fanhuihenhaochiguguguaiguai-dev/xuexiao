"""Actual identical-camera before/after material renders, not image sharpening."""
import sys,math,json
from pathlib import Path
import bpy
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:];project,output=args
bpy.ops.wm.open_mainfile(filepath=str(Path(project).resolve()));s=bpy.context.scene;c=s.camera;c.location=(12,28,18);c.rotation_euler=(Vector((12,74,20))-c.location).to_track_quat('-Z','Y').to_euler();c.data.lens=60;c.data.sensor_width=36;s.render.resolution_x=1300;s.render.resolution_y=780;s.render.resolution_percentage=100;s.cycles.samples=24;s.cycles.use_denoising=False;s.render.threads_mode='FIXED';s.render.threads=4;s.render.filepath=str(Path(output).resolve());bpy.ops.render.render(write_still=True)
