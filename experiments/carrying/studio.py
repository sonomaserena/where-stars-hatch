"""Pictures of Carrying them, outside the game. From the repository root:
  python3 experiments/carrying/studio.py OUT.jpg '[{"who":"bear","clip":"hold","t":0,"yaw":30}, {"who":"fox","hair":"locs","outfit":"star-hoodie","yaw":180}]' [columns] [size]
who, clip and t choose the moment; outfit, hair, skin and colour what she wears; yaw, pitch, zoom and y where you stand.
--files DIR only packs the page's files there, for a server of your own."""
import base64, functools, glob, http.server, io, json, os, re, shutil, subprocess, sys, tempfile, threading
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE+'/../..'); A = ROOT+'/assets'; R = A+'/residents'; V = ROOT+'/asset-foundry/felt-yarn-character/viewer'
def files():
    """what the page asks for, and where the repository keeps it"""
    out = {'body.glb': R+'/light/player-bare.glb', 'scalp.bin': R+'/player-scalp-skin.bin', 'felt-grain.webp': V+'/felt-grain.webp', 'draco_decoder_gltf.js': V+'/draco/draco_decoder_gltf.js', 'draco_decoder_gltf.wasm': V+'/draco/draco_decoder_gltf.wasm', 'clips.json': HERE+'/clips.json'}
    for f in glob.glob(R+'/light/player-hair-*.glb'): out[os.path.basename(f).replace('player-', '')] = f
    for f in glob.glob(R+'/light/player-outfit-*.glb')+glob.glob(R+'/light/player-outfit-*-skin.bin'): out[os.path.basename(f).replace('player-', '')] = f
    for d in ('hatchlings', 'budlings'):
        for f in glob.glob(f'{A}/{d}/*.glb'): out[os.path.basename(f)] = f
    return out
def bundle(out):
    subprocess.run(['npx', '--yes', 'esbuild@0.27.0', HERE+'/main.js', '--bundle', '--minify', '--format=esm', '--define:HOST="web"', f'--outfile={out}/main.js', '--log-level=warning'], check=True, env={**os.environ, 'NODE_PATH': ROOT+'/game/node_modules'})
    shutil.copy(HERE+'/page.html', out+'/index.html')
if __name__ == '__main__':
    if sys.argv[1] == '--files':
        D = sys.argv[2]; os.makedirs(D, exist_ok=True); bundle(D); [shutil.copy(f, D+'/'+n) for n, f in files().items()]; sys.exit()
    from playwright.sync_api import sync_playwright
    from PIL import Image
    out, plan = sys.argv[1], json.loads(sys.argv[2]); cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4; Z = int(sys.argv[4]) if len(sys.argv) > 4 else 480
    D = tempfile.mkdtemp(prefix='carry-'); bundle(D); [os.symlink(f, D+'/'+n) for n, f in files().items()]
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); errs, ims = [], []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': Z, 'height': Z})
        pg.on('pageerror', lambda e: errs.append(str(e)[:900])); pg.on('console', lambda m: errs.append(m.text[:900]) if m.type == 'error' else 0)
        pg.add_init_script('window.__TEST='+json.dumps({'keep': True, 'ratio': 1, 'fibres': int(os.environ.get('FIBRES', 5000)), 'steps': 2})); pg.goto(f'http://127.0.0.1:{s.server_port}/')
        try: pg.wait_for_function('!!window.READY', timeout=45000)
        except Exception: sys.exit('The page never opened:\n'+'\n'.join(errs))
        for v in plan:
            pg.evaluate('o=>STUDIO.go(o)', {k: v[k] for k in ('who', 'outfit', 'hair', 'skin', 'colour') if k in v})
            ims.append(Image.open(io.BytesIO(base64.b64decode(pg.evaluate('o=>STUDIO.shot(o)', {k: x for k, x in v.items() if k not in ('who', 'outfit', 'hair', 'skin', 'colour')}).split(',')[1]))).convert('RGB'))
        b.close()
    shutil.rmtree(D); rows = -(-len(ims)//cols); g = Image.new('RGB', (Z*cols, Z*rows), '#f7efe5'); [g.paste(m, (i % cols*Z, i//cols*Z)) for i, m in enumerate(ims)]; g.save(out, quality=88)
    if errs: sys.exit('The page had errors:\n'+'\n'.join(errs))
