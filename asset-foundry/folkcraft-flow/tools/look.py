"""Put a little one beside its approved art: same angle, same size, one picture.

    python3 asset-foundry/folkcraft-flow/tools/look.py fox
    python3 asset-foundry/folkcraft-flow/tools/look.py bunny --stage budling --out /tmp/bunny.jpg
    python3 asset-foundry/folkcraft-flow/tools/look.py axolotl --set moods|colours|light
    python3 asset-foundry/folkcraft-flow/tools/look.py bunny --clip design/animation-references/bunny-hatchling-motion-reference.mp4 --at 1,10,12.5,24

Needs `npm ci` in game/, Python Playwright with Chromium, Pillow, numpy and scipy. --clip also needs ffmpeg.
Software rendering: good for judging the look, no use for judging speed.
"""
import argparse, base64, functools, http.server, io, json, math, pathlib, subprocess, tempfile, threading
import numpy as np
from PIL import Image
from scipy import ndimage
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parents[2]; N = 480
# where the four turned views stand on the house turnaround sheets, as fractions of the sheet
VIEWS = {'front': (.06, .05, .26, .415), 'three-quarter': (.28, .05, .49, .415), 'side': (.51, .05, .71, .415), 'back': (.75, .05, .95, .415)}
YAW = {'front': 0, 'three-quarter': math.pi / 4, 'side': math.pi / 2, 'back': math.pi}
PEACH, SAGE, BUTTER, LAV = '#ff9f86', '#98cc86', '#ffd866', '#ad94ea'

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def render(jobs, family, stage):
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run([str(ROOT / 'game/node_modules/.bin/esbuild'), str(HERE / 'stage.js'), '--bundle', '--format=esm', f'--outfile={tmp}/stage.js', '--log-level=error'], check=True, cwd=ROOT / 'game')
        pathlib.Path(tmp, 'index.html').write_text('<body style="margin:0"><canvas id="c"></canvas><script type="module" src="stage.js"></script>')
        srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=tmp)); threading.Thread(target=srv.serve_forever, daemon=True).start()
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
            pg = b.new_page(viewport={'width': 700, 'height': 700}); bad = []
            pg.on('pageerror', lambda e: bad.append(str(e)))
            pg.goto(f'http://localhost:{srv.server_port}/'); pg.wait_for_function('window.READY', timeout=60000)
            spec = pg.evaluate('([f, s]) => specOf(f, s)', [family, stage])
            b64 = base64.b64encode((ROOT / 'assets' / (stage + 's') / spec['file']).read_bytes()).decode()
            out = [Image.open(io.BytesIO(base64.b64decode(pg.evaluate('o => shot(o)', {'b64': b64, 'family': family, 'stage': stage, **j}).split(',')[1]))).convert('RGB') for j in jobs]
            b.close(); srv.shutdown()
        if bad: raise SystemExit('The page had errors: ' + '; '.join(bad))
        return out

