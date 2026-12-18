#!/bin/bash
# Keep the Play app and its private storage untouched on testers' devices.
set -euo pipefail
cd "$(dirname "$0")/.."
exec bash build.sh
