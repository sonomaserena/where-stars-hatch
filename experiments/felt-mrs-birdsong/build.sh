set -e
cd "$(dirname "$0")"; mkdir -p dist; base64 -w0 felt-mrs-birdsong.glb > felt-mrs-birdsong.b64
npx --yes esbuild@0.27.0 main.js --bundle --minify --format=esm --target=safari15 --loader:.b64=text --outfile=dist/b.js --log-level=warning
python3 - <<'P'
h=open('page.html').read();b=open('dist/b.js').read().replace('</script','<\\/script')
open('dist/index.html','w').write(h.replace('/*BUNDLE*/',b)); open('dist/test.html','w').write(h.replace('/*TEST*/','window.__TEST={}').replace('/*BUNDLE*/',b))
P
