#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Rebuilds the Swiss Ephemeris WebAssembly engine from its source and compares it with the file the app ships.
#   rebuild_engine.sh <work folder>          needs python3, tar and Emscripten 4.0.14 (emcc) on the PATH
# Source: sweph-wasm v2.6.9 (github.com/ptprashanttripathi/sweph-wasm), which pins the Swiss Ephemeris C source
# (github.com/aloistr/swisseph) at commit fa78b5065810fa9077e96475e33decb8f3ecd61c. Both are AGPL-3.0.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd); SHIPPED="$HERE/../../../kundali/assets/v2/vendor/wasm/swisseph.wasm"
WORK=${1:?work folder}; SWEPH=fa78b5065810fa9077e96475e33decb8f3ecd61c
mkdir -p "$WORK"; cd "$WORK"
# KEPT=1 builds from the copy in this repository; otherwise the source comes from the two projects on GitHub.
if [ "${KEPT:-}" = 1 ]; then tar xJf "$HERE/../third-party/engine-source.tar.xz"; cd sweph-wasm
else
  [ -d sweph-wasm ] || git clone -q --branch v2.6.9 https://github.com/ptprashanttripathi/sweph-wasm.git
  cd sweph-wasm
  git -c submodule.swisseph.url=https://github.com/aloistr/swisseph.git submodule update -q --init swisseph
  test "$(git -C swisseph rev-parse HEAD)" = "$SWEPH"
fi
emcc --version | head -1
python3 -m build_tool -e prod
sha256sum src/wasm/swisseph.wasm "$SHIPPED"
if cmp -s src/wasm/swisseph.wasm "$SHIPPED"; then echo "SAME: the rebuilt engine is byte for byte the one the app ships"; else echo "DIFFERENT bytes (another compiler version gives another file)"; exit 3; fi
