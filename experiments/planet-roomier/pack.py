# Packs the new things in Planet's sky (D-142). The pom-poms, buttons, sock, parcel, star, bead, sequin, galaxy, clouds and wisps are
# ElevenLabs pictures, in eleven/. Only thread is drawn here: gold stitches, sewn twinkles, streaks of light and the astronaut's yarn.
#   python3 pack.py [folder of tumbling astronaut photographs from poses.cjs]
import cairocffi as C, numpy as np, json, math, sys, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/pics/'; R = np.random.default_rng(142); S = 3
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
CREAM, GOLD, LAV, ROSE, CORAL, SEA, BLUE, PLUM, BUTTER = map(hexc, ('#f6ecdf', '#f0c066', '#d9c2f7', '#e9a3c4', '#ea6f5e', '#a9dccb', '#6f8fdc', '#8d5a86', '#fedf84'))
def sheet(w, h): s = C.ImageSurface(C.FORMAT_ARGB32, w * S, h * S); c = C.Context(s); c.scale(S, S); c.set_line_cap(C.LINE_CAP_ROUND); c.set_line_join(C.LINE_JOIN_ROUND); return s, c
def done(s, w, h):
    a = np.frombuffer(s.get_data(), np.uint8).reshape(h * S, w * S, 4).reshape(h, S, w, S, 4).astype(np.float32).mean((1, 3)); al = a[..., 3:]
    return np.concatenate([np.clip(a[..., 2::-1] * 255 / np.maximum(al, 1), 0, 255), al], -1).round().astype(np.uint8)
def col(c, k, light=1.0, a=1.0): k = np.clip(np.asarray(k) * light + max(0, light - 1) * 0.25, 0, 1); c.set_source_rgba(*k, a)
def strand(c, pts, w):
    c.set_line_width(w); c.move_to(*pts[0])
    if len(pts) == 4: c.curve_to(*pts[1], *pts[2], *pts[3])
    else:
        for p in pts[1:]: c.line_to(*p)
    c.stroke()
def lit(nx, ny): nz = math.sqrt(max(0, 1 - nx * nx - ny * ny)); return 0.60 + 0.55 * max(0, -0.42 * nx - 0.58 * ny + 0.70 * nz)
def glow(c, x, y, r, k, a): g = C.RadialGradient(x, y, 0, x, y, r); g.add_color_stop_rgba(0, *k, a); g.add_color_stop_rgba(0.35, *k, a * 0.32); g.add_color_stop_rgba(1, *k, 0); c.set_source(g); c.arc(x, y, r, 0, 7); c.fill()

def cross(c, w, h, k):      # a sewn twinkle, as on the approved sky
    x, y = w / 2, h / 2; glow(c, x, y, w / 2, k, 0.4)
    for i in range(4): a = i * math.pi / 4 + 0.1; l = w * (0.40 if i % 2 == 0 else 0.22); col(c, k, 1.05); strand(c, [(x - l * math.cos(a), y - l * math.sin(a)), (x + l * math.cos(a), y + l * math.sin(a))], 1.3)
def stitch(c, w, h, k):
    y = h / 2; glow(c, w / 2, y, w * 0.5, k, 0.22); c.set_source_rgba(0.1, 0.05, 0.22, 0.4); strand(c, [(9, y + 2), (w - 9, y + 2)], 5.5)
    for i in range(-4, 5): col(c, k, 1.18 - abs(i) * 0.09 - (0.1 if i > 0 else 0)); strand(c, [(8, y + i * 0.75), (w - 8, y + i * 0.75)], 1.1)
    for x in range(9, w - 8, 4): col(c, k, 1.35, 0.75); strand(c, [(x, y + 2), (x + 3, y - 2)], 0.7)
def streak(c, w, h, k):
    for i in range(46): y = h / 2 + R.normal(0, 1.5); a = R.uniform(0, w * 0.55); g = C.LinearGradient(a, 0, w - 8, 0); g.add_color_stop_rgba(0, *k, 0); g.add_color_stop_rgba(1, 1, 1, 0.95, 0.42); c.set_source(g); strand(c, [(a, h / 2 + (y - h / 2) * 1.8), (w - 8, h / 2 + (y - h / 2) * 0.4)], 0.9)
    glow(c, w - 9, h / 2, 8, np.array([1, 1, 0.94]), 1)
def yarn(w, h):      # one length of two-ply that joins to itself
    s, c = sheet(w, h); r = h * .36
    for ply in range(4):
        for i in range(-2, 34):
            x = i * w / 32
            for j in range(9): q = j / 8 - .5; a = CORAL * (1.12 - .34 * abs(q) * 2); col(c, a, 1 - .16 * (ply % 2)); strand(c, [(x + ply * w / 128 + q * 5, h / 2 - r), (x + ply * w / 128 + 9 + q * 5, h / 2 + r)], 1.0)
    a = done(s, w, h).astype(np.float32); y = (np.arange(h) + .5 - h / 2) / (h / 2); shade = (0.62 + 0.52 * np.sqrt(np.clip(1 - (y / .8 + .28) ** 2, 0, 1)))[:, None, None]; a[..., :3] = np.clip(a[..., :3] * shade, 0, 255); a[..., 3] = np.clip((.80 - np.abs(y)) * h * .5, 0, 1)[:, None] * 255; return a.round().astype(np.uint8)

