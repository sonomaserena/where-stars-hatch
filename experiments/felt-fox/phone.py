"""One pass of the test page at phone size: every button, every mood, a pat, page errors and overflow. Build first with build.sh.
Software rendering is slow, and the page caps each frame's step, so it moves in slow motion here. It says nothing about speed."""
import os
from playwright.sync_api import sync_playwright
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); ims=[]; E=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':375,'height':640},device_scale_factor=1,has_touch=True); pg.on('pageerror',lambda e:E.append(str(e))); pg.on('console',lambda m:E.append(m.text) if m.type=='error' else 0)
    pg.goto('file://'+HERE+'/dist/index.html'); pg.wait_for_function('window.FOX'); pg.wait_for_timeout(2500)
    def s(): pg.screenshot(path=HERE+'/dist/x.png',timeout=120000); ims.append(Image.open(HERE+'/dist/x.png').convert('RGB'))
    s()
    for m,w,n in(('walk',5000,3),('hop',3000,4),('pounce',3000,5),('stretch',6500,1),('swish',4500,2),('nap',9000,2)):
        pg.click(f'[data-m={m}]'); pg.wait_for_timeout(3000)
        for _ in range(n): pg.wait_for_timeout(w); s()
    pg.mouse.click(180,250); pg.wait_for_timeout(5000); s(); print('after pat',pg.get_attribute('[data-m=sit]','aria-pressed')); pg.wait_for_timeout(4000)
    for m in pg.eval_on_selector_all('[data-f]','a=>a.map(b=>b.dataset.f)'): pg.click(f'[data-f={m}]'); pg.wait_for_timeout(3600); s()
    pg.mouse.move(180,250); pg.mouse.down(); pg.mouse.move(330,250,steps=6); pg.mouse.up(); pg.wait_for_timeout(1500); s(); pg.click('#front'); pg.wait_for_timeout(500)
    for w,h in((375,640),(393,760),(430,850)):
        pg.set_viewport_size({'width':w,'height':h}); pg.wait_for_timeout(900)
        print(w,h,'buttons outside the screen',pg.evaluate("[...document.querySelectorAll('button:not([data-f])')].filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.bottom>innerHeight}).length"),'smallest button',pg.evaluate("Math.min(...[...document.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height))"),'page scrolls sideways',pg.evaluate('document.documentElement.scrollWidth>innerWidth'))
    pg.screenshot(path=HERE+'/dist/tall.png'); b.close()
print('errors',E); n=10; o=Image.new('RGB',(375*n,640*(-(-len(ims)//n))))
for i,m in enumerate(ims): o.paste(m,(i%n*375,i//n*640))
o.save(HERE+'/dist/phone.png')
