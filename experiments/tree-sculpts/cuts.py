"""Pictures for Meshy, cut from approved sheets: six tree trunks, the star lantern, a stone and a cluster of mushrooms.
From the repository root: python3 experiments/tree-sculpts/cuts.py
A trunk is cut just above its first fork, because the boughs are grown in code. T05 keeps the stone at its root: the real stone sits over that lump. Everything lands on plain cream, enlarged."""
import cv2, numpy as np, os
from scipy import ndimage as nd
E, P, CREAM, S = 'concept-art/environment/', 'concept-art/places/', np.array([215., 236., 253.]), 6
def cut(sheet, out, box=None, keep=None, drop=(), low=60, holes=(), solid=False, k=1536, fill=.86):
    pts = np.array(keep if keep else [box[:2], box[2:]]); (x0, y0), (x1, y1) = pts.min(0) - 6, pts.max(0) + 6
    c = cv2.resize(cv2.imread(sheet)[y0:y1, x0:x1], None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC); q = lambda p: np.int32([[(x - x0) * S, (y - y0) * S] for x, y in p]); area = lambda p: cv2.fillPoly(np.zeros(c.shape[:2], np.uint8), [q(p)], 1) > 0
    paper = np.median(np.concatenate([c[:18].reshape(-1, 3), c[:, :18].reshape(-1, 3), c[:, -18:].reshape(-1, 3)]), 0); m = np.abs(c.astype(int) - paper).sum(2) > low
    if keep: m = area(keep) & (m | solid)
    for p in drop: m &= ~area(p)
    m = nd.binary_closing(m, iterations=4); l, n = nd.label(m); m = l == 1 + np.argmax(nd.sum(m, l, range(1, n + 1))); l, n = nd.label(~m); out_ = {l[0, 0], l[0, -1], l[-1, 0], l[-1, -1]} | {l[(y - y0) * S, (x - x0) * S] for x, y in holes}; m = ~np.isin(l, list(out_)) | m & ~np.isin(l, list(out_)); m = nd.binary_opening(m, iterations=3)
    a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2.5); ys, xs = np.nonzero(a > .5); s = fill * k / max(np.ptp(ys), np.ptp(xs)); M = np.float32([[s, 0, k / 2 - s * (xs.min() + xs.max()) / 2], [0, s, k / 2 - s * (ys.min() + ys.max()) / 2]])
    A = cv2.warpAffine(a, M, (k, k))[..., None].clip(0, 1); C = cv2.warpAffine(c.astype(np.float32), M, (k, k), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); os.makedirs(os.path.dirname('assets/' + out), exist_ok=True); cv2.imwrite(f'assets/{out}.jpg', (C * A + CREAM * (1 - A)).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
T = 'trees/reference/'
cut(E + 'T01-species-turnaround-r01.png', T + 'T01-front', keep=[(52, 727), (52, 711), (84, 699), (92, 690), (90, 676), (95, 662), (104, 648), (111, 640), (112, 632), (128, 632), (124, 650), (123, 664), (118, 680), (128, 700), (172, 714), (172, 727)])
cut(E + 'T01-species-turnaround-r01.png', T + 'T01-side', keep=[(232, 727), (232, 711), (258, 698), (258, 686), (276, 670), (281, 654), (287, 648), (288, 640), (307, 640), (308, 652), (312, 662), (298, 688), (293, 700), (332, 714), (332, 727)])
cut(E + 'T02-species-turnaround-r01-corrected.png', T + 'T02-front', keep=[(1236, 491), (1236, 478), (1268, 462), (1274, 445), (1296, 424), (1322, 407), (1342, 399), (1354, 410), (1336, 424), (1324, 440), (1324, 460), (1366, 478), (1366, 491)], low=50)
cut(E + 'T02-species-turnaround-r01-corrected.png', T + 'T02-side', keep=[(216, 721), (216, 711), (244, 700), (242, 680), (254, 658), (264, 644), (283, 652), (271, 668), (274, 685), (326, 712), (326, 721)], low=50)
cut(E + 'T03-species-turnaround-r01.png', T + 'T03-front', keep=[(132, 937), (132, 920), (170, 898), (205, 876), (213, 858), (222, 838), (240, 842), (247, 836), (247, 806), (283, 806), (281, 824), (284, 836), (283, 856), (268, 878), (264, 895), (318, 920), (318, 937)])
cut(E + 'T03-species-turnaround-r01.png', T + 'T03-side', keep=[(902, 313), (902, 296), (945, 280), (975, 260), (978, 240), (984, 224), (1030, 224), (1027, 250), (1016, 284), (1044, 300), (1044, 313)])
cut(E + 'T04-species-turnaround-r01.png', T + 'T04-front', keep=[(1236, 545), (1236, 534), (1258, 505), (1263, 482), (1266, 464), (1271, 436), (1295, 436), (1294, 458), (1297, 478), (1302, 500), (1326, 534), (1326, 545)])
cut(E + 'T04-species-turnaround-r01.png', T + 'T04-side', keep=[(240, 753), (240, 744), (258, 722), (261, 700), (264, 678), (281, 678), (282, 700), (288, 722), (305, 744), (305, 753)])
cut(E + 'T05-species-turnaround-r01.png', T + 'T05-front', keep=[(1186, 561), (1186, 556), (1222, 540), (1252, 530), (1278, 506), (1281, 490), (1302, 464), (1330, 454), (1352, 434), (1376, 455), (1352, 476), (1340, 498), (1362, 517), (1412, 527), (1462, 554), (1462, 561)], low=70)
cut(E + 'T05-species-turnaround-r01.png', T + 'T05-side', keep=[(242, 748), (242, 742), (262, 728), (273, 710), (267, 696), (284, 674), (296, 658), (310, 672), (304, 688), (297, 703), (322, 724), (348, 742), (348, 748)], low=70)
cut(E + 'T06-species-turnaround-r01.png', T + 'T06-front', keep=[(1270, 603), (1272, 575), (1284, 552), (1296, 536), (1312, 520), (1312, 508), (1332, 508), (1330, 528), (1318, 545), (1306, 558), (1303, 575), (1326, 603)])
cut(E + 'T06-species-turnaround-r01.png', T + 'T06-side', keep=[(260, 780), (260, 757), (270, 744), (281, 734), (277, 722), (264, 712), (264, 702), (278, 702), (282, 712), (296, 726), (296, 740), (282, 752), (281, 764), (292, 780)])
# T07: nearly the whole trunk is behind the pads, so this is the stump of it, off the autumn and spring trees. Bark is told from paper by its
# colour, and where a pad hangs in front, the bark below is mirrored up behind it
def stump(out, x0, y0, x1, y1, k=1536, fill=.86):
    c = cv2.resize(cv2.imread(E + 'T07-species-turnaround-r01.png')[y0:y1, x0:x1], None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC); b, g, r = [c[..., i].astype(int) for i in range(3)]
    pad = nd.binary_dilation(nd.binary_opening((g > r - 12) & (b < g - 18), iterations=2), iterations=7) & (np.arange(c.shape[0])[:, None] < .42 * c.shape[0])
    for x in range(c.shape[1]):
        q = np.nonzero(pad[:, x])[0]
        if len(q): e = q.max() + 1; c[:e, x] = c[np.minimum(2 * e - np.arange(e), c.shape[0] - 1), x]
    b, g, r = [c[..., i].astype(int) for i in range(3)]; m = ((r - b > 66) | (r + g + b < 250)) & (r > g + 8) & (r + g + b < 460); m = nd.binary_closing(nd.binary_opening(m, iterations=2), iterations=10); l, n = nd.label(m); m = nd.binary_fill_holes(l == 1 + np.argmax(nd.sum(m, l, range(1, n + 1))))
    a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2.5); ys, xs = np.nonzero(a > .5); s = fill * k / max(np.ptp(ys), np.ptp(xs)); M = np.float32([[s, 0, k / 2 - s * (xs.min() + xs.max()) / 2], [0, s, k / 2 - s * (ys.min() + ys.max()) / 2]])
    A = cv2.warpAffine(a, M, (k, k))[..., None].clip(0, 1); C = cv2.warpAffine(c.astype(np.float32), M, (k, k), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); cv2.imwrite(f'assets/{out}.jpg', (C * A + CREAM * (1 - A)).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
stump(T + 'T07-front', 1082, 586, 1252, 646); stump(T + 'T07-side', 236, 586, 402, 646)
L = P + 'PRP-008-light-and-mount-r01.png'
for n, b in dict(front=(50, 98, 174, 318), quarter=(214, 98, 344, 322), side=(392, 98, 508, 318), back=(548, 98, 666, 318)).items(): cut(L, 'lantern/reference/PRP-008-' + n, box=b, holes=[((b[0] + b[2]) // 2, 130)], low=110)
for n, b in dict(front=(224, 170, 442, 294), rear=(458, 170, 668, 294), side=(700, 164, 818, 294), quarter=(852, 166, 1060, 296)).items(): cut(E + 'COL-005-overview-r01.png', 'stone/reference/NAT-001-' + n, box=b, low=95)
for n, b in dict(front=(166, 118, 448, 280), side=(462, 118, 684, 280), back=(700, 118, 948, 280), quarter=(966, 118, 1210, 280)).items(): cut(E + 'BOT-025-species-study-r01.png', 'mushrooms/reference/BOT-025-' + n, box=b, low=110)
