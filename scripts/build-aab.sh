#!/bin/bash
set -euo pipefail

# Build a Google Play-ready signed Android App Bundle (.aab) and optional signed APK
# from this Gradle WebView project using Android SDK build-tools + bundletool.
#
# Required env vars:
#   KEYSTORE_PATH   Path to release keystore (.p12 / .pfx / .jks)
#   KEYSTORE_PASS   Keystore password
#
# Optional env vars:
#   KEY_ALIAS       Key alias (auto-detected from the keystore if omitted)
#   KEY_PASS        Private key password (defaults to KEYSTORE_PASS)
#   VERSION_CODE    Override android:versionCode via Gradle
#   VERSION_NAME    Override android:versionName via Gradle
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

if [[ "${PREBUILT:-false}" != true ]]; then
  ./gradlew --no-daemon assembleRelease bundleRelease
fi
mkdir -p "$(dirname "$AAB_OUT")"
java -jar "$BUNDLETOOL_JAR" validate --bundle="build/outputs/bundle/release/Prison888-release.aab"

rm -f "$AAB_OUT"
jarsigner -verbose -digestalg SHA-256 \
  -keystore "$KEYSTORE_PATH" \
  -storepass:env KEYSTORE_PASS \
  -keypass:env KEY_PASS \
  -signedjar "$AAB_OUT" \
  "build/outputs/bundle/release/Prison888-release.aab" \
  "$KEY_ALIAS"

jarsigner -verify -verbose:summary "$AAB_OUT"
echo "Built & signed AAB: $AAB_OUT ($(wc -c < "$AAB_OUT") bytes)"

# 6. Optional signed universal APK for direct sideloading
if [ -n "$APK_OUT" ]; then
  mkdir -p "$(dirname "$APK_OUT")"
  apksigner sign \
    --ks "$KEYSTORE_PATH" \
    --ks-key-alias "$KEY_ALIAS" \
    --ks-pass env:KEYSTORE_PASS \
    --key-pass env:KEY_PASS \
    --out "$APK_OUT" \
    "build/outputs/apk/release/Prison888-release-unsigned.apk"
  apksigner verify --verbose "$APK_OUT"
  echo "Built & signed APK: $APK_OUT ($(wc -c < "$APK_OUT") bytes)"
fi
