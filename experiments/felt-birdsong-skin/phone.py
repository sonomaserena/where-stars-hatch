"""Presses every button at phone size and keeps a picture. phone.py OUT.jpg WIDTH HEIGHT"""
import sys,io,functools,http.server,threading
from playwright.sync_api import sync_playwright
from PIL import Image
from round import Q,D,grid
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=D)); threading.Thread(target=s.serve_forever,daemon=True).start(); w,h=int(sys.argv[2]),int(sys.argv[3])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=b.new_page(viewport={'width':w,'height':h})
    pg.on('pageerror',lambda e:print('ERR',str(e)[:600])); pg.on('console',lambda m:print(m.text[:600]) if m.type in('error','warning') and 'GPU stall' not in m.text else 0)
    pg.goto(f'http://127.0.0.1:{s.server_port}/index.html'); pg.wait_for_function('!!window.READY',timeout=120000); r=[]; n=pg.evaluate('document.querySelectorAll("button").length')
    for i in range(n): pg.evaluate('i=>document.querySelectorAll("button")[i].click()',i); pg.wait_for_timeout(3500 if i>6 else 900); r.append(Image.open(io.BytesIO(pg.screenshot(timeout=120000))).convert('RGB'))
    print(n,'buttons;',pg.evaluate('[...document.querySelectorAll("nav div:not(.row) button")].every(b=>{const q=b.getBoundingClientRect();return q.left>=0&&q.right<=innerWidth&&q.bottom<=innerHeight})')); b.close(); grid(r,6).save(sys.argv[1],quality=88)