def glowing(c, w, h, k): glow(c, w / 2, h / 2, w / 2, k, .75)
W = 1024; big = np.zeros((W, W, 4), np.uint8); spots = {}; cur = [2, 2, 0]
def place(name, a):
    h, w = a.shape[:2]
    if cur[0] + w + 2 > W: cur[0] = 2; cur[1] += cur[2] + 4; cur[2] = 0
    x, y = cur[0], cur[1]; assert y + h < W, name; big[y:y + h, x:x + w] = a; spots[name] = [x, y, w, h]; cur[0] += w + 4; cur[2] = max(cur[2], h)
def put(name, w, h, f, *k): s, c = sheet(w, h); f(c, w, h, *k); place(name, done(s, w, h))
def cut(im, box, w, square=False):      # one thing off an ElevenLabs sheet, trimmed to itself
    c = im.crop(box); b = c.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox(); c = c.crop(b)
    if square: n = max(c.size); o = Image.new('RGBA', (n, n)); o.paste(c, ((n - c.width) // 2, (n - c.height) // 2)); c = o
    m = 6; o = Image.new('RGBA', (c.width + m * 2, c.height + m * 2)); o.paste(c, (m, m)); h = round(o.height * w / o.width); return np.array(o.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA'))
P = Image.open(HERE + '/eleven/props.png').convert('RGBA'); cell = lambda i, j: (i * 384, [0, 355, 690][j], i * 384 + 384, [355, 690, 1024][j]); Q = Image.open(HERE + '/eleven/wool.png').convert('RGBA')
place('puff-0', cut(Q, (0, 0, 768, 512), 340)); place('puff-1', cut(Q, (768, 0, 1536, 512), 340)); place('parcel', cut(P, cell(0, 2), 150))
place('wisp-0', cut(Q, (0, 512, 768, 1024), 480)); place('wisp-1', cut(Q, (768, 512, 1536, 1024), 480))
for i in range(4): place(f'pom-{i}', cut(P, cell(i, 0), 96, True))
for i in range(3): place(f'button-{i}', cut(P, cell(i, 1), 90, True))
place('sock', cut(P, cell(3, 1), 90)); place('star', cut(P, cell(1, 2), 120, True)); put('glow', 96, 96, glowing, BUTTER)
def shine(name, box, k):      # a tiny bead or sequin with a little light round it
    n = 40; s, c = sheet(n, n); glow(c, n / 2, n / 2, n / 2, k, .45); g = Image.fromarray(done(s, n, n)); b = Image.fromarray(cut(P, box, 20, True)); g.alpha_composite(b, ((n - 20) // 2, (n - b.height) // 2)); place(name, np.array(g))
shine('sequin-0', cell(2, 2), GOLD); shine('bead-0', cell(3, 2), CREAM)
for i, k in enumerate((CREAM, BUTTER, LAV)): put(f'cross-{i}', 38, 38, cross, k)
put('stitch', 64, 22, stitch, GOLD * np.array([1.04, 1.06, 1.05])); put('streak', 240, 20, streak, BUTTER)
H = int(np.ceil((cur[1] + cur[2] + 4) / 4) * 4); Image.fromarray(big[:H]).save(OUT + 'basket.webp', quality=88, alpha_quality=95, method=6, exact=True)
Image.open(HERE + '/eleven/galaxy.png').convert('RGBa').resize((512, 512), Image.LANCZOS).convert('RGBA').save(OUT + 'galaxy.webp', quality=86, method=6, exact=True); Image.fromarray(yarn(256, 24)).save(OUT + 'yarn.webp', quality=90, method=6, exact=True)
json.dump({'size': [W, H], 'spots': spots}, open(OUT + 'basket.json', 'w'), separators=(',', ':'))
if len(sys.argv) > 1:      # 24 photographs of the astronaut going head over heels, six to a row
    n, m = 448, 300; T = np.zeros((m * 4, m * 6, 4), np.uint8)
    for i in range(24):
        a = Image.fromarray(np.fromfile(f'{sys.argv[1]}/tum-{i}.rgba', np.uint8).reshape(n, n, 4), 'RGBa').resize((m, m), Image.LANCZOS).convert('RGBA'); T[i // 6 * m:(i // 6 + 1) * m, i % 6 * m:(i % 6 + 1) * m] = a
    Image.fromarray(T).save(OUT + 'tumble.webp', quality=84, alpha_quality=92, method=6, exact=True)
