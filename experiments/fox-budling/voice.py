"""Does his voice play once per cue, and does mute hold? python3 voice.py"""
import os
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']); pg=b.new_page(viewport=dict(width=300,height=640))
    pg.add_init_script("window.N=0;for(const[c,m]of[[AudioBufferSourceNode,'start'],[HTMLMediaElement,'play']]){const f=c.prototype[m];c.prototype[m]=function(...a){N++;return f.apply(this,a)}}"); req=[]; pg.on('request',lambda r:req.append(r.url[:40])); pg.goto('file://'+H+'/dist/index.html'); pg.wait_for_selector('#moods button'); pg.wait_for_timeout(1500)
    def press(s): n=pg.evaluate('N'); pg.evaluate(f"document.querySelector('{s}').click()"); pg.wait_for_timeout(1800); return pg.evaluate('N')-n
    print('on :',{k:press(f'[data-m={k}]') for k in('hop','sit','pounce')}, 'mood',press('#moods button:nth-child(3)')); press('#hush'); print('off:',{k:press(f'[data-m={k}]') for k in('hop','pounce')},'mood',press('#moods button:nth-child(3)')); print('asked the network for',[r for r in req if not r.startswith(('file:','data:','blob:'))]); b.close()
