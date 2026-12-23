# Writes dist/index.html, the page for Serena's phone, and dist/test.html for the pictures. Needs game/node_modules.
set -e
cd "$(dirname "$0")"; mkdir -p dist; base64 -w0 felt-button.glb > felt-button.b64
NODE_PATH=../../game/node_modules npx --yes esbuild@0.27.0 main.js --bundle --minify --format=esm --target=safari15 --loader:.b64=text --outfile=dist/b.js --log-level=warning
python3 - <<'P'
h=open('page.html').read();b=open('dist/b.js').read().replace('</script','<\\/script')
open('dist/index.html','w').write(h.replace('/*BUNDLE*/',b)); open('dist/test.html','w').write(h.replace('/*TEST*/','window.__TEST={room:1}').replace('/*BUNDLE*/',b))
P
