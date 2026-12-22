"""One pass of the test page at phone size: every button, every mood, a pat, page errors and overflow. Build first with build.sh.
Software rendering is slow, and the page caps each frame's step, so she moves in slow motion here. It says nothing about speed."""
import os
from playwright.sync_api import sync_playwright
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); ims=[]; E=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':375,'height':640},device_scale_factor=1,has_touch=True); pg.on('pageerror',lambda e:E.append(str(e))); pg.on('console',lambda m:E.append(m.text) if m.type=='error' else 0)
    pg.goto('file://'+HERE+'/dist/index.html'); pg.wait_for_function('window.AXO'); pg.wait_for_timeout(2500)
    def s(): pg.screenshot(path=HERE+'/dist/x.png',timeout=120000); ims.append(Image.open(HERE+'/dist/x.png').convert('RGB'))
    s()
    for m,w,n in(('walk',6000,2),('hop',2600,4),('rock',2600,2),('stretch',6500,1),('nap',9000,2)):
        pg.click(f'[data-m={m}]'); pg.wait_for_timeout(2500)
        for _ in range(n): pg.wait_for_timeout(w); s()
    pg.mouse.click(180,250); pg.wait_for_timeout(3000); s(); print('after pat',pg.get_attribute('[data-m=sit]','aria-pressed')); pg.wait_for_timeout(4000)
    for m in pg.eval_on_selector_all('[data-f]','a=>a.map(b=>b.dataset.f)'): pg.click(f'[data-f={m}]'); pg.wait_for_timeout(3600); s()
    pg.click('#front'); pg.wait_for_timeout(500)
    print('buttons outside the screen',pg.evaluate("[...document.querySelectorAll('button:not([data-f])')].filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.bottom>innerHeight}).length"),'page scrolls sideways',pg.evaluate('document.documentElement.scrollWidth>innerWidth')); b.close()
print('errors',E); n=9; o=Image.new('RGB',(375*n,640*(-(-len(ims)//n))))
for i,m in enumerate(ims): o.paste(m,(i%n*375,i//n*640))
o.save(HERE+'/dist/phone.png')
