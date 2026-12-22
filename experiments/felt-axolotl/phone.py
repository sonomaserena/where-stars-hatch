"""One pass of the test page at phone size: every button, a pat, page errors and overflow. Build first with build.sh."""
import os
HERE=os.path.dirname(os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
from PIL import Image
ims=[];E=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':375,'height':640},device_scale_factor=1); pg.on('pageerror',lambda e:E.append(str(e))); pg.on('console',lambda m:E.append(m.text) if m.type=='error' else 0)
    pg.goto('file://' + HERE + '/dist/index.html'); pg.wait_for_function('window.AXO'); pg.wait_for_timeout(1500)
    def s(): pg.screenshot(path=HERE + '/dist/x.png',timeout=120000); ims.append(Image.open(HERE + '/dist/x.png').convert('RGB'))
    s(); pg.click('[data-m=walk]'); pg.wait_for_timeout(5000); s(); pg.wait_for_timeout(6000); s(); pg.wait_for_timeout(6000); s(); pg.click('[data-m=nap]'); pg.wait_for_timeout(14000); s()
    pg.mouse.click(180,280); pg.wait_for_timeout(1500); s(); print('after pat', pg.get_attribute('[data-m=sit]','aria-pressed')); pg.click('[data-c="1"]'); pg.wait_for_timeout(9000); s()
    print('overflow',pg.evaluate("[...document.querySelectorAll('button')].some(b=>{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth})")); b.close()
print('errors',E); o=Image.new('RGB',(375*7,640))
for i,m in enumerate(ims): o.paste(m,(i*375,0))
o.save(HERE + '/dist/phone.png')
