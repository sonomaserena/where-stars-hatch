"""Cut the Starpost mailbox (PRP-023) out of Serena's sheet as three pictures for sculpting: the empty box on its post, its door
square-on, and the flag. The letter is painted out, because a letter is something that comes and goes.
    pip install opencv-python-headless pillow && python3 experiments/lookdev-room/cut_mailbox.py"""
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter
K = 4; X0, Y0, X1, Y1 = 820, 130, 1310, 870; SHEET = 'concept-art/places/PRP-023-mailbox-function-r01.png'
art = Image.open(SHEET).convert('RGB').crop((X0, Y0, X1, Y1)); art = art.resize((art.width * K, art.height * K), Image.LANCZOS)
at = lambda P: [((x - X0) * K, (y - Y0) * K) for x, y in P]
def mask(*polys, grow=0):
    m = Image.new('L', art.size, 0); d = ImageDraw.Draw(m)
    for p in polys: d.polygon(at(p), fill=255)
    return m.filter(ImageFilter.MaxFilter(2 * grow + 1)) if grow else m
def card(im, m, name):      # on plain cream, square, with room round it
    b = m.getbbox(); im, m = im.crop(b), m.crop(b).filter(ImageFilter.GaussianBlur(2)); side = int(max(im.size) * 1.14); out = Image.new('RGB', (side, side), '#f4ecdf'); out.paste(im, ((side - im.width) // 2, (side - im.height) // 2), m)
    out.resize((1280, 1280), Image.LANCZOS).save(f'assets/starpost/reference/{name}.jpg', quality=95)
def fill(im, hole, src):      # cover a hole: the light and shade carry across it, and the paint's grain comes from somewhere plain
    k = 0.25; small = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS); h = np.asarray(hole.resize(small.size)) > 20; h = cv2.dilate(h.astype('u1'), np.ones((5, 5))); base = cv2.inpaint(np.asarray(small), h, 6, cv2.INPAINT_TELEA); base = cv2.resize(cv2.GaussianBlur(base, (0, 0), 4), im.size, interpolation=cv2.INTER_CUBIC).astype(float)
    a, b = at([src[:2], src[2:]]); t = np.asarray(im.crop((int(a[0]), int(a[1]), int(b[0]), int(b[1])))).astype(float); t = t - cv2.GaussianBlur(t, (0, 0), 14); t = np.block([[[t], [t[:, ::-1]]], [[t[::-1]], [t[::-1, ::-1]]]]); n = (im.height // t.shape[0] + 1, im.width // t.shape[1] + 1, 1)
    big = Image.fromarray((base + np.tile(t, n)[:im.height, :im.width]).clip(0, 255).astype('u1')); return Image.composite(big, im, hole.filter(ImageFilter.GaussianBlur(5)))

# ---- the flag: pole, ball, pennant and the brass plate it turns on
FLAG = [(1131, 151), (1136, 149), (1142, 151), (1146, 156), (1144, 165), (1180, 163), (1212, 167), (1237, 163.5), (1218, 200), (1235.5, 230), (1200, 235), (1146, 244.5), (1143, 250), (1143.5, 375), (1148, 383), (1148, 393), (1145, 400), (1145, 418), (1138, 425), (1127, 424), (1118, 420), (1119, 374), (1132, 373), (1132, 300), (1133, 246), (1131, 240), (1131, 166), (1129, 160)]
card(art, mask(FLAG), 'flag')

# ---- the box: flag taken off, hinges off, the door out and a dark hollow behind it
side = fill(art, mask([(1130, 254), (1146, 254), (1146, 330), (1130, 330)], grow=6), (1152, 268, 1200, 312))
side = fill(side, mask([(1100, 344), (1151, 344), (1151, 429), (1100, 429)], [(1100, 506), (1128, 506), (1128, 548), (1106, 548), (1106, 540), (1100, 540)], grow=2), (1160, 360, 1245, 520)); d = ImageDraw.Draw(side)
band = side.crop([int(v) for p in at([(1152, 322), (1186, 346)]) for v in p]); side.paste(band.resize((int(56 * K), band.height)), tuple(int(v) for v in at([(1109, 321.5)])[0])); d = ImageDraw.Draw(side)
arch = [(890, 561), (889.5, 335), (893, 318), (903, 299), (918, 283), (938, 272), (960, 266), (982, 265), (1006, 269), (1030, 279), (1050, 294), (1065, 312), (1074, 332), (1076, 350), (1075, 575)]; inner = [(906, 541), (906, 345), (911, 327), (922, 309), (940, 295), (962, 288), (984, 287), (1006, 291), (1027, 300), (1045, 315), (1058, 334), (1066, 352), (1067, 552)]
# the doorway is left as one plain sunk panel, so it can be lifted out of the sculpt in one piece
flat = Image.new('RGB', art.size, '#36445c'); q = ImageDraw.Draw(flat); w = side.crop([int(v) for p in at([(1160, 360), (1245, 520)]) for v in p]); g = np.asarray(w).astype(float); g = Image.fromarray((g - cv2.GaussianBlur(g, (0, 0), 14) + [54, 68, 92]).clip(0, 255).astype('u1'))
for i in range(6):
    for j in range(5): flat.paste(g if (i + j) % 2 else g.transpose(Image.FLIP_LEFT_RIGHT), (int(at([(880, 260)])[0][0]) + i * g.width, int(at([(880, 260)])[0][1]) + j * g.height))
box = Image.composite(flat, side, mask([(890, 561)] + arch[1:]).filter(ImageFilter.GaussianBlur(3))); d = ImageDraw.Draw(box); d.line(at(arch + arch[:1]), fill='#10151f', width=12, joint='curve')
ROOF = [(849, 331), (855, 326), (862, 321), (870, 305), (881, 283), (897, 265), (919, 249), (945, 239), (972, 234), (1000, 235.5), (1040, 243), (1100, 250), (1160, 256), (1186, 254), (1210, 259), (1235, 273), (1254, 297), (1262, 321), (1282, 328), (1284, 333), (1281, 345), (1270, 346.5)]
card(box, mask(ROOF + [(1268, 548), (1258, 551), (1207, 560), (1206, 570), (1170, 612), (1160, 630), (1156, 700), (1156.5, 776), (1057.5, 772), (1057, 700), (1056, 664), (1047, 640), (1027, 612), (1004, 586), (994, 583), (994, 567), (874, 559), (875, 345), (856, 346), (850, 341)]), 'box')

# ---- the door, turned to face us
W, H = 900, 1053; T = 90; quad = np.float32(at([(890, 333.5), (1077, 328.5), (1075.5, 574), (890, 559.5)])); M = cv2.getPerspectiveTransform(quad, np.float32([[T, 420], [T + W, 420], [T + W, 420 + H], [T, 420 + H]]))
flatten = lambda im: cv2.warpPerspective(np.asarray(im), M, (W + 2 * T, 420 + H + 60), flags=cv2.INTER_AREA)
door = flatten(art); cloth = door[960:1240, 735:885]; big = np.tile(np.block([[[cloth], [cloth[:, ::-1]]], [[cloth[::-1]], [cloth[::-1, ::-1]]]]), (4, 5, 1))[:door.shape[0], :door.shape[1]]
hole = np.zeros(door.shape[:2], 'u1'); cv2.fillPoly(hole, [np.int32([(80, 455), (150, 385), (930, 385), (990, 455), (990, 640), (945, 760), (760, 740), (600, 700), (560, 690), (520, 690), (480, 700), (320, 740), (135, 760), (80, 640)])], 255); hole = cv2.GaussianBlur(hole, (0, 0), 5)[..., None] / 255.; door = (door * (1 - hole) + big * hole * 1.02).clip(0, 255).astype('u1')
im = Image.fromarray(door); d = ImageDraw.Draw(im); line = lambda P, w, dark='#16202f', pale='#8a6b4a': (d.line(P, fill=dark, width=w, joint='curve'), d.line([(x - 5, y - 6) for x, y in P], fill=pale, width=4, joint='curve'))
for r, y in ((372, 720),): line([(540 - r * np.cos(a), y - (r * 0.30 if r > 400 else r * 0.27) * np.sin(a)) for a in np.linspace(0, np.pi, 60)], 9); line([(540 - r, y), (540 - r, y + 70)], 9); line([(540 + r, y), (540 + r, y + 70)], 9)
line([(100, 372), (980, 372)], 7); d.rounded_rectangle((180, 408, 900, 528), 18, fill='#8a6b4a'); d.rounded_rectangle((190, 418, 890, 518), 14, fill='#0c0d12')
m = Image.new('L', im.size, 0); q = ImageDraw.Draw(m); q.polygon([(92, 1468), (92, 450)] + [(540 - 448 * np.cos(a), 450 - 345 * np.sin(a)) for a in np.linspace(0, np.pi, 60)] + [(988, 1468)], fill=255); card(im, m, 'door')
