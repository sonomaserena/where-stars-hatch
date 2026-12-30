"""Pictures of the player in an outfit, outside the game. From the repository root:
  python3 experiments/player-outfits/studio.py OUT.jpg '[[{"outfit":"star-sweater","hair":"bob","clip":"Idle","at":0.5},{"yaw":-35,"zoom":1.9,"y":0.6}], ...]' [columns] [outfit files, with any -skin.bin, to use instead of the packed ones]
"plain": true draws skin in one grey with no felt or wool, to judge a join by its shape."""
import base64, functools, glob, re, http.server, io, json, os, shutil, subprocess, sys, tempfile, threading
from playwright.sync_api import sync_playwright
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../..'); R = ROOT + '/assets/residents'; V = ROOT + '/asset-foundry/felt-yarn-character/viewer'; out, plan = sys.argv[1], json.loads(sys.argv[2]); cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
D = tempfile.mkdtemp(prefix='outfit-')
for a, b in (('light/player-bare.glb', 'body.glb'), ('player-scalp-skin.bin', 'scalp.bin'), *((f'light/player-hair-{s}.glb', s + '.glb') for s in ('bob', 'straight', 'waves', 'braids', 'locs', 'buns', 'crop', 'shaved', 'curls'))): shutil.copy(f'{R}/{a}', f'{D}/{b}')
for f in (sys.argv[4:] or glob.glob(R + '/light/player-outfit-*.glb') + glob.glob(R + '/light/player-outfit-*-skin.bin')): shutil.copy(f, D + '/' + re.sub('^player-outfit-', '', os.path.basename(f)))
[shutil.copy(f'{V}/{f}', D) for f in ('felt-grain.webp', 'draco/draco_decoder_gltf.js', 'draco/draco_decoder_gltf.wasm')]
open(D + '/index.html', 'w').write('<!DOCTYPE html><meta charset="utf-8"><link rel="icon" href="data:,"><style>html,body{margin:0;overflow:hidden}canvas{display:block}</style><canvas id="c"></canvas><script type="module" src="b.js"></script>')
subprocess.run(['npx', '--yes', 'esbuild@0.27.0', HERE + '/studio.js', '--bundle', '--minify', '--format=esm', f'--outfile={D}/b.js', '--log-level=warning'], check=True, env={**os.environ, 'NODE_PATH': ROOT + '/game/node_modules'})
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); errs, ims, was = [], [], None
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/opt/pw-browsers/chromium'), args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 640, 'height': 640})
    pg.on('pageerror', lambda e: errs.append(str(e)[:900])); pg.on('console', lambda m: errs.append(m.text[:900]) if m.type == 'error' else 0); pg.goto(f'http://127.0.0.1:{s.server_port}/')
    try: pg.wait_for_function('!!window.STUDIO', timeout=120000)
    except Exception: sys.exit('The page never opened:\n' + '\n'.join(errs))
    for who, view in plan:
        if isinstance(who, str): im = Image.open(who).convert('RGB'); ims.append(im.crop(view).resize((640, 640), 3) if view else im.resize((640, 640), 3)); continue
        if who != was: pg.evaluate('o=>STUDIO.wear(o)', who); was = who
        ims.append(Image.open(io.BytesIO(base64.b64decode(pg.evaluate('o=>STUDIO.shot(o)', view).split(',')[1]))).convert('RGB'))
    b.close()
shutil.rmtree(D); rows = -(-len(ims) // cols); g = Image.new('RGB', (640 * cols, 640 * rows), '#f7efe5'); [g.paste(m, (i % cols * 640, i // cols * 640)) for i, m in enumerate(ims)]; g.save(out, quality=90)
if errs: sys.exit('The page had errors:\n' + '\n'.join(errs))
