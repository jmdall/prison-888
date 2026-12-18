#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
sdk="${ANDROID_HOME:-/tmp/android}"
jdk="${JAVA_HOME:-/tmp/jdk21}"
export PATH="$jdk/bin:$sdk/build-tools/36.0.0:$PATH"
jar="$sdk/platforms/android-36/android.jar"
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
mkdir -p "$out/java" "$out/dex"
aapt2 compile --dir res -o "$out/res.zip"
aapt2 link -I "$jar" --manifest AndroidManifest.xml -A assets -o "$out/app.apk" "$out/res.zip"
javac --release 8 -cp "$jar" -d "$out/java" Game.java Reminders.java ReminderPlan.java
d8 --min-api 26 --lib "$jar" --output "$out/dex" "$out/java/games/prison888/detours/"*.class
(cd "$out/dex" && zip -q "$out/app.apk" classes.dex)
zipalign -f 4 "$out/app.apk" "$out/aligned.apk"
key="${DEBUG_KEY:-$out/test.jks}"
pass="${DEBUG_KEY_PASS:-android}"
if [ ! -f "$key" ]; then
 keytool -genkeypair -keystore "$key" -storepass "$pass" -keypass "$pass" -alias debug -keyalg RSA -keysize 2048 -validity 3650 -dname "CN=Prison 888 Test"
fi
apksigner sign --ks "$key" --ks-pass "pass:$pass" --out "$out/game.apk" "$out/aligned.apk"
apksigner verify --verbose "$out/game.apk"
cp "$out/game.apk" "${APK_OUT:-../Prison-888-Mobile.apk}"
