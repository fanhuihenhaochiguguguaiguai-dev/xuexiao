#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
test -s "$AFTERLIGHT_KEY"
export ANDROID_BUILD_TOOLS="${ANDROID_BUILD_TOOLS:-${ANDROID_HOME:-$HOME/Android/Sdk}/build-tools/35.0.0}"
dest=android-release/1.0.4-r13
mkdir -p "$dest"/{dist,tools,ready}
env -u CHECK node tools/bundle.cjs
cp -r android "$dest/"
cp tools/apk.sh "$dest/tools"
cp dist/index.html "$dest/dist/"
cp tools/smoke14.cjs "$dest/smoke.cjs"
(cd "$dest" && bash tools/apk.sh >build.log 2>&1 && cp ready/Longhu-Android.apk Longhu-1.0.4-r13-Android.apk)
python3 tools/verify-release.py |tee "$dest/verification.log"
