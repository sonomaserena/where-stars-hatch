# Puts a mock-up into Serena's own phone screenshot: their status bar and Safari bar stay, the view between is new. python3 phone.py night|morning SHOT RENDER SKY OUT.jpg
import sys, json, subprocess, base64, io, numpy as np
from PIL import Image, ImageFilter
WHEN, SHOT, RENDER, SKY, OUT = sys.argv[1:6]; N = WHEN == 'night'; K = 1125 / 750; Z = lambda *a: tuple(round(v * K) for v in a)
sky = Image.open(SKY).convert('RGB').resize(Z(750, 1094), Image.LANCZOS); art = Image.open(RENDER).convert('RGBA').resize(Z(750, 1094), Image.LANCZOS)
yy, xx = np.mgrid[0:sky.height, 0:sky.width] / K; a = np.asarray(sky).astype(float) / 255      # soft light round the things that shine
for x, y, r, c, k in ([(150, 268, 100, (1, .93, .78), .55), (88, 742, 70, (1, .66, .55), .5), (664, 700, 70, (.62, 1, .75), .42), (375, 520, 130, (1, .75, .45), .30)] if N else [(612, 190, 85, (1, .95, .85), .5), (86, 640, 62, (1, .88, .5), .5), (152, 604, 62, (.8, .7, 1), .5), (375, 520, 120, (1, .82, .6), .22)]):
    a = 1 - (1 - a) * (1 - np.array(c) * k * np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / 2 / r / r * 2.2)[..., None])
v = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).convert('RGBA'); v.alpha_composite(art)
shine = np.asarray(art.convert('RGB')).astype(float) / 255 * (np.asarray(art)[..., 3:] / 255); hot = np.clip(shine - .86, 0, 1) * np.array([1, .8, .5]) * 3; b = np.asarray(Image.fromarray((np.clip(hot, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(11 * K))) / 255 * .30
v = Image.fromarray((np.clip(1 - (1 - np.asarray(v.convert('RGB')) / 255) * (1 - b), 0, 1) * 255).astype(np.uint8))
shot = Image.open(SHOT).convert('RGB'); top, bot = (0, 1083) if N else (40, 1134); full = shot.resize(Z(*shot.size), Image.LANCZOS); full.paste(v.crop((0, 0, *Z(750, bot - top))), Z(0, top))
q = io.BytesIO(); full.save(q, 'PNG'); W, H = full.size; y = bot - 118
svg = lambda p: f'<svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="#4a3f5c" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">{p}</svg>'
pill = 'position:absolute;height:80px;width:80px;border-radius:27px;background:#fffaf0e0;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 9px #1d143855'
html = f'<body style="margin:0;zoom:{K}"><div style="position:relative;width:750px"><img style="width:750px;display:block" src="data:image/png;base64,{base64.b64encode(q.getvalue()).decode()}">' \
  f'<div style="{pill};left:28px;top:{y}px">{svg("<path d=\'M12 3v11M7.5 10 12 14.5 16.500 10\'/><path d=\'M3.500 20c5-3.300 12-3.300 17 0\'/>")}</div><div style="{pill};right:28px;top:{y}px">{svg("<path d=\'M4 8h3.200l1.600-2.500h6.400L16.800 8H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z\'/><circle cx=\'12\' cy=\'13.200\' r=\'3.400\'/>")}</div></div>'
open(OUT + '.html', 'w').write(html)
subprocess.run(['node', '-e', f"const{{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch(),p=await b.newPage({{viewport:{{width:{W},height:{H}}}}});await p.goto('file://'+{json.dumps(OUT + '.html')});await p.screenshot({{path:{json.dumps(OUT)},type:'jpeg',quality:93}});await b.close()}})()"], check=True)
