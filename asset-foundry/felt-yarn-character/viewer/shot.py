"""Pictures of a character from their test page. python3 shot.py CHARACTER.json OUT_FOLDER   ->   look.jpg, near.jpg, blink.jpg
Needs playwright, and PlayCanvas 2.24.2 on disk so the page doesn't need the internet: npm i playcanvas@2.24.2 in the folder PC names (default game/)."""
import base64, functools, http.server, io, json, os, sys, tempfile, threading
from playwright.sync_api import sync_playwright
from PIL import Image
from assemble import assemble, ROOT
PC = os.environ.get('PC', ROOT + '/game') + '/node_modules/playcanvas/build/'
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve(folder): s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=folder)); threading.Thread(target=s.serve_forever, daemon=True).start(); return f'http://127.0.0.1:{s.server_port}/index.html'
def open_page(p, url, w, h, test=True, engine='playcanvas.min.mjs'):
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': w, 'height': h}); pg.errs = []
    pg.on('console', lambda m: (pg.errs.append(m.text), print(m.type, m.text[:900])) if m.type in ('error', 'warning') and 'GPU stall' not in m.text and 'swiftshader' not in m.text.lower() else 0); pg.on('pageerror', lambda e: (pg.errs.append(str(e)), print('ERR', str(e)[:900])))
    pg.route('**/cdn.jsdelivr.net/**', lambda r: r.fulfill(path=PC + engine, content_type='text/javascript')); pg.goto(url + ('?test' if test else '')); pg.wait_for_function('window.STUDIO?.ready', timeout=90000); return b, pg
def shots(url, jobs, w=800, h=800):
    r = []
    with sync_playwright() as p:
        b, pg = open_page(p, url, w, h)
        for t, o in jobs: d = pg.evaluate("async([c,t,o])=>{await STUDIO.pose(c,t,o);await STUDIO.pose(c,t,o);return document.getElementById('c').toDataURL('image/png')}", ['Idle', t, o]); r.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'))
        b.close()
    return r
V = lambda yaw, zoom=1, y=None: (0, {'view': {'yaw': yaw, **({'zoom': zoom, 'y': y} if y else {})}})
AROUND = [V(0), V(-90), V(180), V(9, 2.3, 1.42), V(17, 2.3, .75), V(137, 2, 1.45)]
CLOSE = [V(22, 4.2, 1.38), V(-8, 4.2, 1.72), V(14, 4.2, .80), V(150, 3.2, 1.62)]
BLINK = [(0, {'view': {'yaw': 10, 'zoom': 3.2, 'y': 1.42}, 'blink': b, 'peek': k}) for b, k in ((0, 0), (.5, 0), (1, 0), (1, 1))]
def grid(im, n): w, h = im[0].size; s = Image.new('RGB', (w * n, h * -(-len(im) // n))); [s.paste(m, (w * (i % n), h * (i // n))) for i, m in enumerate(im)]; return s
def pictures(cfg, out, url=None):
    c = json.load(open(cfg)); url = url or serve(assemble(cfg, tempfile.mkdtemp())); os.makedirs(out, exist_ok=True); art = [Image.open(os.path.join(ROOT, a)).convert('RGB').resize((800, 800), 3) for a in c.get('art', [])]
    grid(art + shots(url, AROUND), 3).save(out + '/look.jpg', quality=90); grid(shots(url, CLOSE, 1000, 1000), 2).save(out + '/near.jpg', quality=92); grid(shots(url, BLINK, 700, 600), 2).save(out + '/blink.jpg', quality=92)
if __name__ == '__main__': pictures(sys.argv[1], sys.argv[2])
