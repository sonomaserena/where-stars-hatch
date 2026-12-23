"""Pictures of the things residents hold, cut from the approved character sheets for Meshy, and the Gardener's head with curls on the crown.
From the repository root: python3 experiments/resident-sculpts/props.py
Holes that must stay open (handles, rings, hooks) are listed as points. The rod is squeezed to a third of its length, because Meshy loses anything that thin: stretch the sculpt by 3 afterwards.
Curls on the crown are Serena's answer, December 23, 2026: the sheet's side view has them and its back view doesn't."""
import cv2, numpy as np, json, hashlib, os
from scipy import ndimage as nd
CREAM = np.array([215., 236., 253.]); P = 'concept-art/characters/'; S = 4; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); done = {}
def save(c, a, f, k=1536, fill=.86, squash=1):
    ys, xs = np.nonzero(a > .5); h, w = np.ptp(ys) / squash, np.ptp(xs); s = fill * k / max(h, w); M = np.float32([[s, 0, k / 2 - s * (xs.min() + xs.max()) / 2], [0, s / squash, k / 2 - s / squash * (ys.min() + ys.max()) / 2]])
    A = cv2.warpAffine(a.astype(np.float32), M, (k, k), flags=cv2.INTER_LINEAR)[..., None].clip(0, 1); C = cv2.warpAffine(c.astype(np.float32), M, (k, k), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    os.makedirs(os.path.dirname(f), exist_ok=True); cv2.imwrite(f, (C * A + CREAM * (1 - A)).clip(0, 255).astype(np.uint8)); done[f] = sha(f)
def prop(f, sheet, box, out, holes=(), keep=None, drop=(), low=75, **kw):
    x0, y0, x1, y1 = box; c = cv2.resize(cv2.imread(P + sheet)[y0:y1, x0:x1], None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC); d = np.abs(c.astype(int) - np.median(c[:6].reshape(-1, 3), 0)).sum(2); q = lambda p: np.int32([[(x - x0) * S, (y - y0) * S] for x, y in p])
    m = d > low; hsv = cv2.cvtColor(c, cv2.COLOR_BGR2HSV); pink = (hsv[..., 2] > 150) & (hsv[..., 1] < 95) & ((hsv[..., 0] < 10) | (hsv[..., 0] > 150)) & (np.arange(m.shape[0])[:, None] > m.shape[0] * .8); m &= ~nd.binary_dilation(pink, iterations=3)          # floor wash
    if keep is not None: z = np.zeros(m.shape, np.uint8); cv2.fillPoly(z, [q(keep)], 1); m = z > 0 if kw.pop('solid', False) else m & (z > 0)
    for p in drop: z = np.zeros(m.shape, np.uint8); cv2.fillPoly(z, [q(p)], 1); m &= z == 0
    m = nd.binary_closing(m, iterations=3); l, n = nd.label(m); m = l == 1 + np.argmax(nd.sum(m, l, range(1, n + 1))); l, n = nd.label(~m); open_ = {l[(y - y0) * S, (x - x0) * S] for x, y in holes} | {l[0, 0], l[0, -1], l[-1, 0], l[-1, -1]}; assert 0 not in {l[(y - y0) * S, (x - x0) * S] for x, y in holes}, out
    m = ~np.isin(l, list(open_)); m = nd.binary_opening(m, iterations=2); save(c, cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.6), f'assets/{out}.png', **kw)
prop(0, 'CH-20-juniper.png', (44, 774, 178, 892), 'juniper/reference/CH-20-basket-front', [(108, 805)], keep=[(44, 774), (178, 774), (178, 884), (150, 888), (66, 888), (44, 884)])
prop(0, 'CH-20-juniper.png', (184, 774, 300, 890), 'juniper/reference/CH-20-basket-tilted', [(238, 797)], keep=[(184, 774), (300, 774), (300, 875), (272, 885), (212, 885), (184, 875)])
prop(0, 'CH-17-the-gardener.png', (1190, 216, 1326, 322), 'gardener/reference/CH-17-can', [(1258, 235), (1300, 262)], keep=[(1190, 216), (1326, 216), (1326, 300), (1296, 317), (1290, 319), (1230, 319), (1190, 290)])
prop(0, 'CH-22-mallow.png', (676, 370, 902, 486), 'mallow/reference/CH-22-tray', keep=[(690, 374), (890, 374), (900, 462), (878, 478), (700, 478), (678, 462)])
prop(0, 'CH-19-the-mothkeeper.png', (1372, 378, 1462, 526), 'mothkeeper/reference/CH-19-lantern', [(1410, 396)], solid=True,
     keep=[(1416, 383.5), (1425, 386.5), (1430, 394), (1429, 403), (1425, 409), (1431, 414), (1431, 420), (1442, 430), (1449, 433), (1449, 438), (1445, 440), (1454, 452), (1458, 466), (1456, 482), (1449, 496), (1443, 503), (1440, 507), (1442, 517), (1440, 520), (1416, 522), (1392, 520), (1390, 517), (1394, 507), (1390, 503), (1383, 496), (1377, 482), (1375, 466), (1379, 452), (1387, 440), (1384, 438), (1384, 433), (1391, 430), (1401, 420), (1401, 414), (1407, 409), (1403, 403), (1402, 394), (1407, 386.5)],
     drop=[[(1416, 388), (1423, 391), (1426, 397), (1422, 404), (1419.5, 402.5), (1416.5, 401), (1413, 403), (1410, 404), (1406.5, 397), (1409, 391)]])
