"""The page as her phone has it: opens at iPhone size, presses every button, and listens for anything going wrong. python3 phone.py OUTDIR [URL]"""
import sys,os
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__)); out=sys.argv[1]; url=sys.argv[2] if len(sys.argv)>2 else 'file://'+H+'/dist/index.html'; os.makedirs(out,exist_ok=True); bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']); c=b.new_context(viewport=dict(width=390,height=844),device_scale_factor=1,has_touch=True,is_mobile=True); pg=c.new_page()
    pg.on('pageerror',lambda e:bad.append(str(e))); pg.on('console',lambda m:bad.append(m.text) if m.type=='error' else None)
    pg.goto(url); pg.wait_for_selector('#moods button',timeout=20000); pg.wait_for_timeout(1500); pg.screenshot(path=out+'/0-open.png')
    w=pg.evaluate("[document.documentElement.scrollWidth,innerWidth]"); small=pg.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&(b.offsetHeight<40||b.offsetWidth<40)).map(b=>b.textContent)")
    for m in ['hop','nap','loaf','stretch','twitch','peek','tall','carry','sit']: pg.evaluate(f"document.querySelector('[data-m={m}]').click()"); pg.wait_for_timeout(3200 if m in('nap','hop','carry') else 700); pg.screenshot(path=f'{out}/{m}.png') if m in('nap','hop','carry') else 0
    n=pg.evaluate("(()=>{const l=[...document.querySelectorAll('#moods button')];l.forEach(b=>b.click());return l.length})()"); pg.mouse.click(195,300); pg.wait_for_timeout(900); pg.screenshot(path=out+'/pat.png'); pg.click('#blink'); pg.click('#hush'); pg.click('#charts'); pg.wait_for_timeout(400); pg.screenshot(path=out+'/charts.png')
    k=pg.evaluate("document.querySelectorAll('#wear button').length"); [pg.evaluate(f"document.querySelectorAll('#wear button')[{i}].click()") for i in range(k)]; pg.wait_for_timeout(800); pg.click('#front'); pg.wait_for_timeout(500); pg.screenshot(path=out+'/last.png'); b.close()
print('sideways scroll' if w[0]>w[1] else 'fits the phone','| too small to press:',small,'| moods',n,'| chart choices',k,'| errors:',sorted(set(bad)) or 'none')
