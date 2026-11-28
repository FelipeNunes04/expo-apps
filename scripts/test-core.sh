#!/usr/bin/env sh
# Compiles the Foundation-only Swift core with its tests and runs them on macOS.
set -e
cd "$(dirname "$0")/.."
OUT="${TMPDIR:-/tmp}/hydration-core-tests"
CORE=modules/hydration-core/ios/Core
xcrun swiftc -O "$CORE/Models.swift" "$CORE/Store.swift" "$CORE/Hydration.swift" "$CORE/ReminderPlanner.swift" \
  modules/hydration-core/ios-tests/bridging.swift modules/hydration-core/ios-tests/main.swift -o "$OUT"
"$OUT"
