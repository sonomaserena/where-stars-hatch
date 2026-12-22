"""Sets the lights by measurement: the warm key, cool fill and warm sky that bring her closest to the sheet, front and back."""
import base64, io, numpy as np
from PIL import Image
from scipy.optimize import minimize
from playwright.sync_api import sync_playwright
from shot import open_page, ART
G = 40; art = [np.asarray(Image.open(ART % n).convert('RGB').resize((G, G), Image.BOX), float) / 255 for n in ('front', 'back')]
with sync_playwright() as p:
    b, pg = open_page(p, 320, 320)
    def look(yaw): return np.asarray(Image.open(io.BytesIO(base64.b64decode(pg.evaluate("async y=>{await STUDIO.pose('Idle',0,{view:{yaw:y}});return document.getElementById('c').toDataURL('image/png')}", yaw).split(',')[1]))).convert('RGB').resize((G, G), Image.BOX), float) / 255
    pg.evaluate("STUDIO.app.root.findByName('floor').enabled=false"); base = [look(0), look(180)]; bg = base[0][1, 1]; mask = [(np.abs(q - bg).sum(2) > .22) & (np.abs(a - a[1, 1]).sum(2) > .22) for q, a in zip(base, art)]
    def put(v):
        k, kg, kb, f, sr, sg, sb = v; pg.evaluate("([k,kg,kb,f,r,g,b])=>{const S=STUDIO,C=S.pc.Color;S.key.light.intensity=k;S.key.light.color=new C(1,kg,kb);S.fill.light.intensity=f;S.app.scene.ambientLight=new C(r,g,b)}", [float(q) for q in v])
    lo, hi = np.array([.5, .84, .70, .25, .4, .36, .32]), np.array([2, .97, .92, .9, 1, .97, .94])
    def cost(v):
        c = np.clip(v, lo, hi); put(c); e = sum((((look(y) - a) ** 2)[m] * [1, 1, 1]).mean() for y, a, m in zip((0, 180), art, mask)); warm = max(0, c[5] - c[4] + .03) + max(0, c[6] - c[5] + .03) + max(0, c[2] - c[1] + .06); return e + .5 * np.abs(v - c).sum() + .3 * warm
    x = np.array([1.1, .92, .82, .45, .74, .67, .60]); print('start', cost(x)); r = minimize(cost, x, method='Nelder-Mead', options={'maxfev': 170, 'initial_simplex': np.vstack([x] + [x + np.eye(7)[i] * d for i, d in enumerate((.3, .04, .06, .2, .12, .12, .12))])}); print('end', r.fun, np.round(np.clip(r.x, lo, hi), 3)); b.close()
