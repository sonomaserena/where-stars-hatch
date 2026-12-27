"""Cut one resident's front, side and back from their approved turnaround sheet for Meshy. From the repository root:
python3 experiments/resident-sculpts/cut_views.py [code ...]
Changes nothing in the design: a square around each figure, the sheet's paper evened to one cream, the floor wash and label
removed, the legs parted (front, back), enlarged to 1536 px. All three views of a person share one scale and one floor. Meshy's pose setting opens the arms."""
import cv2, numpy as np, json, hashlib, os, sys
from scipy import ndimage as nd
# code: folder, x span of front, side and back, top and sole on the sheet, then where the legs part: x in the front view, x in the back view, height of the crotch or hem
WHO = {'17': ('gardener', (167, 394), (846, 1014), (1143, 1365), 78, 462, (284, 1254, 432)), '19': ('mothkeeper', (222, 447), (815, 981), (1078, 1303), 86, 438, (334, 1190, 372)),
       '20': ('juniper', (169, 365), (855, 1023), (1177, 1376), 82, 472, (266, 1276, 368)), '21': ('bramble', (233, 465), (828, 989), (1075, 1305), 58, 412, (350, 1190, 352)),
       '22': ('mallow', (183, 380), (819, 993), (1146, 1344), 100, 450, (284, 1246, 400)),
       '10': ('player', (158, 395), (824, 1012), (1133, 1373), 107, 456, (284, 1254, 372))}
SHEET = {'10': 'concept-art/wardrobe/CH-10-identity-turnaround-r01.png'}          # a sheet that isn't with the residents'
# second tries: the three-quarter view added, and the legs moved apart from the hem down instead of trimmed (sheet pixels each way). Written beside the first ones as CH-XX-r02-*.
RETAKE = {'17': ((495, 728), 8, 407), '19': ((508, 742), 0, 0), '22': ((497, 700), 9, 381), '10': ((490, 714), 10, 362)}
LEGS = {'10': 68}          # hands that hang below the hem: only this far each side of the middle is leg, and the shadow between the shoes goes          # three-quarter span, how far, height of the hem (0: the legs already part)
CREAM = np.array([215., 236., 253.]); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
for code in sys.argv[1:] or WHO:
    again = code.endswith('r02'); code = code[:2]; name, *spans, top, sole, legs = WHO[code]; src = SHEET.get(code) or f'concept-art/characters/CH-{code}-identity-turnaround-r01.png'; im = cv2.imread(src); out = f'assets/{name}/reference'; os.makedirs(out, exist_ok=True)
    side = int((sole - top) * 1.09); done = {}; views = ['front', 'side', 'back']; tag = 'plain'
    if again: views.insert(1, 'threequarter'); spans.insert(1, RETAKE[code][0]); tag = 'r02'
    for view, (a, b) in zip(views, spans):
        x0, y0 = (a + b) // 2 - side // 2, sole + int(side * .03) - side; pad = 60
        big = cv2.copyMakeBorder(im, pad, pad, pad, pad, cv2.BORDER_REPLICATE); c = big[y0 + pad:y0 + pad + side, x0 + pad:x0 + pad + side].copy()
        # who is figure and who is paper: certain paper outside the span, certain figure where it is strongly coloured, grabCut between
        g = np.full(c.shape[:2], cv2.GC_PR_BGD, np.uint8); d = np.abs(c.astype(int) - np.median(c[:, :12].reshape(-1, 3), 0)).sum(2); hsv = cv2.cvtColor(c, cv2.COLOR_BGR2HSV)
        g[d > 60] = cv2.GC_PR_FGD; core = nd.binary_erosion(nd.binary_fill_holes(nd.binary_closing(d > 95, iterations=2)), iterations=3); g[core] = cv2.GC_FGD
        l, r = a - x0 - 7, b - x0 + 7; g[:, :max(l, 0)] = cv2.GC_BGD; g[:, r:] = cv2.GC_BGD; g[:max(top - y0 - 4, 0)] = cv2.GC_BGD; g[sole - y0 + 1:] = cv2.GC_BGD
        low = np.arange(side)[:, None] > sole - y0 - side * .05; g[low & (((hsv[..., 2] > 180) & (hsv[..., 1] < 95)) | ((hsv[..., 2] > 130) & (hsv[..., 0] > 115) & (hsv[..., 0] < 178)))] = cv2.GC_BGD          # the floor wash is pale and weak, a shoe isn't
        cv2.grabCut(c, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); m = (g & 1).astype(bool) & ~(low & (((hsv[..., 2] > 180) & (hsv[..., 1] < 95)) | ((hsv[..., 2] > 130) & (hsv[..., 0] > 115) & (hsv[..., 0] < 178))))
        foot = np.arange(side)[:, None] > sole - y0 - side * .035; m &= ~foot | nd.binary_opening(m, np.ones((9, 5)))
        lab, n = nd.label(m); m = np.isin(lab, 1 + np.flatnonzero(nd.sum(m, lab, range(1, n + 1)) > .02 * m.sum())); hole, n = nd.label(~m); m |= np.isin(hole, 1 + np.flatnonzero(nd.sum(~m, hole, range(1, n + 1)) < 40))
        if again and RETAKE[code][1] and view in ('front', 'back'):          # slide each leg outward, shoes and all, behind the hem
            x, y, s = legs[view == 'back'] - x0, RETAKE[code][2] - y0, RETAKE[code][1]; C2, M2 = c.copy(), m.copy(); wide = LEGS.get(code, side); trim = 4 if code in LEGS else 0; M2[y:, max(x - wide, 0):x + wide] = False
            for lo, hi, d in ((max(x - wide, 0), x - trim, -s), (x + trim, min(x + wide, side), s)):
                w = np.zeros_like(m); w[y:, lo:hi] = m[y:, lo:hi]; ys, xs = np.nonzero(w); xs2 = (xs + d).clip(0, side - 1); C2[ys, xs2] = c[ys, xs]; M2[ys, xs2] = True
            gap = np.zeros_like(m); gap[y:, x - s:x + s] = True; M2 &= ~gap; C2[y:][~M2[y:]] = np.median(c[:, :12].reshape(-1, 3), 0)
            c, m = C2, M2
        elif view in ('front', 'back'):
            q = np.zeros(m.shape, np.uint8); x, y = legs[view == 'back'] - x0, legs[2] - y0; e = side * .017
            cv2.fillPoly(q, [np.int32([(x - 1, y), (x + 1, y), (x + e, y + side * .1), (x + e, side), (x - e, side), (x - e, y + side * .1)])], 1); m &= q == 0
        k = 1536; C = cv2.resize(c, (k, k), interpolation=cv2.INTER_LANCZOS4).astype(float); A = cv2.GaussianBlur(cv2.resize(m.astype(np.float32), (k, k), interpolation=cv2.INTER_CUBIC), (0, 0), 1.6).clip(0, 1)[..., None]
        f = f'{out}/CH-{code}-{tag}-{view}.png'; cv2.imwrite(f, (C * A + CREAM * (1 - A)).clip(0, 255).astype(np.uint8)); done[view] = {'file': f, 'sha256': sha(f)}
    json.dump({'source': src, 'source_sha256': sha(src), 'edits': 'cut square, paper evened, floor wash and label removed, legs ' + ('moved apart' if again else 'parted') + ', enlarged', 'views': done}, open(f'{out}/reference{"-r02" if again else ""}.json', 'w'), indent=1)
