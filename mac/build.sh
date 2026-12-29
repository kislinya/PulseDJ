#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
stage="$(mktemp -d)"
cp mac/{package.json,main.cjs} index.html app.js style.css parts.js yaml.js yaml-LICENSE.txt A.wav B.wav "$stage/"
for f in controller.js routing.js locale.js; do if [[ -f $f ]]; then cp "$f" "$stage/"; fi; done
npx --yes @electron/packager@20.3.1 "$stage" PulseDJ --platform=darwin --arch=arm64,x64 --electron-version=45.8.2 --app-bundle-id=com.kislinya.pulsedj --out=dist --overwrite --no-prune
for arch in arm64 x64; do
  bundle="dist/PulseDJ-darwin-$arch/PulseDJ.app"
  plutil -replace NSMicrophoneUsageDescription -string "Show audio device names in Settings. Audio is not recorded." "$bundle/Contents/Info.plist"
  codesign --force --deep --sign - "$bundle"
  codesign --verify --deep --strict "$bundle"
  if [[ "$arch" == "$(uname -m)" ]]; then "$bundle/Contents/MacOS/PulseDJ" --smoke-test; fi
  ditto -c -k --sequesterRsrc --keepParent "$bundle" "dist/PulseDJ-2.7-macOS-$arch.zip"
done
