"""One pass of the page at phone size: every button, page errors, overflow. Software rendering, so it says nothing about speed."""
import os
from playwright.sync_api import sync_playwright
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ims, E = [], []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 375, 'height': 640}, has_touch=True)
    pg.on('pageerror', lambda e: E.append(str(e))); pg.on('console', lambda m: E.append(m.text) if m.type == 'error' else 0)
    pg.goto('file://' + HERE + '/dist/index.html'); pg.wait_for_function('window.BIRD'); pg.wait_for_timeout(2500)
    def s(): pg.screenshot(path=HERE + '/dist/x.png', timeout=120000); ims.append(Image.open(HERE + '/dist/x.png').convert('RGB'))
    s()
    for m, w in (('[data-m=walk]', 6000), ('[data-m=wave]', 6000), ('[data-m=peek]', 7000), ('#close', 2500)): pg.click(m); pg.wait_for_timeout(w); s()
    pg.mouse.move(180, 250); pg.mouse.down(); pg.mouse.move(320, 250, steps=5); pg.mouse.up(); pg.wait_for_timeout(1500); s(); pg.click('#front'); pg.click('[data-m=stand]')
    for w, h in ((375, 640), (393, 760), (430, 850)):
        pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(900); print(w, h, 'outside', pg.evaluate("[...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.bottom>innerHeight}).length"))
    pg.wait_for_timeout(2500); s(); b.close()
print('errors', E); o = Image.new('RGB', (375 * len(ims), 850), 'white'); [o.paste(m, (375 * i, 0)) for i, m in enumerate(ims)]; o.save(HERE + '/dist/phone.png')
