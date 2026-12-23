"""Pictures of a finished person in felt, playing their own movements, with their rod and a bench. From the repository root, after make.py --act and skin.py --fit:
  python3 experiments/resident-rigs/scene.py experiments/felt-angler/angler.json assets/angler/props/CH-01-rod-and-line-r01.glb SHOTS.json OUT.jpg [columns] [pixels]
SHOTS.json is a list. Each is a picture file, cropped if you like: {"art": "path", "box": [left, top, right, bottom]}, or a moment: {"clip": "Fish", "t": 1, "yaw": 30, "rod": true, "bench": true}."""
import base64, functools, http.server, io, json, os, shutil, subprocess, sys, tempfile, threading
from playwright.sync_api import sync_playwright
from PIL import Image
from scipy.spatial.transform import Rotation as Rot
import rig
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../..'); VIEW = ROOT + '/asset-foundry/felt-yarn-character/viewer'
cfg, prop, shots, out = sys.argv[1:5]; cols = int(sys.argv[5]) if len(sys.argv) > 5 else 3; S = int(sys.argv[6]) if len(sys.argv) > 6 else 760; C = json.load(open(cfg)); n = C['file']; model = os.environ.get('MODEL', f"{ROOT}/{C['out']}/{n}-finished.glb")
r, _ = rig.fit(json.load(open(f'{HERE}/{n}.json')), log=lambda *a: 0); D = tempfile.mkdtemp(prefix='scene-')
for a, b in ((model, 'person.glb'), (prop, 'rod.glb'), (VIEW + '/felt-grain.webp', ''), (VIEW + '/draco/draco_decoder_gltf.js', ''), (VIEW + '/draco/draco_decoder_gltf.wasm', '')): shutil.copy(a, os.path.join(D, b))
json.dump({'tone': C['skin']['tone'], 'armsIn': C.get('armsIn', 0), 'plain': C['skin'].get('plain', False), 'blush': C.get('blush', []), 'looks': C.get('looks', {}), 'up': r.bind['Grip.R'].inv().apply([0, 0, 1]).tolist(), 'grip': .17}, open(D + '/person.json', 'w'))
open(D + '/index.html', 'w').write('<!DOCTYPE html><meta charset="utf-8"><style>html,body{margin:0;overflow:hidden}canvas{display:block}</style><canvas id="c"></canvas><script type="module" src="b.js"></script>')
subprocess.run(['npx', '--yes', 'esbuild@0.27.0', HERE + '/scene.js', '--bundle', '--minify', '--format=esm', '--target=safari15.4', '--supported:top-level-await=true', f'--outfile={D}/b.js', '--log-level=warning'], check=True, env={**os.environ, 'NODE_PATH': ROOT + '/game/node_modules'})
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); errs = []; pics = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': S, 'height': S}); pg.on('pageerror', lambda e: errs.append(str(e)[:900])); pg.on('console', lambda m: errs.append(m.text[:900]) if m.type == 'error' else 0); pg.goto(f'http://127.0.0.1:{s.server_port}/')
    try: pg.wait_for_function('!!window.SCENE', timeout=60000)
    except Exception: sys.exit('The page never opened:\n' + '\n'.join(errs))
    for o in json.load(open(shots)):
        if 'art' in o: im = Image.open(os.path.join(ROOT, o['art'])).convert('RGB'); im = im.crop(o['box']) if 'box' in o else im; k = min(S / im.width, S / im.height); im = im.resize((round(im.width * k), round(im.height * k)), 3); q = Image.new('RGB', (S, S), im.getpixel((2, 2))); q.paste(im, ((S - im.width) // 2, (S - im.height) // 2)); pics.append(q)
        else: pics.append(Image.open(io.BytesIO(base64.b64decode(pg.evaluate('o=>SCENE.shot(o)', o).split(',')[1]))).convert('RGB'))
    print(pg.evaluate('SCENE.clips')); b.close()
g = Image.new('RGB', (S * cols, S * -(-len(pics) // cols)), '#f7efe5'); [g.paste(m, (i % cols * S, i // cols * S)) for i, m in enumerate(pics)]; g.save(out, quality=90); shutil.rmtree(D); print(out, g.size, '\n'.join(errs))
