"""The review picture, the light copy beside the approved sheet: python3 experiments/player-yarn/straight/look.py bob OUT.jpg [colour] [quick]"""
import json, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[2]; style, out = sys.argv[1:3]; colour = sys.argv[3] if len(sys.argv) > 3 else 'honey'; quick = 'quick' in sys.argv
NAME, crop = {'bob': ('Bob', (52, 133, 382, 413)), 'straight': ('Long straight', (792, 440, 1122, 720))}[style]; W, G = 560, 12; heads = ['Approved sheet', 'Three-quarter', 'Front', 'Side', 'Back', 'Close up']
views = [dict(yaw=y, zoom=1.485, y=1.40) if style == 'bob' else dict(yaw=y, zoom=1.42, y=1.25) for y in (-35, 0, -90, 180)] + [dict(yaw=-50, zoom=2.7, y=1.37, x=-.10)]; plan = [[dict(style=style, skin=s, colour=c), v] for s, c in ([('deep', colour)] if quick else [('deep', 'honey'), ('light', 'honey'), ('light', 'dark-brown')]) for v in views]
with tempfile.TemporaryDirectory() as t: subprocess.run([sys.executable, str(HERE.parent / 'studio.py'), t + '/s.png', json.dumps(plan), '5', str(HERE / 'light')], check=True); g = Image.open(t + '/s.png').convert('RGB')
font = lambda n, b='': ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{b}.ttf', n); rows = len(plan) // 5; im = Image.new('RGB', (110 + 6 * (W + G), 150 + rows * (W + G) + 60), '#fff9ee'); d = ImageDraw.Draw(im); ink = '#3b2338'
d.text((30, 24), NAME, ink, font(46, '-Bold')); [d.text((110 + i * (W + G) + W / 2, 122), h, ink, font(24, '-Bold'), anchor='mm') for i, h in enumerate(heads)]
s = Image.open(ROOT / 'concept-art/wardrobe/CH-11-collection-r01-page-2.png').convert('RGB').crop(crop); s = s.resize((W, W * s.height // s.width), 3)
for r in range(rows):
    y = 150 + r * (W + G); d.text((20, y + W / 2), ['Deep', 'Light', 'Light\ndark\nbrown'][r], ink, font(24, '-Bold'), anchor='lm'); im.paste(s, (110, y + (W - s.height) // 2))
    for c in range(5): im.paste(g.crop((c * 640, r * 640, c * 640 + 640, r * 640 + 640)).resize((W, W), 3), (110 + (c + 1) * (W + G), y))
d.text((30, im.height - 42), 'CH-11 shows only the three-quarter view. The front, side, back and close up are our reading of it.', '#7a4a1c', font(22)); im.save(out, quality=90)
