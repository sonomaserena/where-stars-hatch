"""Gives a finished character the hatchlings' felt skin and sewn face, the look Serena accepted on Mrs. Birdsong. From the repository root:

  python3 asset-foundry/felt-yarn-character/scripts/skin.py CHARACTER.json          works out their skin and writes assets/residents/NAME-skin.bin
  python3 asset-foundry/felt-yarn-character/scripts/skin.py CHARACTER.json --look OUT.jpg   the same pictures, nothing written to assets/
  python3 asset-foundry/felt-yarn-character/scripts/skin.py CHARACTER.json --prove  works it out again and compares it with what's there

  python3 asset-foundry/felt-yarn-character/scripts/skin.py CHARACTER.json --fit    finds the tone that makes their forehead match "tone": {"skin": ...} on screen, and saves it

Run it after make.py --act: that's what makes the smile a piece of its own. "skin" in the character file holds "tone", which --fit
writes, "plain": true for a head with a face painted on it, and "at": [x, y], the clear patch of face --fit measures.
Needs npm ci in game/, and playwright and pillow. --model FILE.glb uses another model."""
import base64, functools, hashlib, http.server, io, json, os, shutil, subprocess, sys, tempfile, threading
from playwright.sync_api import sync_playwright
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); VIEW = HERE + '/../viewer'; ROOT = os.path.abspath(HERE + '/../../..'); args = sys.argv[2:]; opt = lambda k: args[args.index(k) + 1] if k in args else None
if len(sys.argv) < 2: sys.exit(__doc__)
C = json.load(open(sys.argv[1])); n = C['file']; model = opt('--model') or f'{ROOT}/assets/residents/{n}.glb'; out = f'{ROOT}/assets/residents/{n}-skin.bin'; K = C.setdefault('skin', {}); want = C.get('tone', {}).get('skin'); tone = K.get('tone')
if '--fit' in args:
    if 'locked' in C: sys.exit(f"{C['name']} is locked. {C['locked']}")
    if not want: sys.exit('No "tone": {"skin": [r, g, b]} from the sheet to aim for')
    tone = tone or [x / 255 for x in want]
if not tone: sys.exit('No "tone" in "skin" yet. Run this with --fit first')
if not all(0 <= x <= 1 for x in tone): sys.exit('The tone goes from 0 to 1, not 0 to 255')
if not os.path.exists(model): sys.exit(f'{model} is missing. Run make.py CHARACTER.json --act first')
D = tempfile.mkdtemp(prefix='skin-')
for a, b in ((model, 'person.glb'), (f'{ROOT}/assets/hatchlings/hatchling-axolotl-felt.glb', 'axolotl.glb'), (VIEW + '/felt-grain.webp', ''), (VIEW + '/draco/draco_decoder_gltf.js', ''), (VIEW + '/draco/draco_decoder_gltf.wasm', '')): shutil.copy(a, os.path.join(D, b))
person = lambda: json.dump({'tone': tone, 'armsIn': C.get('armsIn', 0), 'plain': K.get('plain', False), 'blush': C.get('blush', []), **({'looks': C['looks']} if 'looks' in C else {})}, open(D + '/person.json', 'w')); person(); open(D + '/index.html', 'w').write('<!DOCTYPE html><meta charset="utf-8"><link rel="icon" href="data:,"><style>html,body{margin:0;overflow:hidden}canvas{display:block}</style><canvas id="c"></canvas><script type="module" src="b.js"></script>')
subprocess.run(['npx', '--yes', 'esbuild@0.27.0', VIEW + '/skin.js', '--bundle', '--minify', '--format=esm', '--target=safari15.4', '--supported:top-level-await=true', f'--outfile={D}/b.js', '--log-level=warning'], check=True, env={**os.environ, 'NODE_PATH': ROOT + '/game/node_modules'})
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 640, 'height': 640})
    def visit():
        pg.goto(f'http://127.0.0.1:{s.server_port}/')
        try: pg.wait_for_function('!!window.PERSON', timeout=120000)
        except Exception: sys.exit('The page never opened:\n' + '\n'.join(errs))
    shot = lambda **o: Image.open(io.BytesIO(base64.b64decode(pg.evaluate('o=>PERSON.shot(o)', o).split(',')[1]))).convert('RGB')
    pg.on('pageerror', lambda e: errs.append(str(e)[:900])); pg.on('console', lambda m: errs.append(m.text[:900]) if m.type == 'error' else 0); visit()
    if '--fit' in args:
        at = K.get('at') or [0, C['face']['eye'][1] + .10]; lin = lambda x: x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4; back = lambda x: x * 12.92 if x <= .0031308 else 1.055 * x ** (1 / 2.4) - .055
        for turn in range(6):
            patch = shot(zoom=4.5, pitch=0, x=at[0], y=at[1]).crop((260, 260, 380, 380)).split(); got = [sorted(c.tobytes())[7200] for c in patch]; print(f'round {turn + 1}: asked for {want}, got {got}, tone {[round(x, 3) for x in tone]}')
            if max(abs(a - b) for a, b in zip(want, got)) <= 3 or turn == 5: break
            tone = [min(1, max(.02, back(lin(t) * lin(max(1, a) / 255) / lin(max(1, g) / 255)))) for t, a, g in zip(tone, want, got)]; person(); visit()
        F = json.load(open(sys.argv[1])); F['skin'] = {**F.get('skin', {}), 'tone': [round(x, 3) for x in tone]}; json.dump(F, open(sys.argv[1], 'w'), indent=2, ensure_ascii=False); tone = F['skin']['tone']; person(); visit()
    data = base64.b64decode(pg.evaluate("()=>{let s='';for(let i=0;i<BAKED.length;i+=8192)s+=String.fromCharCode(...BAKED.subarray(i,i+8192));return btoa(s)}")); has = pg.evaluate('PERSON.has')
    if len(has) < 3: print('NOT SEWN: no', ' or '.join(x for x in ('Eye.L', 'Eye.R', 'Smile') if x not in has), 'as a piece of its own. Give the character a "face", then run make.py --act')
    if opt('--look'):
        art = [Image.open(os.path.join(ROOT, a)).convert('RGB').resize((640, 640), 3) for a in C.get('art', [])[:1]] or [Image.new('RGB', (640, 640), '#f7efe5')]; close = dict(zoom=2.6, y=1.42)
        im = art + [shot(shown='was'), shot(), shot(yaw=150)] + [shot(shown='was', **close), shot(**close), shot(yaw=38, **close), shot(shown='axolotl', zoom=1.7, y=1.35)] + [shot(zoom=5, y=1.42, x=.1), shot(blink=1, **close), shot(face='laugh', **close), shot(zoom=4, y=.72, x=.3)]
        g = Image.new('RGB', (2560, 1920)); [g.paste(m, (i % 4 * 640, i // 4 * 640)) for i, m in enumerate(im)]; g.save(opt('--look'), quality=90)
    b.close()
shutil.rmtree(D)
if errs: print('\n'.join(errs)); sys.exit('The page had errors, so nothing was written')
sha = hashlib.sha256(data).hexdigest()
if '--prove' in args: same = os.path.exists(out) and open(out, 'rb').read() == data; print('byte for byte the same' if same else 'DIFFERENT', sha); sys.exit(0 if same else 1)
if not opt('--look'): open(out, 'wb').write(data); print(os.path.relpath(out, ROOT), len(data), sha)
