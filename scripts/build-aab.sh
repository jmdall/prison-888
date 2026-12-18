#!/bin/bash
set -euo pipefail

# Build a Google Play-ready signed Android App Bundle (.aab) and optional signed APK
# from this zero-Gradle WebView project using Android SDK build-tools + bundletool.
#
# Required env vars:
#   KEYSTORE_PATH   Path to release keystore (.p12 / .pfx / .jks)
#   KEYSTORE_PASS   Keystore password
#
# Optional env vars:
#   KEY_ALIAS       Key alias (auto-detected from the keystore if omitted)
#   KEY_PASS        Private key password (defaults to KEYSTORE_PASS)
#   VERSION_CODE    Override android:versionCode in a temporary manifest copy
#   VERSION_NAME    Override android:versionName in a temporary manifest copy
#   AAB_OUT         Output .aab path (default: ./dist/Prison-888-Mobile.aab)
#   APK_OUT         Optional output signed .apk path (default: ./dist/Prison-888-Mobile.apk)
#   BUNDLETOOL_JAR  Path to bundletool-all.jar (default: ./bundletool.jar)
#   ANDROID_HOME    Android SDK root (default: ${ANDROID_SDK_ROOT:-/tmp/android})
#   BUILD_TOOLS     Build tools version (default: 35.0.0)
#   COMPILE_SDK     Android platform API level (default: 35)

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/tmp/android}}"
BUILD_TOOLS="${BUILD_TOOLS:-36.0.0}"
COMPILE_SDK="${COMPILE_SDK:-36}"
export PATH="${JAVA_HOME:+$JAVA_HOME/bin:}$SDK/build-tools/$BUILD_TOOLS:$PATH"

JAR="$SDK/platforms/android-$COMPILE_SDK/android.jar"
BUNDLETOOL_JAR="${BUNDLETOOL_JAR:-$ROOT_DIR/bundletool.jar}"
AAB_OUT="${AAB_OUT:-$ROOT_DIR/dist/Prison-888-Mobile.aab}"
APK_OUT="${APK_OUT:-$ROOT_DIR/dist/Prison-888-Mobile.apk}"

if [ -z "${KEYSTORE_PATH:-}" ] || [ ! -f "$KEYSTORE_PATH" ]; then
  echo "ERROR: KEYSTORE_PATH is missing or file does not exist." >&2
  exit 1
fi
if [ -z "${KEYSTORE_PASS:-}" ]; then
  echo "ERROR: KEYSTORE_PASS is required." >&2
  exit 1
fi
if [ ! -f "$JAR" ]; then
  echo "ERROR: Android platform jar not found at $JAR" >&2
  exit 1
fi
if [ ! -f "$BUNDLETOOL_JAR" ]; then
  echo "ERROR: bundletool jar not found at $BUNDLETOOL_JAR" >&2
  exit 1
fi

export KEYSTORE_PASS
export KEY_PASS="${KEY_PASS:-$KEYSTORE_PASS}"

if [ -z "${KEY_ALIAS:-}" ]; then
  KEY_ALIAS="$(LC_ALL=C keytool -list -keystore "$KEYSTORE_PATH" -storepass:env KEYSTORE_PASS \
    | awk -F', ' '/PrivateKeyEntry/{print $1; exit}')"
  if [ -z "$KEY_ALIAS" ]; then
    echo "ERROR: Could not auto-detect PrivateKeyEntry alias in keystore. Set KEY_ALIAS explicitly." >&2
    exit 1
  fi
  echo "Auto-detected keystore alias: $KEY_ALIAS"
fi

OUT="$(mktemp -d)"
trap 'rm -rf "$OUT"' EXIT
mkdir -p "$OUT/java" "$OUT/dex" "$OUT/base" "$OUT/proto_unzip" "$(dirname "$AAB_OUT")"

cp AndroidManifest.xml "$OUT/AndroidManifest.xml"
if [ -n "${VERSION_CODE:-}" ]; then
  python3 - "$OUT/AndroidManifest.xml" "$VERSION_CODE" <<'PY'
