#!/bin/bash
set -eu
cd "$(dirname "$0")"
export NODE_PATH=${NODE_PATH:-../../../game/node_modules}
"$NODE_PATH/.bin/esbuild" check.mjs --bundle --platform=node --format=esm --outfile=dist/check.mjs
node dist/check.mjs
