"""Technical references for CH-01, cut from the approved single views. Run from the repository root.

UNFINISHED: the open set has gaps and stray scraps and must not be sent to Meshy. Only the plain set was used and kept.

open:  arms turned out 34 degrees at the shoulder (front, back), the near arm foreshortened to match (side), legs parted, floor wash removed.
plain: only the floor wash removed. Used once, to test Meshy's own a-pose setting against the open set.
Moves nothing in the design."""
import cv2, numpy as np, hashlib, json
SRC = 'concept-art/characters/turnarounds/CH-01-angler-%s.png'
OUT = 'assets/angler/reference/CH-01-%s-%s.png'
soft = lambda m, s=1.: cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)[..., None]
def poly(p):
    m = np.zeros((768, 768), np.uint8); cv2.fillPoly(m, [np.int32(p)], 1); return m
def clear_floor(im, bg):
    '''The violet floor wash: low, and not as strongly coloured as a honey shoe.'''
    hsv = cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_BGR2HSV)
    shoe = ((hsv[..., 0] < 28) & (hsv[..., 1] > 110)).astype(np.uint8)
    shoe = cv2.morphologyEx(cv2.morphologyEx(shoe, cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8)), cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    a = soft((np.arange(768)[:, None] > 700) & (shoe == 0), .8); return im * (1 - a) + bg * a
def arms(im, bg, sides):
    base = im.copy(); layers = []
    for s in sides:
        fig = (np.abs(im - bg).sum(2) > 42).astype(np.uint8)
        m = poly(s['take']) & cv2.dilate(fig, np.ones((3, 3), np.uint8)); M = cv2.getRotationMatrix2D(s['pivot'], s['deg'], 1)
        layers.append((cv2.warpAffine(im, M, (768, 768), flags=cv2.INTER_CUBIC, borderValue=bg.tolist()), cv2.warpAffine(m, M, (768, 768))))
        a = soft(poly(s['clear'])); base = base * (1 - a) + bg * a
    for w, m in layers:
        a = soft(m, .9); base = base * (1 - a) + w * a
    return base
DEG = 34
A = {'front': [dict(take=[(318, 326), (285, 332), (225, 395), (172, 470), (165, 560), (243, 560), (246, 497), (262, 470), (290, 440), (322, 392)], clear=[(278, 338), (225, 385), (160, 465), (160, 565), (240, 565), (243, 540), (262, 455), (284, 395)], pivot=(292, 372), deg=-DEG),
               dict(take=[(478, 326), (511, 332), (556, 395), (604, 470), (610, 560), (534, 560), (531, 497), (516, 470), (497, 440), (474, 392)], clear=[(516, 338), (556, 385), (616, 465), (616, 565), (540, 565), (540, 540), (521, 455), (505, 395)], pivot=(496, 372), deg=DEG)],
     'back':  [dict(take=[(312, 330), (285, 335), (232, 395), (168, 470), (160, 560), (238, 560), (238, 500), (258, 470), (284, 440), (314, 395)], clear=[(280, 340), (225, 390), (155, 465), (155, 565), (232, 565), (236, 540), (256, 455), (280, 395)], pivot=(290, 375), deg=-DEG),
               dict(take=[(455, 330), (482, 335), (535, 395), (594, 470), (600, 560), (528, 560), (524, 500), (506, 470), (480, 440), (452, 395)], clear=[(487, 340), (540, 390), (606, 465), (606, 565), (532, 565), (526, 540), (508, 455), (484, 395)], pivot=(474, 375), deg=DEG)]}
def side(im, bg):
    # the arm's old place takes cardigan from behind it, hem and stitching included; then the arm goes back, shorter
    arm = poly([(334, 352), (362, 340), (392, 344), (408, 372), (424, 430), (448, 490), (440, 520), (442, 562), (400, 572), (364, 560), (360, 520), (344, 500), (334, 430)]) if False else poly([(345, 350), (380, 340), (420, 350), (446, 400), (452, 505), (446, 520), (446, 562), (405, 572), (362, 560), (362, 522), (345, 500), (338, 420)])
    filled = im.copy()
    for dx in (55, 85):
        a = soft(poly([(395 - (85 - dx), 395), (452, 395), (452, 575), (355, 575), (340, 440)]) & arm, 3) if dx == 85 else soft(arm, 2)
        filled = filled * (1 - a) + np.roll(im, dx, 1) * a
    top, k = 352, .62; M = np.float32([[1, 0, 0], [0, k, top * (1 - k)]])
    a = soft(cv2.warpAffine(arm, M, (768, 768)), 1); return filled * (1 - a) + cv2.warpAffine(im, M, (768, 768), flags=cv2.INTER_AREA) * a
done = {}; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
for v in ('front', 'side', 'back'):
    im = cv2.imread(SRC % v).astype(np.float32); bg = np.median(im[60:300, 20:120].reshape(-1, 3), 0); im = clear_floor(im, bg)
    o = side(im, bg) if v == 'side' else arms(im, bg, A[v])
    if v != 'side':
        x = 398 if v == 'front' else 382; a = soft(poly([(x - 1, 560), (x + 1, 560), (x + 8, 660), (x + 7, 765), (x - 7, 765), (x - 8, 660)])); o = o * (1 - a) + bg * a
    for kind, p in (('plain', im), ('open', o)):
        f = OUT % (kind, v); cv2.imwrite(f, cv2.resize(p.clip(0, 255).astype(np.uint8), (1536, 1536), interpolation=cv2.INTER_LANCZOS4))
        done[f'{kind}-{v}'] = {'source': SRC % v, 'source_sha256': sha(SRC % v), 'file': f, 'sha256': sha(f)}
json.dump({'edits': __doc__.strip(), 'views': done}, open('assets/angler/reference/reference.json', 'w'), indent=1)