def fitted(im, cut=None):
    """Find the figure and scale it to fill a square, so both versions are judged at one size. Captions, corner
    ornaments and paper grain are left out by keeping only the biggest shape that isn't background."""
    a = np.asarray(im.convert('RGB')).astype(int); bg = np.median(np.concatenate([a[:6].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)]), axis=0)
    mask = cut if cut is not None else ndimage.binary_opening(np.abs(a - bg).max(2) > 20, iterations=2)
    lab, n = ndimage.label(mask)
    if n: big = 1 + int(np.argmax(ndimage.sum(mask, lab, range(1, n + 1)))); y, x = ndimage.find_objects(lab)[big - 1]
    else: y, x = slice(0, a.shape[0]), slice(0, a.shape[1])
    m = im.convert('RGB').crop((x.start, y.start, x.stop, y.stop)); k = (N - 40) / max(m.size); m = m.resize((round(m.width * k), round(m.height * k)), Image.LANCZOS)
    o = Image.new('RGB', (N, N), tuple(int(v) for v in bg)); o.paste(m, ((N - m.width) // 2, N - 20 - m.height)); return o

def turned(family, stage):
    """The game's own four views. Drawn on two backdrops, because whatever doesn't change between them is the figure."""
    jobs = [{'yaw': YAW[v]} for v in VIEWS]; got = render(jobs + [{**j, 'back': '#3a5aa8'} for j in jobs], family, stage)
    return [fitted(p, np.abs(np.asarray(p).astype(int) - np.asarray(q).astype(int)).max(2) < 12) for p, q in zip(got[:4], got[4:])]

def stills(clip, at):
    """Stills from a Workshop clip, trimmed like everything else."""
    return [fitted(Image.open(io.BytesIO(subprocess.run(['ffmpeg', '-v', 'error', '-ss', t, '-i', clip, '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-'], check=True, capture_output=True).stdout))) for t in at.split(',')[:4]]

def target_of(family, stage):
    for e in json.loads((ROOT / 'design/looks.json').read_text())['looks']:
        if e['id'] == f'{family}-{stage}': return ROOT / e['target']
    raise SystemExit(f'design/looks.json has no {family}-{stage}: add its approved art first.')

def main():
    a = argparse.ArgumentParser(); a.add_argument('family'); a.add_argument('--stage', default='hatchling'); a.add_argument('--set', default='sheet', choices=['sheet', 'moods', 'colours', 'light']); a.add_argument('--out'); a.add_argument('--clip'); a.add_argument('--at', default='1,2,3,4')
    o = a.parse_args(); rows = []
    if o.clip: rows = [stills(o.clip, o.at), turned(o.family, o.stage)]
    elif o.set == 'sheet':
        sheet = Image.open(target_of(o.family, o.stage)).convert('RGB'); W, H = sheet.size
        rows = [[fitted(sheet.crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))) for x0, y0, x1, y1 in VIEWS.values()],
                turned(o.family, o.stage)]
    elif o.set == 'moods':
        moods = ['neutral', 'happy', 'delighted', 'curious', 'sleepy', 'surprised', 'bashful', 'upset']
        got = render([{'yaw': -.35, 'close': True, 'pose': {'expression': m}} for m in moods], o.family, o.stage); rows = [got[:4], got[4:]]
    elif o.set == 'colours':
        pairs = [(PEACH, SAGE), (SAGE, PEACH), (BUTTER, LAV), (LAV, BUTTER), (SAGE, LAV), (LAV, SAGE), (PEACH, LAV), (BUTTER, SAGE)]
        kinds = ['freckles', 'spots', 'blush', 'crescent']; shapes = ['waves', 'sprig', 'teardrop', 'scallops']; tails = ['curl', 'sweep', 'short']
        got = render([{'yaw': -.45 if i % 2 else .45, 'look': {'coat': list(c), 'tail': tails[i % 3], 'markings': [{'kind': kinds[i % 4], 'colour': c[0]}, {'kind': kinds[(i + 1) % 4], 'colour': c[1]}],
            'venus': [{'shape': shapes[i % 4], 'colour': c[0]}, {'shape': shapes[(i + 1) % 4], 'colour': c[1]}]}} for i, c in enumerate(pairs)], o.family, o.stage); rows = [got[:4], got[4:]]
    else:
        rows = [render([{'yaw': -.5, 'hour': h, 'back': c} for h, c in [(17.2, '#c3cdee'), (18.0, '#c4b0dc'), (18.8, '#9a8cc4'), (20.6, '#34365f')]], o.family, o.stage)]
    pic = Image.new('RGB', (4 * N, len(rows) * N))
    for y, r in enumerate(rows):
        for x, im in enumerate(r): pic.paste(im.resize((N, N), Image.LANCZOS), (x * N, y * N))
    out = o.out or f'/tmp/{o.family}-{o.stage}-{o.set}.jpg'; pic.save(out, quality=90); print(out, '(top row: approved art or clip, bottom row: the game)' if o.clip or o.set == 'sheet' else '')

main()
