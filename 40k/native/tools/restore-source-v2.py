"""Restore the exact selected upstream tree from a content-deduplicated archive."""
import hashlib
import json
import os
import shutil
import sys
from pathlib import Path

repo = Path(__file__).resolve().parents[3]
manifest = json.loads((repo / "40k/source-integration-v2/MANIFEST.json").read_text())
out = Path(sys.argv[1])
for entry in manifest["files"]:
    source = repo / entry["repo_path"]
    assert hashlib.sha256(source.read_bytes()).hexdigest() == entry["sha256"], entry["path"]
    target = out / entry["path"]
    target.parent.mkdir(parents=True, exist_ok=True)
    if not target.exists():
        try:
            os.link(source, target)
        except OSError:
            shutil.copyfile(source, target)
print("SOURCE_V2_ARCHIVE_OK", len(manifest["files"]), "exact files")
