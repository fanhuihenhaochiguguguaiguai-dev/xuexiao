"""Compile source data into native adapters, without running upstream Lua."""
import hashlib
import json
import math
import re
import shutil
import subprocess
from pathlib import Path
import numpy as np

project = Path(__file__).resolve().parents[1]
repo = project.parents[1]
source = project / "acquisition/source-v2"
subprocess.run(["python", str(project / "tools/restore-source-v2.py"), str(source)], check=True)
out = project / "assets"
copied = []
def copy(relative):
    file = source / relative
    if not file.is_file():
        matches = [p for p in file.parent.iterdir() if p.name.lower() == file.name.lower()]
        if len(matches) != 1:
            raise FileNotFoundError(relative)
        file = matches[0]
    target = out / "source-v2" / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(file, target)
    copied.append({"path": relative, "sha256": hashlib.sha256(file.read_bytes()).hexdigest()})
    return "res://assets/source-v2/" + relative
def model(relative):
    doc = json.loads((source / relative).read_text())
    for ref in doc.get("buffers", []) + doc.get("images", []):
        if "uri" in ref and not ref["uri"].startswith("data:"):
            from urllib.parse import unquote
            copy(str(Path(relative).parent / unquote(ref["uri"])))
    return copy(relative)
def constant(script, name):
    text = (source / ("W40K-TLM/scripts/player/" + script + ".lua")).read_text()
    found = re.search(r"(?m)^\s*(?:local\s+)?" + re.escape(name) + r"\s*=\s*([0-9.]+)", text)
    if not found:
        raise ValueError((script, name))
    return float(found[1])
config = {
    "rifle": {k: constant("RifleManager", n) for k,n in {"damage":"damageRifle", "speed":"sphereSpeed", "magazine":"maxAmmo", "reload":"maxReloadTime", "interval":"shootCoolDownRifle", "burst_interval":"tripleShootInterval"}.items()},
    "shotgun": {k: constant("ShotgunManager", n) for k,n in {"damage":"damage", "speed":"sphereSpeed", "magazine":"maxAmmo", "reload":"reload_time", "interval":"shotgun_fire_rate", "pellets":"bulletCount", "spread":"spreadAngle"}.items()},
    "melee": {k: constant("SawSwordManager", n) for k,n in {"damage":"damage", "radius":"radiusAttack", "cooldown":"coolDown", "hit_time":"slashTime"}.items()},
    "projectile": model("W40K-TLM/vfxs/vfx_balaultramarine/vfx_BalaUltramarine.gltf"),
    "muzzle": model("W40K-TLM/vfxs/vfx_balaultramarine/shootUltramarine.gltf"),
    "target": model("W40K-TLM/models/enemies/E_Ranged/Enemy_Basic_Low.gltf"),
    "impact": copy("W40K-TLM/vfxs/VFX_BolterHv2/VFX_impactoBolter.png"),
    "audio": {},
}
for name in ["BolterRifleShot", "BolterRifleReload", "BolterRifleBulletImpact1", "ShotgunShot", "ShotgunReload", "ShotgunBulletImpact1", "ChainswordAttack", "ChainswordHit", "PlayerStep1Lvl1", "PlayerStep2Lvl1", "EnvironmentCloseDoor"]:
    config["audio"][name] = copy("Wwise Project/Originals/SFX/" + name + ".wav")
(out / "combat.json").write_text(json.dumps(config))

def transform(value):
    p, r, s = (value.get(k, {}) for k in ["Position", "Rotation", "Scale"])
    x,y,z = [math.radians(r.get(k,0)) / 2 for k in "xyz"]
    cx,cy,cz,sx,sy,sz = math.cos(x),math.cos(y),math.cos(z),math.sin(x),math.sin(y),math.sin(z)
    qx,qy,qz,qw = sx*cy*cz-cx*sy*sz, cx*sy*cz+sx*cy*sz, cx*cy*sz-sx*sy*cz, cx*cy*cz+sx*sy*sz
    rotation = np.array([[1-2*(qy*qy+qz*qz),2*(qx*qy-qz*qw),2*(qx*qz+qy*qw)], [2*(qx*qy+qz*qw),1-2*(qx*qx+qz*qz),2*(qy*qz-qx*qw)], [2*(qx*qz-qy*qw),2*(qy*qz+qx*qw),1-2*(qx*qx+qy*qy)]])
    result = np.eye(4);result[:3,:3] = rotation @ np.diag([s.get(k,1) for k in "xyz"]);result[:3,3] = [p.get(k,0) for k in "xyz"]
    return result
def colliders(relative):
    doc = json.loads((source / relative).read_text())["value0"]; entries = list(doc.items())
    transforms, parents, tags, rigid = {}, {}, {}, {}
    for i,(_,v) in enumerate(entries):
        if not isinstance(v,dict) or i == 0: continue
        entity = entries[i-1][1]
        if "Position" in v and "Scale" in v: transforms[entity] = transform(v)
        if "Parent" in v: parents[entity] = v["Parent"]
        if "Tag" in v: tags[entity] = v["Tag"]
        if "RigidBodyData" in v:
            data = v["RigidBodyData"]["ptr_wrapper"].get("data", {})
            if data.get("m_Properties",{}).get("type") == 0 and not data.get("m_Properties",{}).get("isTrigger"):
                shape = data.get("m_Collider",{}).get("ptr_wrapper",{}).get("data",{}).get("value0",{})
                if shape.get("ShapeType") == 0: rigid[entity] = shape
    def world(entity, seen=None):
        seen = set() if seen is None else seen
        if entity in seen: raise ValueError("Cyclic scene hierarchy")
        if entity not in transforms:return np.eye(4)
        seen.add(entity)
        return world(parents.get(entity,-1), seen) @ transforms[entity]
    result = []
    for entity, shape in rigid.items():
        if tags.get(entity) == "FloorCollider": continue
        matrix = world(entity); offset = np.eye(4); offset[:3,3] = [shape["Offset"][k] for k in "xyz"];matrix = matrix @ offset
        if np.isfinite(matrix).all():
            result.append({"name": tags.get(entity,""), "matrix": matrix.T.reshape(-1).tolist(), "half": [shape["Size"][k] for k in "xyz"]})
    return result
collision = {}
for i in range(1,4):
    path = "W40K-TLM/prefabs/MapColliders/lvl1_collisions_final_eduG.glb.prefab" if i == 1 else f"W40K-TLM/scenes/level{i}.TeaScene"
    collision[str(i)] = colliders(path)
(out / "source-collisions.json").write_text(json.dumps(collision, allow_nan=False))
(out / "SOURCE-V2-RUNTIME.json").write_text(json.dumps({"copied":copied,"collision_boxes":{k:len(v)for k,v in collision.items()},"source_commit":"d78a98b3c06891b161398a053e99c3fc1c6fabab"},indent=2))
print("SOURCE_V2_ADAPTERS", len(copied), "files", {k:len(v)for k,v in collision.items()})
