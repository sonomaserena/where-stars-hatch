"""Stills of the PlayCanvas viewer beside her sheet. The CDN is answered from a local copy of the same version (npm i playcanvas@2.24.2 in PC)."""
import os, io, sys, json, threading, functools, http.server
from playwright.sync_api import sync_playwright
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); PC = os.environ.get('PC', '/home/claude/work/pc') + '/node_modules/playcanvas/build/'; ART = HERE + '/../../../concept-art/characters/turnarounds/CH-02-mrs-birdsong-%s.png'
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=HERE)); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/index.html'
def open_page(p, w, h, test=True, engine='playcanvas.min.mjs'):
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': w, 'height': h}); pg.errs = []
    pg.on('console', lambda m: (pg.errs.append(m.text), print(m.type, m.text[:900])) if m.type in ('error', 'warning') and 'GPU stall' not in m.text and 'swiftshader' not in m.text.lower() else 0); pg.on('pageerror', lambda e: (pg.errs.append(str(e)), print('ERR', str(e)[:900])))
    pg.route('**/cdn.jsdelivr.net/**', lambda r: r.fulfill(path=PC + engine, content_type='text/javascript')); pg.goto(URL + ('?test' if test else '')); pg.wait_for_function('window.STUDIO?.ready', timeout=180000); return b, pg
def shots(jobs, w=800, h=800, setup=None, **k):
    r = []
    with sync_playwright() as p:
        b, pg = open_page(p, w, h, **k); 
        if setup: pg.evaluate(setup)
        for clip, t, o in jobs: d = pg.evaluate("async([c,t,o])=>{await STUDIO.pose(c,t,o);await STUDIO.pose(c,t,o);return document.getElementById('c').toDataURL('image/png')}", [clip, t, o]); import base64; r.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'))
        b.close()
    return r
SET = [('Idle', 0, {'view': {'yaw': a}}) for a in (0, -90, 180)] + [('Idle', 0, {'view': {'yaw': 9, 'zoom': 2.3, 'y': 1.42}}), ('Idle', 0, {'view': {'yaw': 17, 'zoom': 2.3, 'y': .75}}), ('Idle', 0, {'view': {'yaw': 137, 'zoom': 2, 'y': 1.45}})]
def round_(out, **k):
    im = shots(SET, **k); s = Image.new('RGB', (2400, 2400))
    for i, n in enumerate(('front', 'side', 'back')): s.paste(Image.open(ART % n).convert('RGB').resize((800, 800), 3), (800 * i, 0))
    for i, m in enumerate(im): s.paste(m, (800 * (i % 3), 800 + 800 * (i // 3)))
    s.save(out, quality=90)
if __name__ == '__main__': round_(sys.argv[1] if len(sys.argv) > 1 else HERE + '/round.jpg')
