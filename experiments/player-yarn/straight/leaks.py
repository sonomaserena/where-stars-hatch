"""Looks for daylight through a finished style, against a green backdrop: python3 experiments/player-yarn/straight/leaks.py bob
Lists every patch of green shut in on all sides, with its place in the picture. The open space between hair, neck and shoulder can be one too, so look at any it finds."""
import json, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import label
HERE = Path(__file__).resolve().parent; style = sys.argv[1]; views = [(y, p) for p in (-12, 5, 40) for y in range(-180, 180, 45)] + [(-20, 2), (-35, 2), (20, 2), (35, 2)]
with tempfile.TemporaryDirectory() as t:
    plan = [[dict(style=style, skin='deep', colour='honey'), dict(yaw=y, pitch=p, zoom=1.7, y=1.4, back='#00ff00')] for y, p in views]; subprocess.run([sys.executable, str(HERE.parent / 'studio.py'), t + '/l.png', json.dumps(plan), '4', str(HERE / 'light')], check=True); im = np.asarray(Image.open(t + '/l.png').convert('RGB')).astype(int)
    if len(sys.argv) > 2: Image.open(t + '/l.png').save(sys.argv[2])
total = 0
for i, (y, p) in enumerate(views):
    a = im[i // 4 * 640:i // 4 * 640 + 640, i % 4 * 640:i % 4 * 640 + 640]; g = (a[..., 1] > 150) & (a[..., 0] < 90) & (a[..., 2] < 90); l, n = label(g); edge = set(np.r_[l[0], l[-1], l[:, 0], l[:, -1]])
    for k in range(1, n + 1):
        q = np.argwhere(l == k)
        if k not in edge and len(q) > 2: total += len(q); print(f'yaw {y} pitch {p}: {len(q)} pixels at', q.mean(0).round()[::-1])
print(total, 'pixels in', len(views), 'views')
