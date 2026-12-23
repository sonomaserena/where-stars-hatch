"""Mrs. Birdsong's pictures for her second body (D-103). From the repository root: python3 experiments/resident-sculpts/birdsong_views.py
Starts from her first open-armed pictures. Those cut the gap between her legs out of the boots, so here the legs come back whole from the approved art and lean apart from the hem down.
Paper is evened to one cream. The glasses are off already; they're a separate piece. Writes CH-02-r02-front, side and back."""
import cv2, numpy as np, json, hashlib
from scipy import ndimage as nd
A, T = 'assets/mrs-birdsong/reference/', 'concept-art/characters/turnarounds/CH-02-mrs-birdsong-'; CREAM = np.array([215., 236., 253.]); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); done = {}
OUT = 36          # how far each boot moves, in pixels of 1536
def figure(im):          # who is figure and who is paper
    d = np.abs(im.astype(int) - np.median(im[:, :20].reshape(-1, 3), 0)).sum(2); g = np.full(d.shape, cv2.GC_PR_BGD, np.uint8); g[d > 60] = cv2.GC_PR_FGD; g[nd.binary_erosion(d > 110, iterations=4)] = cv2.GC_FGD; g[:, :8] = g[:, -8:] = g[:4] = cv2.GC_BGD
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); low = np.arange(len(im))[:, None] > 1380; wash = low & (hsv[..., 2] > 165) & (hsv[..., 1] < 95); g[wash] = cv2.GC_BGD
    cv2.grabCut(im, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); m = (g & 1).astype(bool) & ~wash; lab, n = nd.label(m); return np.isin(lab, 1 + np.flatnonzero(nd.sum(m, lab, range(1, n + 1)) > 400))
def oval(shape, x, y, rx, ry): q = np.zeros(shape[:2], np.uint8); cv2.ellipse(q, (x, y), (rx, ry), 0, 0, 360, 1, -1); return q
def clean(c, v):          # what taking the glasses off left behind: smudged lashes in front, a bitten nose at the side
    if v == 'front':
        q = np.zeros(c.shape[:2], np.uint8); q[338:372, 586:672] = q[338:372, 846:932] = 1; q[360:394, 588:616] = q[360:394, 896:928] = 1; q[404:424, 706:738] = q[404:424, 788:812] = 1
        for x in (641, 881): q &= 1 - oval(c.shape, x, 408, 28, 52)
        c = cv2.inpaint(c, q & (1 - oval(c.shape, 760, 438, 36, 32)), 5, cv2.INPAINT_TELEA)
    if v == 'side':
        f = cv2.imread(f'{A}CH-02-open-front.png'); c[376:472, 1135:1170] = CREAM; a = cv2.GaussianBlur(oval(c.shape, 1124, 434, 32, 29).astype(np.float32), (0, 0), 1.2)[..., None]; n = np.roll(f, (434 - 438, 1124 - 760), (0, 1)); c = (n * a + c * (1 - a)).astype(np.uint8)
    return c
for v in ('front', 'side', 'back'):
    c = clean(cv2.imread(f'{A}CH-02-open-{v}.png'), v); k = len(c); m = figure(c)
    if v != 'side':
        s = cv2.resize(cv2.imread(f'{T}{v}.png'), (k, k), interpolation=cv2.INTER_LANCZOS4); a = slice(1130, 1170); print(v, 'legs line up to', np.abs(s[a, 520:1000].astype(int) - c[a, 520:1000]).mean().round(2)); ms = figure(s); hue = cv2.cvtColor(s, cv2.COLOR_BGR2HSV); low = np.arange(k)[:, None] > 1440; ms &= ~(low & (hue[..., 0] > 115) & (hue[..., 0] < 176)); ms[:, :440] = ms[:, 1090:] = False; ms[1400:] = nd.binary_opening(ms[1400:], np.ones((13, 13)))
        ys, xs = np.nonzero(ms[1200:1350]); x = int(round((xs.min() + xs.max()) / 2)); top = 1124 if v == 'front' else 1124; band = ms[1420:1500, x - 60:x + 60].sum(0); x = x - 60 + int(np.argmin(band + np.abs(np.arange(120) - 60) * .02)); print('  middle', x)
        C, M = c.copy(), m.copy(); M[top:] = False; C[top:] = CREAM; Y, X = np.mgrid[top:k, 0:k].astype(np.float32); t = np.clip((Y - top) / 150, 0, 1); lean = OUT * t * t * (3 - 2 * t)
        for side in (-1, 1):
            sx = X - side * lean; keep = (sx < x) if side < 0 else (sx >= x); p = cv2.remap(s, sx, Y, cv2.INTER_CUBIC); q = cv2.remap(ms.astype(np.float32), sx, Y, cv2.INTER_LINEAR) > .5; q &= keep; C[top:][q] = p[q]; M[top:] |= q
        c, m = C, M
    a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.4)[..., None]; f = f'{A}CH-02-r02-{v}.png'; cv2.imwrite(f, (c * a + CREAM * (1 - a)).clip(0, 255).astype(np.uint8)); done[v] = {'file': f, 'sha256': sha(f), 'from': [f'{A}CH-02-open-{v}.png'] + ([f'{T}{v}.png'] if v != 'side' else [])}
json.dump({'edits': f'arms already open and glasses off; legs taken whole from the approved art and moved apart {OUT} px each of 1536; paper evened', 'views': done}, open(A + 'reference-r02.json', 'w'), indent=1)

# her head and collar alone, larger, so the sculpt's detail goes into her hair. The shading between strands is made a little crisper, because Meshy reads yarn from its shadows. Nothing is redrawn.
SIDE, COLLAR = 960, 712; heads = {}
for v in ('front', 'side', 'back'):
    c = cv2.imread(f'{A}CH-02-r02-{v}.png').astype(float); m = np.abs(c - CREAM).sum(2) > 40; m[COLLAR:] = False; xs = np.nonzero(m[600:680].any(0))[0]; l, r = np.nonzero(m[630:640].any(0))[0][[0, -1]]
    neck = np.arange(len(c)); wide = np.zeros_like(m); wide[640:] = (neck < l - 14) | (neck > r + 14); m &= ~wide; a = cv2.GaussianBlur((m).astype(np.float32), (0, 0), 1.2)[..., None]; c = c * a + CREAM * (1 - a)
    xs = np.nonzero(m.any(0))[0]; ys = np.nonzero(m.any(1))[0]; x, y = (xs[0] + xs[-1]) // 2 - SIDE // 2, (ys[0] + ys[-1]) // 2 - SIDE // 2; p = 200; c = cv2.copyMakeBorder(c, p, p, p, p, cv2.BORDER_CONSTANT, value=CREAM.tolist())[y + p:y + p + SIDE, x + p:x + p + SIDE]
    q = cv2.resize(c, (1536, 1536), interpolation=cv2.INTER_LANCZOS4); g = q.mean(2, keepdims=True); fine = g - cv2.GaussianBlur(g, (0, 0), 7)[..., None]; hair = cv2.GaussianBlur((np.abs(q - CREAM).sum(2) > 60).astype(np.float32), (0, 0), 3)[..., None]
    f = f'{A}CH-02-head-{v}.png'; cv2.imwrite(f, (q + .55 * fine * hair).clip(0, 255).astype(np.uint8)); heads[v] = {'file': f, 'sha256': sha(f), 'from': f'{A}CH-02-r02-{v}.png'}
json.dump({'edits': f'head and collar only, enlarged {1536 / SIDE:.2f} times, shading a little crisper', 'views': heads}, open(A + 'reference-head.json', 'w'), indent=1)
