"""Stills of the test page. shots([js, ...]) returns pictures; run it alone for the sheet comparison. Build first with build.sh."""
import os, io, base64, sys
from playwright.sync_api import sync_playwright
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ART = HERE + '/../../concept-art/characters/turnarounds/CH-02-mrs-birdsong-%s.png'
def shots(jobs, w=800, h=800, dpr=1):
    r = []
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': w, 'height': h})
        pg.on('console', lambda m: print('LOG', m.text[:1800]) if 'Driver' not in m.text else 0); pg.on('pageerror', lambda e: print('ERR', str(e)[:900]))
        pg.goto('file://' + HERE + '/dist/test.html'); pg.wait_for_function('window.BIRD', timeout=120000); pg.evaluate(f'BIRD.size({w},{h},{dpr})')
        for j in jobs: r.append(Image.open(io.BytesIO(base64.b64decode(pg.evaluate(f"({j},document.getElementById('c').toDataURL('image/png'))").split(',')[1]))).convert('RGB'))
        print(pg.evaluate('JSON.stringify(BIRD.info())')); b.close()
    return r
def beside(out):
    im = shots(['BIRD.look(0,-.087,1,.958),BIRD.show("Idle",0)', 'BIRD.look(Math.PI/2*-1,-.087,1,.958),BIRD.show("Idle",0)', 'BIRD.look(Math.PI,-.087,1,.958),BIRD.show("Idle",0)'])
    s = Image.new('RGB', (2400, 1600))
    for i, n in enumerate(('front', 'side', 'back')): s.paste(Image.open(ART % n).convert('RGB').resize((800, 800), 3), (800 * i, 0)); s.paste(im[i], (800 * i, 800))
    s.save(out, quality=90)
def round_():
    beside(HERE + '/dist/beside.jpg')
    im = shots(['BIRD.look(.15,0,2.3,1.42),BIRD.show("Idle",0)', 'BIRD.look(.3,0,2.3,.75),BIRD.show("Idle",0)', 'BIRD.look(-.5,0,2.3,.38),BIRD.show("Idle",0)', 'BIRD.look(2.4,0,2.0,1.45),BIRD.show("Idle",0)'])
    s = Image.new('RGB', (1600, 1600)); [s.paste(m, (800 * (i % 2), 800 * (i // 2))) for i, m in enumerate(im)]; s.save(HERE + '/dist/near.jpg', quality=92)
if __name__ == '__main__': round_()
