"""Reduce Founder's Guide screenshots to 256-colour PNGs (G4).

Called by capture-screenshots.mjs after each run; also usable alone:
    python3 guide/tools/compress-screenshots.py guide/screenshots/ipad-help.png ...

Interface screenshots are flat colour and type, so a median-cut palette without dithering keeps text crisp
at about a quarter of the size. That matters because Help can keep every screenshot on the iPad and iPhone
for offline use. Needs Pillow. Files already in palette mode are left alone.
"""
import os
import sys

from PIL import Image


def compress(path):
    im = Image.open(path)
    if im.mode == 'P':
        return None
    before = os.path.getsize(path)
    q = im.convert('RGB').quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    q.save(path, optimize=True)
    return before, os.path.getsize(path)


if __name__ == '__main__':
    total = [0, 0]
    for p in sys.argv[1:]:
        r = compress(p)
        if r:
            total[0] += r[0]
            total[1] += r[1]
    print(f'compressed {len(sys.argv) - 1} screenshots: {total[0] // 1024} KB -> {total[1] // 1024} KB')
