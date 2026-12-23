"""Pictures of two garments on their own, for Meshy, made from the approved sheets. From the repository root:
python3 experiments/resident-sculpts/pieces.py
Angler's cardigan: the painted cardigan outlined by hand, the sweater turned to dark lining (front); the turnaround's cardigan with the hat ribbons filled in and the hands left out (back). A thin gap parts sleeve from side.
Gardener's trousers: a plain drawing in the sheet's trouser and shoe colours, legs apart, up to the waist. Nobody has drawn what's under the apron, so this shape is a guess."""
import cv2, numpy as np, json, hashlib
CREAM = np.array([215., 236., 253.]); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); done = {}; rng = np.random.default_rng(1)
def smooth(p, n=12):          # a closed curve through the points
    p = np.float32(p); o = []
    for i in range(len(p)):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % len(p)], p[(i + 2) % len(p)]
        for t in np.arange(n) / n: o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.float32(o)
def mask(shape, p, s, x0, y0, curve=True): q = np.zeros(shape, np.uint8); cv2.fillPoly(q, [np.int32(np.round(((smooth(p) if curve else np.float32(p)) - (x0, y0)) * s * 16))], 255, cv2.LINE_AA, 4); return q.astype(float)[..., None] / 255
def save(c, a, f, k=1536, fill=.86):
    ys, xs = np.nonzero(a[..., 0] > .5); n = max(np.ptp(ys), np.ptp(xs)); s = fill * k / n; M = np.float32([[s, 0, k / 2 - s * (xs.min() + xs.max()) / 2], [0, s, k / 2 - s * (ys.min() + ys.max()) / 2]])
    C = cv2.warpAffine((c * a + CREAM * (1 - a)).astype(np.float32), M, (k, k), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=CREAM.tolist()); cv2.imwrite(f, C.clip(0, 255).astype(np.uint8)); done[f] = sha(f)
def crop(f, x0, y0, x1, y1, s=6): return cv2.resize(cv2.imread(f)[y0:y1, x0:x1], None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC).astype(float)
def lining(shape): return np.float64([24, 44, 47]) * (1 + cv2.GaussianBlur(rng.normal(0, 1, shape), (0, 0), 3)[..., None] * .5)
# front
x0, y0, s = 262, 750, 6; c = crop('concept-art/characters/CH-01-the-angler.png', x0, y0, 512, 945); sh = c.shape[:2]
out = [(343, 763), (356, 758.5), (386, 760), (412, 758.5), (426, 763), (446, 776), (462, 796), (480, 822), (497, 850), (505, 872), (499, 881), (478, 889.5), (479, 910), (470, 921), (448, 930), (430, 932), (425, 922), (424, 920.5), (359, 920.5), (357, 925), (350, 932), (330, 929), (300, 920), (296, 913), (299, 893), (285, 887), (273, 878), (276, 862), (288, 832), (303, 799), (320, 778)]
cv = [(355.5, 767), (372, 763), (400, 763), (414.5, 767), (411, 779), (404, 796), (401, 815), (403, 838), (410, 862), (415, 890), (421, 912), (360, 912), (366, 890), (371, 862), (374.5, 830), (374, 806), (367, 792), (358, 780)]
edge = lambda a, b, w: [(a[0], a[1]), (b[0] + w, b[1]), (b[0] - w, b[1])]; a = mask(sh, out, s, x0, y0); d = mask(sh, cv, s, x0, y0); c = c * (1 - d) + lining(sh) * d
for tri in (edge((318, 838), (301, 897), 4), edge((453, 836), (477, 893), 4)): a *= 1 - mask(sh, tri, s, x0, y0, False)
save(c, a, 'assets/angler/reference/CH-01-cardigan-front.png')
# back
x0, y0 = 846, 176; f = 'concept-art/characters/CH-01-identity-turnaround-r01.png'; c = crop(f, x0, y0, 1068, 300); sh = c.shape[:2]
cloth = c[(236 - y0) * s:(276 - y0) * s, (925 - x0) * s:(995 - x0) * s]; tile = np.vstack([np.hstack([cloth, cloth[:, ::-1]] * 2)] * 2)[:sh[0], :sh[1]]; full = np.zeros_like(c); h = min(tile.shape[0], sh[0]); w = min(tile.shape[1], sh[1]); full[:h, (925 - 40 - x0) * s:][:, :w] = tile[:h, :w][:, :full.shape[1] - (885 - x0) * s] * .82
top = cv2.GaussianBlur(mask(sh, [(916, 190), (1006, 190), (1003, 206), (992, 212), (928, 212), (918, 206)], s, x0, y0, False), (0, 0), 9)[..., None]; c = c * (1 - top) + full * top
a = mask(sh, [(934, 192), (962, 189), (988, 192), (1004, 201), (1020, 219), (1034, 240), (1039.5, 256), (1034, 264), (1014, 272), (1018, 288), (1012, 291), (962, 292.5), (900, 291), (894, 286), (898, 272), (878, 263), (871.5, 256), (877, 240), (892, 218), (910, 201)], s, x0, y0)
for tri in (edge((910, 234), (896, 276), 3), edge((1003, 234), (1016, 276), 3)): a *= 1 - mask(sh, tri, s, x0, y0, False)
save(c, a, 'assets/angler/reference/CH-01-cardigan-back.png')
# trousers: drawn at 8 units a pixel on a 200 x 170 card. waist 12, crotch 72, cuff 132, sole 158
def felt(col, n=5): g = np.random.default_rng(n); return np.float64(col) * (1 + cv2.GaussianBlur(g.normal(0, 1, (1360, 1600)), (0, 0), 3)[..., None] * .55)
def shade(a, soft=70): return .5 + .5 * cv2.GaussianBlur(np.pad(a[..., 0], 200), (0, 0), soft)[200:-200, 200:-200, None].clip(0, 1) ** .8 * 1.35
def paint(c, a, p, col): q = mask(a.shape[:2], p, 8, 0, 0); return c * (1 - q) + felt(col) * shade(q) * q, np.maximum(a, q)
COCOA, MOSS, THREAD = (58, 84, 118), (92, 130, 134), (90, 150, 205)
def dash(c, pts):
    pts = np.float32(pts) * 8
    for i in range(0, len(pts) - 1, 2): cv2.line(c, tuple(int(v) for v in pts[i]), tuple(int(v) for v in pts[i + 1]), THREAD, 7, cv2.LINE_AA)
