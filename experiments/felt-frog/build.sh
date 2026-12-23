# Writes dist/index.html, the page for Serena's phone, and dist/test.html for the pictures. Needs game/node_modules.
set -e
cd "$(dirname "$0")"; mkdir -p dist; for f in felt-frog felt-frog-first; do base64 -w0 $f.glb > $f.b64; done
NODE_PATH=../../game/node_modules ../../game/node_modules/.bin/esbuild main.js --bundle --minify --format=esm --target=safari15 --loader:.b64=text --outfile=dist/b.js --log-level=warning
python3 - <<'P'
h=open('page.html').read();b=open('dist/b.js').read().replace('</script','<\\/script')
open('dist/index.html','w').write(h.replace('/*BUNDLE*/',b)); open('dist/test.html','w').write(h.replace('/*TEST*/','window.__TEST={}').replace('/*BUNDLE*/',b))
P
