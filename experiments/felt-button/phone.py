"""One pass of the test page at phone size: every button, a drag, page errors and overflow. Build first with build.sh.
Software rendering is slow, and the page caps each frame's step, so he moves in slow motion here. This says nothing about speed on a phone."""
import os
from playwright.sync_api import sync_playwright
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); ims=[]; E=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':375,'height':640},device_scale_factor=1,has_touch=True); pg.on('pageerror',lambda e:E.append(str(e))); pg.on('console',lambda m:E.append(m.text) if m.type=='error' else 0)
    pg.goto('file://'+HERE+'/dist/index.html'); pg.wait_for_timeout(5000)
    def s(): pg.screenshot(path=HERE+'/dist/p.png',timeout=120000); ims.append(Image.open(HERE+'/dist/p.png').convert('RGB'))
    s()
    for q in [f'[data-f={k}]' for k in pg.eval_on_selector_all('[data-f]','a=>a.map(b=>b.dataset.f)')]+[f'[data-m={k}]' for k in('pebble','letter','perch','turn','back','shake')]+['[data-m=hop]','[data-m=fly]','[data-m=nap]','[data-m=stand]']: pg.click(q); pg.wait_for_timeout(16000 if 'letter' in q or 'pebble' in q or 'perch' in q else 9000 if 'nap' in q else 5000); s()
    pg.mouse.move(180,250); pg.mouse.down(); pg.mouse.move(300,250,steps=5); pg.mouse.up(); pg.wait_for_timeout(1500); s(); pg.click('#front')
    for w,h in((375,640),(393,760),(430,850)): pg.set_viewport_size({'width':w,'height':h}); pg.wait_for_timeout(1200); print(w,h,'buttons off the screen',pg.evaluate("[...document.querySelectorAll('button')].filter(b=>!b.closest('.row')).filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.bottom>innerHeight}).length"),'scrolls sideways',pg.evaluate('document.documentElement.scrollWidth>innerWidth'))
    b.close()
print('errors',E); n=6; o=Image.new('RGB',(375*n,640*(-(-len(ims)//n))))
for i,m in enumerate(ims): o.paste(m,(i%n*375,i//n*640))
o.save(HERE+'/dist/phone.png')
