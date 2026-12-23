"""Works out her skin ahead of time, so the phone doesn't have to: writes assets/residents/mrs-birdsong-skin.bin.
Run after her model, or measureSkin in game/src/render/felt-skin.js, changes. Then put the new hash in game/build.mjs."""
import os,base64,functools,hashlib,http.server,subprocess,threading
from playwright.sync_api import sync_playwright
from round import Q,D
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=HERE+'/../../assets/residents/mrs-birdsong-skin.bin'
if not os.path.exists(OUT): open(OUT,'wb').close()
subprocess.run(['bash',HERE+'/build.sh'],check=True)
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=D)); threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=b.new_page(); pg.on('pageerror',lambda e:print('ERR',str(e)[:900]))
    pg.goto(f'http://127.0.0.1:{s.server_port}/bake.html'); pg.wait_for_function('!!window.BAKED',timeout=90000)
    data=base64.b64decode(pg.evaluate("()=>{let s='';for(let i=0;i<BAKED.length;i+=8192)s+=String.fromCharCode(...BAKED.subarray(i,i+8192));return btoa(s)}")); b.close()
open(OUT,'wb').write(data); subprocess.run(['bash',HERE+'/build.sh'],check=True); print(len(data),hashlib.sha256(data).hexdigest())
