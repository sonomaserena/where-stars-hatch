"""Photograph a little one in the real game, through the Test room: day, sunset, dusk, night, Look Closer and a nap.

    (cd game && node build.mjs) && python3 asset-foundry/folkcraft-flow/tools/garden.py axolotl

Opens the built game with a pretend garden, so nobody's own garden is touched. The player is hidden and the camera
moved for the picture; everything else is the game as it is. Software rendering, so it says nothing about speed.
Needs Python Playwright with Chromium, and Pillow. Takes about three minutes.
"""
import argparse, functools, http.server, json, pathlib, sys, tempfile, threading
from PIL import Image
from playwright.sync_api import sync_playwright

DIST = pathlib.Path(__file__).resolve().parents[3] / 'game/dist'
CAMERA = """(d, h, a) => { const P = __wsh.parts.player, e = P.entity; if (!P.hid) { P.hid = 1; e.setLocalScale(0, 0, 0); Object.defineProperty(e, 'enabled', { get: () => false, set() {} }); }
  const H = __wsh.game.frame.hatchling, [x, y, z, w] = H.quat, c = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const turn = v => { const t = c([x, y, z], v).map(k => 2 * k), u = c([x, y, z], t); return v.map((k, i) => k + w * t[i] + u[i]); };
  const up = turn([0, 1, 0]), o = turn([Math.sin(a) * d, h + 0.22, Math.cos(a) * d]); __wsh.debugCam = { pos: H.pos.map((k, i) => k + o[i]), target: H.pos.map((k, i) => k + up[i] * 0.28), up }; }"""

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def main():
    a = argparse.ArgumentParser(); a.add_argument('family'); a.add_argument('--age', default='hatchling'); a.add_argument('--colours', default='water,fire', help='the two elements: fire, earth, air, water'); a.add_argument('--out')
    o = a.parse_args(); A, B = o.colours.split(','); base = dict(family=o.family, age=o.age, coatA=A, coatB=B, season='summer')
    if not (DIST / 'index.html').exists(): sys.exit('Build the game first: cd game && node build.mjs')
    far = 1.9 if o.age == 'hatchling' else 2.4
    shots = [({**base, 'light': l}, 7, (far, .35, .6)) for l in ('afternoon', 'sunset', 'dusk', 'night')] + [({**base, 'light': 'afternoon', 'place': 'closer'}, 9, None), ({**base, 'light': 'night', 'place': 'closer'}, 9, None), ({**base, 'light': 'dusk', 'evening': 'pause', 'arrive': 'doorstep'}, 3, (far, .35, .6))]
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(DIST))); threading.Thread(target=srv.serve_forever, daemon=True).start()
    pic = Image.new('RGB', (4 * 300, 2 * 430), (245, 231, 218)); bad = []
    with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for i, (choices, wait, cam) in enumerate(shots):
            c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1.5, is_mobile=True, has_touch=True); pg = c.new_page(); pg.on('pageerror', lambda e: bad.append(str(e)))
            pg.add_init_script("sessionStorage.setItem('wsh-testroom', %s)" % json.dumps(json.dumps(choices)))
            pg.goto(f'http://localhost:{srv.server_port}/index.html', timeout=120000); pg.wait_for_function('window.__wsh?.parts?.creature && __wsh.game', timeout=240000); pg.wait_for_timeout(wait * 1000)
            if cam: pg.evaluate(f'void ({CAMERA})({cam[0]}, {cam[1]}, {cam[2]})'); pg.wait_for_timeout(1500)
            f = f'{tmp}/{i}.png'; pg.screenshot(path=f, timeout=120000); im = Image.open(f).convert('RGB'); y = 200 if cam else 30
            pic.paste(im.crop((0, y, im.width, y + round(im.width * 43 / 30))).resize((300, 430), Image.LANCZOS), ((i % 4) * 300, (i // 4) * 430)); c.close()
        b.close()
    out = o.out or f'/tmp/{o.family}-{o.age}-garden.jpg'; pic.save(out, quality=90); print(out)
    if bad: sys.exit('Page errors: ' + '; '.join(bad))

main()
