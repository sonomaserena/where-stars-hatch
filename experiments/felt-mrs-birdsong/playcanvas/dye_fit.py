"""Finds DYE for bake_maps.py: compares each cloth with the same spots on the sheet, in the engine, through the game's tone curve."""
import base64, io, json, numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
from shot import open_page, ART
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); N = ['Skin felt', 'Honey yarn', 'Silver yarn', 'Knit', 'Ribbing', 'Sage felt', 'Boot felt']
SPOTS = {0: [(0, 383, 125, 24), (0, 383, 285, 14)], 1: [(0, 195, 95, 26), (0, 555, 95, 26), (1, 300, 130, 34), (1, 470, 130, 34)], 2: [(0, 285, 100, 14), (0, 480, 100, 14), (1, 383, 265, 26)], 3: [(0, 383, 440, 60), (1, 383, 440, 60)], 4: [(0, 383, 551, 9), (1, 383, 551, 9)], 5: [(0, 310, 610, 30), (0, 455, 610, 30), (1, 310, 610, 30)], 6: [(0, 315, 715, 20), (0, 450, 715, 20), (1, 315, 715, 20)]}
art = [np.asarray(Image.open(ART % n).convert('RGB'), float) / 255 for n in ('front', 'back')]; at = lambda im, x, y, r: im[y - r:y + r, x - r:x + r].reshape(-1, 3).mean(0)
with sync_playwright() as p:
    b, pg = open_page(p, 768, 768); dye = np.ones((7, 3))
    for it in range(6):
        im = [np.asarray(Image.open(io.BytesIO(base64.b64decode(pg.evaluate("async y=>{await STUDIO.pose('Idle',0,{view:{yaw:y}});return document.getElementById('c').toDataURL('image/png')}", y).split(',')[1]))).convert('RGB'), float) / 255 for y in (0, 180)]
        A = np.array([np.mean([at(art[i], x, y, r) for i, x, y, r in SPOTS[k]], 0) for k in range(7)]); Q = np.array([np.mean([at(im[i], x, y, r) for i, x, y, r in SPOTS[k]], 0) for k in range(7)])
        print(it, 'gap out of 255', np.round(np.abs(A - Q).mean(1) * 255, 1)); step = np.clip(lin(A) / np.maximum(lin(Q), 1e-3), .6, 1.7) ** .7; dye *= step
        pg.evaluate("([n,f])=>{const S=STUDIO,l=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4,g=x=>x<=.0031308?x*12.92:1.055*x**(1/2.4)-.055;for(const m of S.cloth){const i=n.indexOf(m.name);if(i<0)continue;const d=m.diffuse;m.diffuse=new S.pc.Color(...['r','g','b'].map((k,j)=>g(l(d[k])*f[i][j])));m.update()}}", [N, step.tolist()])
    print('DYE = np.array(' + json.dumps(np.round(dye, 3).tolist()) + ')'); b.close()
