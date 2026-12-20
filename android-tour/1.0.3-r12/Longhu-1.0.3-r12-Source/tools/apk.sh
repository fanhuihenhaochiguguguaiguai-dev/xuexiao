#!/bin/bash
# Requires platform 35 and the Android command-line build tools. No network permission.
set -euo pipefail
cd "$(dirname "$0")/.."
t="$(mktemp -d)"
trap 'rm -rf "$t"' EXIT
mkdir -p ready "$t/classes" "$t/assets"
b="${ANDROID_BUILD_TOOLS:-${ANDROID_HOME:-$HOME/Android/Sdk}/build-tools/35.0.0}"
platform="${ANDROID_PLATFORM:-${ANDROID_HOME:-$HOME/Android/Sdk}/platforms/android-35/android.jar}"
key="${AFTERLIGHT_KEY:?Set AFTERLIGHT_KEY to your own PKCS12 keystore}"
test -f "$key"
: "${AFTERLIGHT_PASSWORD:?Set AFTERLIGHT_PASSWORD privately in your environment}"
out="$PWD/ready/Longhu-Android.apk"
gzip -n -9 -c dist/index.html >"$t/assets/campus.dat"
digest=$(sha256sum "$t/assets/campus.dat" | cut -d" " -f1)
sed "s/__ASSET_DIGEST__/$digest/" android/Afterlight.java >"$t/Afterlight.java"
"$b/aapt" package -f -0 dat -M android/AndroidManifest.xml -S android/res -I "$platform" -A "$t/assets" -F "$t/base.apk"
ecj="${ECJ:-}"
if [ -f "$ecj" ];then
 java -jar "$ecj" -1.8 -g:none -proc:none -warn:none -bootclasspath "$platform" -d "$t/classes" "$t/Afterlight.java"
else
 javac -g:none -source 8 -target 8 -bootclasspath "$platform" -d "$t/classes" "$t/Afterlight.java"
fi
java -cp "$b/lib/d8.jar" com.android.tools.r8.R8 --release --pg-conf android/keep.pro --lib "$platform" --min-api 26 --output "$t" $(find "$t/classes" -name '*.class')
(cd "$t" && zip -q base.apk classes.dex)
"$b/zipalign" -f 4 "$t/base.apk" "$t/aligned.apk"
java -jar "$b/lib/apksigner.jar" sign --ks "$key" --ks-pass env:AFTERLIGHT_PASSWORD --v4-signing-enabled false --out "$out" "$t/aligned.apk"
java -jar "$b/lib/apksigner.jar" verify --verbose "$out"
"$b/aapt" dump badging "$out" > "$t/badges"
head -10 "$t/badges"
unzip -p "$out" assets/campus.dat | gzip -dc | cmp dist/index.html -
if grep -q INTERNET "$t/badges";then echo "Unexpected internet permission";exit 1;fi
echo 'PASS exact embedded game, offline manifest'

