"""Create optional Chinese backgrounds; preserve all archived/original pages."""
import json
import sys
from pathlib import Path

import cv2
import numpy as np

assets = Path(sys.argv[1])
destination = assets / "localized/zh/ui"

def localize(image, regions):
    mask = np.zeros(image.shape[:2], dtype=np.uint8)
    for left, top, right, bottom in regions:
        region = image[top:bottom, left:right]
        blue, green, red, alpha = cv2.split(region)
        ink = (red > 65) & (green < red.astype(float) * 0.63) & (blue < red.astype(float) * 0.63) & (alpha > 200)
        mask[top:bottom, left:right][ink] = 255
    mask = cv2.dilate(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)), iterations=2)
    result = image.copy()
    result[:, :, :3] = cv2.inpaint(image[:, :, :3], mask, 4, cv2.INPAINT_TELEA)
    return result

def save(relative, image):
    file = destination / relative
    file.parent.mkdir(parents=True, exist_ok=True)
    if not cv2.imwrite(str(file), image):
        raise RuntimeError("Could not write localized copy")

for file, regions in [
    ("cells/Base.png", [(65, 330, 534, 1080)]),
    ("Pause/Pause_Scene.png", [(50, 425, 430, 880)]),
    ("Settings default/Screen_Settings (1).png", [(28, 76, 172, 118), (28, 176, 246, 216), (28, 282, 248, 323)]),
]:
    save(file, localize(cv2.imread(str(assets / "ui" / file), cv2.IMREAD_UNCHANGED), regions))

clips = json.loads((assets / "lobby-animation.json").read_text())
for name, clip in clips.items():
    if not name.startswith("parchment"):
        continue
    pages = []
    for source in clip["pages"]:
        relative = source.removeprefix("res://assets/ui/")
        image = cv2.imread(str(assets / source.removeprefix("res://assets/")), cv2.IMREAD_UNCHANGED)
        width, height = clip["frame"]
        for y in range(0, image.shape[0], height):
            for x in range(0, image.shape[1], width):
                image[y:y + height, x:x + width] = localize(image[y:y + height, x:x + width], [(65, 330, 534, 1080)])
        save(relative, image)
        pages.append("res://assets/localized/zh/ui/" + relative)
    clip["pages"] = pages
(assets / "lobby-animation.zh.json").write_text(json.dumps(clips))
print("LOCALIZED_UI_OK separate_chinese_copies original_files_unchanged")
