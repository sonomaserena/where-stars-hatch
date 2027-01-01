"""Stills of the test page for judging a round: run(["BUNNY.show(...)"], ...) then sheet(...). Build first with build.sh."""
import os
import base64,io,json
HERE='file://'+os.path.dirname(os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
from PIL import Image
def run(jobs,dpr=1,w=720,h=1280,wear=None):
    r=[]
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=b.new_page(viewport={'width':w,'height':h})
        pg.on('console',lambda m:print('LOG',m.text[:1500]) if 'Driver' not in m.text else 0); pg.on('pageerror',lambda e:print('ERR',str(e)[:900]))
        if wear: pg.add_init_script('window.__WEAR='+json.dumps(wear))
        pg.goto(HERE + '/dist/test.html'); pg.wait_for_function('window.BUNNY',timeout=15000); pg.evaluate(f'BUNNY.size({w},{h},{dpr})')
        for js in jobs:
            d=pg.evaluate(f"({js},document.getElementById('c').toDataURL('image/png'))"); r.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'))
        print(pg.evaluate('JSON.stringify(BUNNY.info())')); b.close()
    return r
def sheet(ims,cols,box,sz,out):
    s=Image.new('RGB',(cols*sz,-(-len(ims)//cols)*sz))
    for i,m in enumerate(ims): s.paste(m.crop(box).resize((sz,sz),3),((i%cols)*sz,(i//cols)*sz))
    s.save(out)
