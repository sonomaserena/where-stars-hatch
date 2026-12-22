"""One pass of the test page at phone size: every button, every mood, a pat, page errors and overflow. Build first with build.sh.
Software rendering is slow, and the page caps each frame's step, so she moves in slow motion here. This says nothing about speed on a phone."""
import os
from playwright.sync_api import sync_playwright
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); ims=[]; E=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':375,'height':640},device_scale_factor=1,has_touch=True); pg.on('pageerror',lambda e:E.append(str(e))); pg.on('console',lambda m:E.append(m.text) if m.type=='error' else 0)
    pg.goto('file://'+HERE+'/dist/index.html'); pg.wait_for_function('window.BEAR'); pg.wait_for_timeout(2500)
    def s(): pg.screenshot(path=HERE+'/dist/x.png',timeout=120000); ims.append(Image.open(HERE+'/dist/x.png').convert('RGB'))
    s(); pg.click('[data-m=hop]')
    for _ in range(5): pg.wait_for_timeout(2600); s()
    pg.click('[data-m=nap]'); pg.wait_for_timeout(16000); s(); pg.mouse.click(180,300); pg.wait_for_timeout(3500); s(); print('after pat', pg.get_attribute('[data-m=sit]','aria-pressed'))
    pg.click('[data-m=stretch]'); pg.wait_for_timeout(6000); s(); pg.click('[data-m=sit]'); pg.wait_for_timeout(2500)
    for m in pg.eval_on_selector_all('[data-f]','a=>a.map(b=>b.dataset.f)'): pg.click(f'[data-f={m}]'); pg.wait_for_timeout(4200); s()
    pg.mouse.move(180,250); pg.mouse.down(); pg.mouse.move(330,250,steps=6); pg.mouse.up(); pg.wait_for_timeout(1500); s(); pg.click('#front'); pg.wait_for_timeout(800)
    print('buttons outside the screen',pg.evaluate("[...document.querySelectorAll('button:not([data-f])')].filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.bottom>innerHeight}).length"),'smallest button',pg.evaluate("Math.min(...[...document.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height))"),'page scrolls sideways',pg.evaluate('document.documentElement.scrollWidth>innerWidth')); b.close()
print('errors',E); n=8; o=Image.new('RGB',(375*n,640*(-(-len(ims)//n))))
for i,m in enumerate(ims): o.paste(m,(i%n*375,i//n*640))
o.save(HERE+'/dist/phone.png')
