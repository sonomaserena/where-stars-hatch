"""How her yarn compares with the sheet: the dark, middle and light of each patch, in 0 to 255. python3 yarn_fit.py round.jpg"""
import sys, numpy as np
from PIL import Image
a = np.array(Image.open(sys.argv[1]).convert('RGB'))
P = {'back honey': (2, (338, 50, 487, 186), (338, 45, 487, 150)), 'back silver': (2, (238, 261, 338, 304), (263, 231, 363, 293)), 'back knit': (2, (313, 410, 487, 521), (313, 392, 487, 517)), 'front bun': (0, (186, 62, 248, 137), (186, 70, 248, 144)), 'front bangs': (0, (472, 105, 534, 161), (472, 95, 559, 156)), 'front knit': (0, (323, 410, 472, 521), (323, 392, 472, 517)), 'front hem': (0, (286, 553, 521, 571), (286, 566, 521, 588)), 'face': (0, (330, 95, 460, 140), (330, 80, 460, 125))}
for k, (c, s, m) in P.items():
    f = lambda b, r: np.percentile(a[r * 800 + b[1]:r * 800 + b[3], c * 800 + b[0]:c * 800 + b[2]].reshape(-1, 3), (10, 50, 90), axis=0).astype(int).tolist()
    print(f'{k:12} sheet', *f(s, 0), '| hers', *f(m, 1))
