#!/bin/bash
# The room supplies PBR textures and Starpost. Relative paths retain guest prefixes.
set -eu
cd "$(dirname "$0")"
export NODE_PATH=${NODE_PATH:-../../../game/node_modules}
out=../dist/moon-garden
mkdir -p "$out"
"$NODE_PATH/.bin/esbuild" main.js --bundle --target=safari15.4 --format=esm --minify --outfile="$out/garden.js"
cp page.html "$out/index.html"
cp exterior.bin "$out/"
