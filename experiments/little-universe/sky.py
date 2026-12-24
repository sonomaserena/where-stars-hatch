# The sky behind the mock-ups: loose wool in the pair's two colours, combed along a slow swirl. python3 sky.py night|morning OUT.png
import sys, numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter as G, zoom
WHEN, OUT = sys.argv[1:3]; N = WHEN == 'night'; W, H = 1500, 2188; w, h = W // 2, H // 2; rng = np.random.default_rng(11 if N else 5)
hexa = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)]) / 255
Y, X = np.mgrid[0:h, 0:w].astype(float)
def soft(s, seed): n = G(np.random.default_rng(seed).normal(size=(h // 8 + 2, w // 8 + 2)), s / 8, mode='wrap'); n = zoom(n, 8, order=1)[:h, :w]; return n / np.abs(n).max()
# which way the fibres lie: a river from one top corner down behind the planet, with an eddy in it
flip = 1 if N else -1; cx = lambda x: x if N else w - x
u = np.ones((h, w)) * .8 * flip; v = .62 + .5 * np.sin(X / w * 4.2 * flip + (0 if N else 4.2) + Y / h * 2.0)
for ex, ey, r, k in ((cx(395), 300, 230, 1.15), (cx(60), 860, 190, -.7)): dx, dy = X - ex, Y - ey; g = k * np.exp(-(dx * dx + dy * dy) / 2 / r / r); u += -dy / r * g * flip; v += dx / r * g * flip
m = np.hypot(u, v) + 1e-6; u /= m; v /= m
def comb(img, L):      # drag along the fibres
    acc, x, y = img.copy(), None, None
    for s in (1, -1):
        x, y = X.copy(), Y.copy()
        for i in range(L): du = map_coordinates(u, [y, x], order=1, mode='nearest'); dv = map_coordinates(v, [y, x], order=1, mode='nearest'); x += s * du * 1.2; y += s * dv * 1.2; acc += map_coordinates(img, [y, x], order=1, mode='reflect')
    return acc / (2 * L + 1)
fib = comb(G(rng.normal(size=(h, w)), .7), 40); fib = np.clip(fib / fib.std(), -2, 2) * .62; thick = comb(G(rng.normal(size=(h, w)), 3), 60); thick /= thick.std()
# the river's body, following the same bend
mid = (.17 + .60 * (X if N else w - X) / w + .07 * np.sin(X / w * 6)) * h; band = np.exp(-((Y - mid) / 235) ** 2) + .55 * np.exp(-((Y - mid - 330) / 120) ** 2) * np.clip(1.2 - (X if N else w - X) / w, 0, 1); body = np.clip(band * (1 + .13 * thick + .45 * soft(60, 3)), 0, 1.25)
mix = np.clip(.5 + .95 * soft(110, 8) + .07 * thick + (Y - mid) / 560, 0, 1)[..., None]
A, B, C = (hexa('#ff9f86'), hexa('#7fd0a0'), hexa('#f7cf8a')) if N else (hexa('#ffd37a'), hexa('#a98bf0'), hexa('#f7a9c0'))
wool = np.where(mix < .5, A + (C - A) * mix * 2, C + (B - C) * (mix * 2 - 1))
top, low = (hexa('#17143a'), hexa('#4a3a86')) if N else (hexa('#3d3480'), hexa('#b680bd')); t = (Y / h)[..., None] ** 1.3
base = top + (low - top) * t; base = base * (1 + .035 * fib[..., None] + .03 * thick[..., None])      # the dark is felt too
a = (np.clip(body, 0, 1) * (.50 if N else .58))[..., None] * (1 + .16 * fib[..., None]); img = base * (1 - np.clip(a, 0, 1)) + wool * np.clip(a, 0, 1) * (1 + .16 * fib[..., None])
glow = np.exp(-(((X - w / 2) / 330) ** 2 + ((Y - 740) / 330) ** 2))[..., None]; img += glow * (hexa('#8f7be0') if N else hexa('#ffc9b0')) * (.26 if N else .24)
img = zoom(np.clip(img, 0, 1), (2, 2, 1), order=1); fine = zoom(fib, 2, order=3); img *= 1 + .02 * rng.normal(size=(H, W, 1))
# stars: little cream stitches, some crossed, and a few French knots, all over and thicker in the river
Yb, Xb = np.mgrid[0:H, 0:W].astype(np.float32); lay = np.zeros((H, W), np.float32)
def seg(x0, y0, x1, y1, r, k):
    a0, a1, b0, b1 = int(max(0, min(y0, y1) - 6)), int(min(H, max(y0, y1) + 7)), int(max(0, min(x0, x1) - 6)), int(min(W, max(x0, x1) + 7))
    if a1 <= a0 or b1 <= b0: return
    yy, xx = Yb[a0:a1, b0:b1], Xb[a0:a1, b0:b1]; d = np.array([x1 - x0, y1 - y0]); q = np.clip(((xx - x0) * d[0] + (yy - y0) * d[1]) / (d @ d + 1e-6), 0, 1); e = np.hypot(xx - x0 - q * d[0], yy - y0 - q * d[1]); lay[a0:a1, b0:b1] = np.maximum(lay[a0:a1, b0:b1], np.clip(r + .7 - e, 0, 1) * k)
n = 0; pts = []
while n < 210:
    x, y = rng.uniform(0, w), rng.uniform(0, h); i = min(1, body[int(y), int(x)])
    if rng.random() > .42 + .6 * i or any((x - a) ** 2 + (y - b) ** 2 < 24 ** 2 for a, b in pts): continue
    pts.append((x, y)); n += 1; k = rng.uniform(.55, 1); kind = rng.random(); x, y = x * 2, y * 2; th = rng.uniform(0, 3.14)
    if kind < .56: seg(x, y, x + .1, y, rng.uniform(1.2, 2.6), k)
    elif kind < .86: [seg(x - math_x, y - math_y, x + math_x, y + math_y, 1.2, k) for q in (0, 1) for math_x, math_y in [(np.cos(th + q * 1.57) * 6.5, np.sin(th + q * 1.57) * 6.5)]]
    else: [seg(x - np.cos(th + q * .785) * r_, y - np.sin(th + q * .785) * r_, x + np.cos(th + q * .785) * r_, y + np.sin(th + q * .785) * r_, 1.3, 1) for q in range(4) for r_ in [12 if q % 2 == 0 else 7]]
if N:      # one shooting star, a loose thread with a knot at its head
    hx, hy, tx, ty = 620, 150, 330, 40
    for i in range(46): q, q2 = i / 46, (i + .62) / 46; f = lambda q: (hx + (tx - hx) * q, hy + (ty - hy) * q - 26 * np.sin(q * 3.1)); seg(*f(q), *f(q2), 2.4 * (1 - q) + .6, (1 - q) ** 1.1)
    seg(hx, hy, hx + 1, hy, 6, 1)
lay = lay[..., None]; img = img + G(lay[..., 0], 7)[..., None] * hexa('#ffe9c4') * 1.1; img = img * (1 - lay) + hexa('#fff3df') * lay
Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).save(OUT)