import re, sys
p, v = sys.argv[1], sys.argv[2]
txt = open(p, encoding='utf-8').read()
new = re.sub(r'android:versionCode="[^"]+"', f'android:versionCode="{v}"', txt, count=1)
if new == txt and f'android:versionCode="{v}"' not in txt:
    raise SystemExit("Failed to patch versionCode")
open(p, 'w', encoding='utf-8').write(new)
PY
fi
if [ -n "${VERSION_NAME:-}" ]; then
  python3 - "$OUT/AndroidManifest.xml" "$VERSION_NAME" <<'PY'
import re, sys
p, v = sys.argv[1], sys.argv[2]
txt = open(p, encoding='utf-8').read()
new = re.sub(r'android:versionName="[^"]+"', f'android:versionName="{v}"', txt, count=1)
if new == txt and f'android:versionName="{v}"' not in txt:
    raise SystemExit("Failed to patch versionName")
open(p, 'w', encoding='utf-8').write(new)
PY
fi

echo "Manifest header: $(head -n 1 "$OUT/AndroidManifest.xml")"

# 1. Compile Java & DEX (release mode)
javac --release 8 -cp "$JAR" -d "$OUT/java" Game.java Reminders.java ReminderPlan.java
d8 --release --min-api 26 --lib "$JAR" --output "$OUT/dex" "$OUT/java/games/prison888/detours/"*.class

# 2. Compile resources
aapt2 compile --dir res -o "$OUT/res.zip"

# 3. Link resources in proto format for AAB
aapt2 link --proto-format -I "$JAR" --manifest "$OUT/AndroidManifest.xml" -A assets -o "$OUT/base-proto.apk" "$OUT/res.zip"

# 4. Assemble base.zip module structure required by bundletool
unzip -q "$OUT/base-proto.apk" -d "$OUT/proto_unzip"
mkdir -p "$OUT/base/manifest" "$OUT/base/dex"
mv "$OUT/proto_unzip/AndroidManifest.xml" "$OUT/base/manifest/AndroidManifest.xml"
cp "$OUT/dex/classes.dex" "$OUT/base/dex/classes.dex"
for entry in resources.pb res assets; do
  if [ -e "$OUT/proto_unzip/$entry" ]; then
    mv "$OUT/proto_unzip/$entry" "$OUT/base/$entry"
  fi
done
(cd "$OUT/base" && zip -q -r "$OUT/base.zip" .)

# 5. Build, validate, sign, and verify the .aab
java -jar "$BUNDLETOOL_JAR" build-bundle --modules="$OUT/base.zip" --output="$OUT/unsigned.aab"
java -jar "$BUNDLETOOL_JAR" validate --bundle="$OUT/unsigned.aab"

rm -f "$AAB_OUT"
jarsigner -verbose -digestalg SHA-256 \
  -keystore "$KEYSTORE_PATH" \
  -storepass:env KEYSTORE_PASS \
  -keypass:env KEY_PASS \
  -signedjar "$AAB_OUT" \
  "$OUT/unsigned.aab" \
  "$KEY_ALIAS"

jarsigner -verify -verbose:summary "$AAB_OUT"
echo "Built & signed AAB: $AAB_OUT ($(wc -c < "$AAB_OUT") bytes)"

# 6. Optional signed universal APK for direct sideloading
if [ -n "$APK_OUT" ]; then
  mkdir -p "$(dirname "$APK_OUT")"
  aapt2 link -I "$JAR" --manifest "$OUT/AndroidManifest.xml" -A assets -o "$OUT/app-raw.apk" "$OUT/res.zip"
  (cd "$OUT/dex" && zip -q "$OUT/app-raw.apk" classes.dex)
  zipalign -f 4 "$OUT/app-raw.apk" "$OUT/app-aligned.apk"
  apksigner sign \
    --ks "$KEYSTORE_PATH" \
    --ks-key-alias "$KEY_ALIAS" \
    --ks-pass env:KEYSTORE_PASS \
    --key-pass env:KEY_PASS \
    --out "$APK_OUT" \
    "$OUT/app-aligned.apk"
  apksigner verify --verbose "$APK_OUT"
  echo "Built & signed APK: $APK_OUT ($(wc -c < "$APK_OUT") bytes)"
fi
