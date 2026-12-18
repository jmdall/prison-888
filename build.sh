#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
./gradlew assembleDebug
out=${APK_OUT:-dist/Prison-888-4.3-beta.apk}
mkdir -p "$(dirname "$out")"
cp build/outputs/apk/debug/Prison888-debug.apk "$out"