prop(0, 'CH-19-the-mothkeeper.png', (434, 350, 556, 584), 'mothkeeper/reference/CH-19-pole', keep=[(434, 350), (556, 350), (556, 392), (538, 392), (529, 389), (516, 389), (505, 372), (490, 372), (490, 484), (470, 500), (462, 581), (438, 581)], low=110)
# the rod: outlined by hand, the grip where a hand covers it filled with the cane just above
im = cv2.imread(P + 'CH-01-the-angler.png'); line = lambda y: 65.5 + (y - 25) * (107.5 - 65.5) / (337 - 25); r = im.copy(); w = 6
for y in range(183, 227):
    ys = y - 45; a, b = int(round(line(y))), int(round(line(ys))); r[y, a - w:a + w + 1] = im[ys, b - w:b + w + 1]
strip = np.zeros((316, 2 * w + 1, 3), np.uint8)
for i, y in enumerate(range(24, 340)): strip[i] = cv2.remap(r[y:y + 1], np.float32([[line(y) - w + j for j in range(2 * w + 1)]]), np.zeros((1, 2 * w + 1), np.float32), cv2.INTER_LINEAR)
c = cv2.resize(strip, None, fx=12, fy=12, interpolation=cv2.INTER_CUBIC); a = np.zeros(c.shape[:2], np.float32); mid = c.shape[1] / 2
for y in range(24, c.shape[0] - 24): half = 12 * (3.0 + 1.5 * y / c.shape[0]); a[y, int(mid - half):int(mid + half)] = 1
save(c, cv2.GaussianBlur(a, (0, 0), 3), 'assets/angler/reference/CH-01-rod-third-length.png', squash=3)
prop(0, 'CH-01-the-angler.png', (970, 562, 1010, 632), 'angler/reference/CH-01-cork', low=60, keep=[(978, 571), (995, 571), (1006, 582), (1006, 612), (998, 628), (984, 628), (976, 612), (976, 582)])
# the Gardener's head: curls between the two bands of the wrap, seen from behind
x0, y0, s = 1045, 56, 1536 / 418; b = cv2.imread('assets/gardener/reference/CH-17-r02-back.png').astype(np.float32); T = lambda p: np.int32([[(x - x0) * s, (y - y0) * s] for x, y in p])
dome = np.zeros(b.shape[:2], np.uint8); cv2.fillPoly(dome, [T([(1228, 99), (1256, 95), (1288, 99), (1306, 106), (1318, 125), (1320, 148), (1314, 172), (1302, 190), (1286, 203), (1272, 211), (1243, 212), (1226, 204), (1207, 191), (1194, 170), (1189, 146), (1194, 122), (1206, 106)])], 1)
g = np.random.default_rng(4); L = b.copy(); L[dome > 0] = (52, 54, 58); yy, xx = np.mgrid[:1536, :1536]
balls = [(480 + 27 * (k % 2) + 54 * j + g.normal(0, 8), 150 + 46 * k + g.normal(0, 8)) for k in range(11) for j in range(12)]; g.shuffle(balls)
for X, Y in balls:          # plump coils like the side view's, each with its own shadow
    R = g.uniform(33, 43); e = g.uniform(.78, 1); w = g.uniform(0, 3.1); u, v = (xx - X) * np.cos(w) + (yy - Y) * np.sin(w), (-(xx - X) * np.sin(w) + (yy - Y) * np.cos(w)) / e; q = np.hypot(u, v) / R; L[(q >= 1) & (q < 1.22)] *= .62; ball = q < 1
    coil = np.cos(2 * np.pi * (q * 1.6 - np.arctan2(v, u) * g.choice((-1, 1)) / (2 * np.pi))); lit = (1.2 - .75 * q ** 3 - .38 * (yy - Y) / R) * (1 + .13 * coil); grey = np.float32([122, 130, 138]) * (1.08 - .5 * np.clip((Y - 300) / 280, 0, 1)); L[ball] = (grey * lit[ball][:, None]).clip(0, 255)
A = cv2.GaussianBlur(dome.astype(np.float32), (0, 0), 1.5)[..., None]; views = {v: cv2.imread(f'assets/gardener/reference/CH-17-r02-{v}.png').astype(float) for v in ('front', 'threequarter', 'side')}; views['back'] = L * A + b * (1 - A)
for v, i in views.items():
    m = np.abs(i - CREAM).sum(2) > 60; xs = np.nonzero(m[:600].any(0))[0]; x = int(np.clip((xs.min() + xs.max()) / 2 - 400, 0, 736)); c = i[40:840, x:x + 800].copy(); c[745:] = CREAM; f = f'assets/gardener/reference/CH-17-head-{v}.png'; cv2.imwrite(f, cv2.resize(c, (1536, 1536), interpolation=cv2.INTER_CUBIC).clip(0, 255).astype(np.uint8)); done[f] = sha(f)
for who in {f.split('/')[1] for f in done}: json.dump({f: h for f, h in done.items() if f.split('/')[1] == who}, open(f'assets/{who}/reference/props.json', 'w'), indent=1)
