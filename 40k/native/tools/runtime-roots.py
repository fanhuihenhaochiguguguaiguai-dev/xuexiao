"""Declare dynamically loaded runtime roots from actual production call sites/contracts.

This removes the retired prop/UI inspection galleries from the APK, not the
source archive. Godot resolves the transitive imported resource dependencies.
"""
import json
import re
from pathlib import Path

project = Path(__file__).resolve().parents[1]
roots = {}

def add(relative, reason):
    relative = relative.removeprefix("res://")
    if not (project / relative).is_file():
        raise FileNotFoundError(relative)
    roots.setdefault("res://" + relative, []).append(reason)

def strings(value):
    if isinstance(value, dict):
        for item in value.values():
            yield from strings(item)
    elif isinstance(value, list):
        for item in value:
            yield from strings(item)
    elif isinstance(value, str):
        yield value

def contract(name, prefix=""):
    add("assets/" + name, "runtime JSON contract")
    for value in strings(json.loads((project / "assets" / name).read_text())):
        candidate = value.removeprefix("res://") if value.startswith("res://") else prefix + value
        if (project / candidate).is_file():
            add(candidate, name)

add("main.tscn", "application entry")
add("addons/virtual_joystick/virtual_joystick_scene.tscn", "native multitouch")
for script in sorted((project / "scripts").glob("*.gd")):
    add(script.relative_to(project).as_posix(), "production script")
    for literal in re.findall(r'"([^"\n]+)"', script.read_text()):
        if literal.startswith("res://") and (project / literal[6:]).is_file():
            add(literal, script.name)
        # picture()/art_button() use source-relative artwork, with optional
        # Chinese derivative selected by the existing language switch.
        for base in ["assets/ui/", "assets/localized/zh/ui/"]:
            if (project / (base + literal)).is_file():
                add(base + literal, script.name)

for name, prefix in [("world.json", ""), ("combat.json", ""),
                     ("hud-layout.json", "assets/"), ("architecture.json", "assets/environment/"),
                     ("lobby-animation.json", ""), ("lobby-animation.zh.json", "")]:
    contract(name, prefix)
add("assets/motions.json", "human warrior original animation channels")
for name in ["marine-playable.glb", "warrior.glb", "last-marine/player_ultramarine.gltf"]:
    add("assets/models/" + name, "selectable character")
for index in range(5):
    add(f"assets/collision/region-{index}.scn", "offline cooked source physics")
for name in ["mainMenu_music", "ExploringMusic"]:
    add("assets/audio/" + name + ".ogg", "music switch")
for file in (project / "assets/licenses").iterdir():
    if file.is_file():
        add(file.relative_to(project).as_posix(), "attribution/license")

(project / "build").mkdir(exist_ok=True)
(project / "build/runtime-roots.json").write_text(json.dumps(roots, ensure_ascii=False, indent=2))
print("RUNTIME_ROOTS", len(roots))
