#!/bin/sh
# Çalışma ekranını derler (web/src → web/assets/calis.js), sonra siteyi üretir.
cd "$(dirname "$0")/.." && npx --yes esbuild@0.25 web/src/calis.ts --bundle --minify --target=es2020 --charset=utf8 --outfile=web/assets/calis.js && python3 web/build.py
