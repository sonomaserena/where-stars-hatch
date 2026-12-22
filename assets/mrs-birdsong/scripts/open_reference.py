"""Open-armed technical reference for CH-02, cut from the approved single views.

Moves nothing in the design: arms are turned out at the shoulder, the legs are parted,
the glasses (their own piece later) and the ground shadow are taken away.
Run from the repository root."""
import cv2, numpy as np, hashlib, json
SRC = 'concept-art/characters/turnarounds/CH-02-mrs-birdsong-%s.png'
OUT = 'assets/mrs-birdsong/reference/CH-02-open-%s.png'
soft = lambda m, s=1.2: cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)[..., None]

def poly(pts):
    m = np.zeros((768, 768), np.uint8); cv2.fillPoly(m, [np.int32(pts)], 1); return m
def figure(im, bg):
    return (np.abs(im.astype(int) - bg).sum(2) > 42).astype(np.uint8)
def mirror(pts): return [(767 - x, y) for x, y in pts]
def backdrop(im): return np.median(im[60:300, 20:120].reshape(-1, 3), 0)

def clear_floor(im, bg):
    """The violet ground wash: everything low that isn't boot brown."""
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); y = np.arange(768)[:, None]
    boot = ((hsv[..., 0] < 25) & (hsv[..., 1] > 95) & (hsv[..., 2] < 215)).astype(np.uint8)
    boot = cv2.morphologyEx(boot, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    boot = cv2.morphologyEx(boot, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    a = soft((y > 700) & (boot == 0), .8); return im * (1 - a) + bg * a

def open_arms(im, bg, arm, sleeve, pivot, deg):
    im = im.astype(np.float32); base = im.copy()
    fig = figure(im, bg); layers = []
    for pts, take, pv, d in ((arm, sleeve, pivot, -deg), (mirror(arm), mirror(sleeve), (767 - pivot[0], pivot[1]), deg)):
        m = poly(take) & cv2.dilate(fig, np.ones((3, 3), np.uint8))
        M = cv2.getRotationMatrix2D(pv, d, 1)
        layers.append((cv2.warpAffine(im, M, (768, 768), flags=cv2.INTER_CUBIC, borderValue=bg.tolist()),
                       cv2.warpAffine(m, M, (768, 768))))
        a = soft(cv2.dilate(poly(pts), np.ones((5, 5), np.uint8)), 1); base = base * (1 - a) + bg * a
    for w, m in layers:
        a = soft(m, .9); base = base * (1 - a) + w * a
    return base

def part_legs(im, bg):
    a = soft(poly([(383, 592), (386, 592), (399, 672), (397, 765), (371, 765), (370, 672)]), 1)
    return im * (1 - a) + bg * a

done = {}
for name in ('front', 'side', 'back'):
    im = cv2.imread(SRC % name); bg = backdrop(im); im = clear_floor(im, bg)
    if name == 'front':
        m = np.zeros((768, 768), np.uint8)
        for cx in (315, 446): cv2.ellipse(m, (cx, 209), (40, 38), 0, 0, 360, 1, 11)
        cv2.ellipse(m, (381, 212), (27, 12), 0, 180, 360, 1, 9)
        cv2.line(m, (232, 208), (276, 207), 1, 9); cv2.line(m, (486, 207), (530, 208), 1, 9)
        im = cv2.inpaint(im.clip(0, 255).astype(np.uint8), m, 6, cv2.INPAINT_TELEA)
    if name == 'side':
        a = soft(poly([(571, 150), (620, 150), (620, 245), (571, 245)]), .7)
        nose = soft(poly([(560, 200), (572, 203), (577, 215), (573, 226), (560, 228)]), .7)
        im = im * (1 - a * (1 - nose)) + bg * a * (1 - nose)
        m = np.zeros((768, 768), np.uint8); cv2.line(m, (457, 208), (535, 204), 1, 8)
        im = cv2.inpaint(im.clip(0, 255).astype(np.uint8), m, 5, cv2.INPAINT_TELEA).astype(np.float32)
        # arm lifted toward us: its old place is filled from the sweater's other side, hand seen end-on
        hand = poly([(388, 520), (398, 485), (425, 465), (470, 460), (510, 470), (520, 495), (512, 520), (505, 560), (475, 577), (440, 575), (418, 552), (400, 545)])
        patch = im.copy(); flip = np.roll(im[:, ::-1], 29, 1)       # x -> 796 - x
        near = np.roll(im, 60, 1)                                    # x -> x - 60, for the strip the mirror can't reach
        b = soft(poly([(376, 450), (412, 450), (412, 578), (376, 578)]), 3)
        a = soft(poly([(410, 450), (525, 450), (532, 578), (410, 578)]), 3)
        im = im * (1 - b) + near * b; im = im * (1 - a) + flip * a
        T = np.float32([[1, 0, -48], [0, 1, -72]])
        a = soft(cv2.warpAffine(hand, T, (768, 768)), 1); im = im * (1 - a) + cv2.warpAffine(patch, T, (768, 768)) * a
    if name != 'side':
        arm = [(262, 352), (225, 372), (140, 440), (140, 575), (226, 575), (232, 522), (243, 494), (256, 440), (280, 392)]
        # the sleeve is taken with a little sweater at the armpit, so it joins without a notch
        sleeve = [(300, 342), (262, 350), (225, 370), (140, 440), (140, 540), (165, 575), (212, 575), (224, 545), (236, 505), (262, 470), (296, 440), (312, 395)]
        im = part_legs(open_arms(im, bg, arm, sleeve, (268, 382), 36), bg)
    im = cv2.resize(im.clip(0, 255).astype(np.uint8), (1536, 1536), interpolation=cv2.INTER_LANCZOS4)
    cv2.imwrite(OUT % name, im)
    sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
    done[name] = {'source': SRC % name, 'source_sha256': sha(SRC % name), 'file': OUT % name, 'sha256': sha(OUT % name)}
json.dump({'edits': 'arms turned out 36 degrees at the shoulder (front, back); hand lifted to match (side); legs parted; glasses and ground wash removed; 2x Lanczos', 'views': done},
          open('assets/mrs-birdsong/reference/open-reference.json', 'w'), indent=1)
