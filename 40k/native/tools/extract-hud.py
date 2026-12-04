"""Read archived UI anchors/UUIDs without editing or executing the source."""
import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[2]
original = root / "upstream/last-marine-scenes/level1.TeaScene"
entries = list(json.loads(original.read_text())["value0"].items())
tags = {entries[i - 1][1]: value["Tag"] for i, (_, value) in enumerate(entries) if isinstance(value, dict) and "Tag" in value}
parents = {entries[i - 1][1]: value["Parent"] for i, (_, value) in enumerate(entries) if isinstance(value, dict) and "Parent" in value}
textures = {}
for file in (root / "ui-upstream/W40K-TLM/ui").rglob("*.png.import"):
    item = json.loads(file.read_text())["importData"]["ptr_wrapper"]["data"]["value0"]
    textures[item["uuid"]["value0"]] = item["originalPath"]["value0"]
hud_id = next(entity for entity, tag in tags.items() if tag == "HUD")

def in_hud(entity):
    seen = set()
    while entity not in seen:
        if entity == hud_id:
            return True
        seen.add(entity)
        entity = parents.get(entity, -1)
    return False

nodes = {}
for i, (_, value) in enumerate(entries):
    entity = entries[i - 1][1]
    if not isinstance(value, dict) or "Anchor" not in value or not in_hud(entity):
        continue
    item = nodes.setdefault(entity, {"id": str(entity), "name": tags.get(entity, ""), "parent": str(parents.get(entity, -1))})
    item.update(anchor=value["Anchor"], layer=value["Layer"])
    uuid = None
    for key in ["TextureUUID", "NormalTextureUUID", "OffTextureUUID"]:
        if key in value:
            uuid = value[key]["value0"]
            break
    if uuid in textures:
        item["texture"] = textures[uuid]
        item["uv"] = value.get("UVRect", {"x": 0, "y": 0, "z": 1, "w": 1})
    if "Text" in value:
        item.update(text=value["Text"], font_size=value["FontSize"])
    if "Color" in value:
        item["color"] = value["Color"]
Path(sys.argv[1]).write_text(json.dumps({"root": str(hud_id), "nodes": list(nodes.values())}, ensure_ascii=False))
print("ORIGINAL_HUD_LAYOUT", len(nodes))