for v in ('front', 'back', 'side'):
    c = np.zeros((1360, 1600, 3)); a = np.zeros((1360, 1600, 1))
    if v == 'side':
        c, a = paint(c, a, [(66, 140), (82, 130), (108, 131), (130, 139), (138, 149), (134, 158), (68, 158), (62, 150)], MOSS); c, a = paint(c, a, [(60, 14), (100, 11), (136, 14), (143, 45), (140, 85), (135, 130), (126, 135), (72, 135), (63, 130), (57, 85), (54, 45)], COCOA)
        dash(c, [(x, 126 + .0 * x) for x in range(66, 134, 3)]); dash(c, [(x, 17) for x in range(62, 137, 3)]); dash(c, [(99, y) for y in range(22, 122, 3)])
    else:
        for m in (1, -1):
            X = lambda p: [(100 + m * (x - 100), y) for x, y in p]
            c, a = paint(c, a, X([(112, 140), (128, 131), (150, 132), (161, 143), (161, 154), (155, 158), (116, 158), (110, 151)]), MOSS)
        c, a = paint(c, a, [(52, 14), (100, 11), (148, 14), (160, 45), (166, 90), (168, 128), (160, 135), (118, 135), (111, 130), (107, 100), (102, 77), (100, 74), (98, 77), (93, 100), (89, 130), (82, 135), (40, 135), (32, 128), (34, 90), (40, 45)], COCOA)
        for m in (1, -1): dash(c, [(100 + m * (x - 100), 126) for x in range(114, 166, 3)])
        dash(c, [(x, 17) for x in range(54, 148, 3)]); dash(c, [(100, y) for y in range(22, 70, 3)])
    save(c, a, f'assets/gardener/reference/CH-17-trousers-{v}.png', fill=.8)
for who in ('angler', 'gardener'): json.dump({f: h for f, h in done.items() if who in f}, open(f'assets/{who}/reference/pieces.json', 'w'), indent=1)
# the Mothkeeper's head and hair, larger, from the retake pictures: everything above mid-coat, so the sculpt's detail goes into her twists
P = {v: cv2.imread(f'assets/mothkeeper/reference/CH-19-r02-{v}.png') for v in ('front', 'threequarter', 'side', 'back')}; done.clear()
for v, i in P.items():
    m = np.abs(i.astype(int) - CREAM).sum(2) > 60; xs = np.nonzero(m[:700].any(0))[0]; x = int(np.clip((xs.min() + xs.max()) / 2 - 420, 0, 1536 - 840)); c = i[60:900, x:x + 840].astype(float); fade = np.ones((840, 1, 1)); fade[790:] = 0
    f = f'assets/mothkeeper/reference/CH-19-head-{v}.png'; cv2.imwrite(f, cv2.resize(c * fade + CREAM * (1 - fade), (1536, 1536), interpolation=cv2.INTER_CUBIC).clip(0, 255).astype(np.uint8)); done[f] = sha(f)
json.dump(done, open('assets/mothkeeper/reference/pieces.json', 'w'), indent=1)
