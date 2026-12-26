# Turns tools/photograph-faraway.cjs's raw pictures into what the game fetches (D-139):   python3 tools/faraway-pictures.py RAW
# One WebP for each piece, one sheet for the stitched stars, and far-pieces.json, which says where each hangs and what moves it.
#   python3 tools/faraway-pictures.py list    only writes down what the build checks each file against
import sys, json, glob, hashlib, os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter
RAW = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/sky/garden'); pics, files = {}, {}

def solid(a):
    """Colour as it is under the see-through edge, run a little way out past it, so the edge never picks up a dark line."""
    al = a[..., 3:4].astype(np.float32); rgb = np.where(al > 0, a[..., :3] * 255.0 / np.maximum(al, 1), 0); w = (al[..., 0] > 24).astype(np.float32); keep = w[..., None]; now, have = rgb * keep, w
    for r in (2, 4, 8, 16):
        n = blur(have, r); c = np.stack([blur(now[..., k], r) for k in range(3)], -1) / np.maximum(n, 1e-4)[..., None]; new = (have < 0.5) & (n > 0.004); now[new] = c[new]; have = np.maximum(have, new)
    out = np.where(al > 24, rgb, now); return Image.fromarray(np.concatenate([np.clip(out, 0, 255), al], -1).round().astype(np.uint8), 'RGBA')
def blur(x, r):
    for ax in (0, 1):
        p = np.pad(x, [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)]); c = np.cumsum(p, ax, dtype=np.float64); n = x.shape[ax]
        x = ((np.take(c, range(2 * r + 1, 2 * r + 1 + n), ax) - np.take(c, range(0, n), ax)) / (2 * r + 1)).astype(np.float32)
    return x
def save(name, im, q=86): im.save(os.path.join(OUT, 'pic-' + name + '.webp'), quality=q, alpha_quality=92, method=6, exact=True)

for f in sorted(glob.glob(os.path.join(RAW, 'night-*.json')), key=lambda f: int(f.split('-')[-1][:-5])):
    late = int(f.split('-')[-1][:-5]) > 7; L = '-late' if late else ''
    for o in json.load(open(f)):
        if 'box' in o:
            n = o['name']; a = np.fromfile(os.path.join(RAW, n + '.rgba'), np.uint8).reshape(o['h'], o['w'], 4); x, y, w, h = o['box']
            if n.startswith('sewn'):
                # each stitched star on its own, side by side on one small sheet
                on = blur((a[..., 3] > 12).astype(np.float32), 9) > 1e-4; boxes = []
                S = 4; g = np.add.reduceat(np.add.reduceat(on, range(0, on.shape[0], S), 0), range(0, on.shape[1], S), 1) > 0
                for j in range(g.shape[0]):
                    for i in range(g.shape[1]):
                        if not g[j, i]: continue
                        q = deque([(j, i)]); g[j, i] = False; b = [i, j, i, j]
                        while q:
                            v, u = q.popleft(); b = [min(b[0], u), min(b[1], v), max(b[2], u), max(b[3], v)]
                            for s, t in ((v + 1, u), (v - 1, u), (v, u + 1), (v, u - 1)):
                                if 0 <= s < g.shape[0] and 0 <= t < g.shape[1] and g[s, t]: g[s, t] = False; q.append((s, t))
                        boxes.append([b[0] * S, b[1] * S, min(a.shape[1], b[2] * S + S), min(a.shape[0], b[3] * S + S)])
                boxes.sort(key=lambda b: b[1] - b[3]); W = 512; X = Y = row = 0; put = []
                for b in boxes:
                    bw, bh = b[2] - b[0], b[3] - b[1]
                    if X + bw > W: X = 0; Y += row; row = 0
                    put.append((X, Y)); X += bw; row = max(row, bh)
                sheet = np.zeros((Y + row, W, 4), np.uint8); at, uv = [], []; c = np.array(o['at']).reshape(o['grid'][1], o['grid'][0], 3); A, B, C = c[0, 0], c[0, -1], c[-1, 0]
                for b, (px, py) in zip(boxes, put):
                    sheet[py:py + b[3] - b[1], px:px + b[2] - b[0]] = a[b[1]:b[3], b[0]:b[2]]
                    for (u, v), (s, t) in (((b[0], b[1]), (px, py)), ((b[2], b[1]), (px + b[2] - b[0], py)), ((b[0], b[3]), (px, py + b[3] - b[1])), ((b[2], b[3]), (px + b[2] - b[0], py + b[3] - b[1]))):
                        at += [round(float(z) * 1000) for z in A + (B - A) * u / a.shape[1] + (C - A) * v / a.shape[0]]; uv += [round(s / W, 5), round(t / sheet.shape[0], 5)]
                print(n, len(boxes), 'stars', sheet.shape); save(n, solid(sheet), 90); pics[n] = {'many': len(boxes), 'at': at, 'uv': uv, 'near': o['near']}
            else:
                save(n, solid(a)); pics[n] = {'grid': o['grid'], 'at': [round(v * 1000) for v in o['at']], 'near': o['near']}
        elif 'file' in o:
            G = o['groups']; named = [g['pic'] or '' for g in G]
            for g in G:
                if g.get('puffing'): g['pic'] = 'smoke' + L
            if not any(n.endswith(('-dark', '-open')) for n in named): files[o['file'][4:].replace('-asleep', '') + L] = G
        elif 'night' in o: Image.fromarray(np.fromfile(os.path.join(RAW, 'night-%d.rgba' % o['night']), np.uint8).reshape(o['h'], o['w'], 4)[..., :3]).save(os.path.join(RAW, 'night-%d.png' % o['night']))
for n in list(pics):
    if n.endswith('-dark'): a, b = (Image.open(os.path.join(OUT, 'pic-' + k + '.webp')).size for k in (n, n[:-5])); assert a == b, n; del pics[n]      # the same Moon by another light, so she keeps one shape
if pics:
    with open(os.path.join(OUT, 'pieces.json'), 'w') as f: json.dump({'files': files, 'pics': pics}, f, separators=(',', ':'))
told = {('far-pieces' if f == 'pieces.json' else f.rsplit('.', 1)[0]): [f, hashlib.sha256(open(os.path.join(OUT, f), 'rb').read()).hexdigest()] for f in sorted(os.listdir(OUT)) if f.endswith('.webp') or f in ('pieces.json', 'far-spots.json')}
with open(os.path.join(OUT, 'files.json'), 'w') as f: f.write(json.dumps(told, indent=1) + '\n')
print(len(pics), 'pictures', len(files), 'files', round(sum(os.path.getsize(os.path.join(OUT, f[0])) for f in told.values()) / 1048576, 1), 'MB')
