"""Pictures of the test page's model, a grid at a time. round.py turn | faces | hop | fly | nap | near, or shots given as name:u:yaw:pitch:zoom. Build first."""
import os,sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); ART=os.path.join(HERE,'../../concept-art/characters/turnarounds')
SETS=dict(turn=['rest:0:0:.03','rest:0:.7:.08','rest:0:1.5708:.03','rest:0:3.1416:.03'],faces=[f'{k}:0:.42:.05' for k in('what','see','scold','where','room','settled')],
 hop=[f'hop:{u}:.7' for u in(0,.14,.27,.36,.45,.56,.66,.76,.9)],fly=[f'fly:{u}:.6' for u in(0,.0625,.125,.1875,.25,.3125,.375,.4375)],nap=['mix:.25:.3','mix:.5:.3','mix:.75:.3','nap:0:.3','nap:0:0','nap:0:1.3'],turning=[f'turn:{u}:.5:.08:.8' for u in(.3,.5,.9,1.6,2.6,3.7)]+['back:2.5:3.4:.08','shake:.62:.4:.08'],pebble=[f'pebble:{u}:.8:.08:.72' for u in(.7,1.45,3.0,5.4,7.2,8.4,9.8,11.4)],letter=[f'letter:{u}:.7:.1:.72' for u in(.4,1.1,1.9,2.8,3.2,3.6,5.6,7.4)],rail=[f'rail:{u}:.4:.05:.9' for u in(1,3.6,6)]+['rail:6:0:.02:1.8'],near=['rest:0:0:.05:2.4','rest:0:1.2:.05:2.4'])
def shots(jobs,w=480,h=520):
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
        pg.on('pageerror',lambda e:print('ERR',e)); pg.on('console',lambda m:print(m.text[:900]) if m.type in('error','warning') and 'GPU stall' not in m.text else 0)
        pg.goto('file://'+HERE+'/dist/test.html'); pg.wait_for_function('!!window.BTN',timeout=90000); out=[]
        for j in jobs: a=j.split(':'); out.append(Image.open(io.BytesIO(base64.b64decode(pg.evaluate('([n,...r])=>BTN.shot(n,...r.map(Number))',a).split(',')[1]))).convert('RGB'))
        b.close(); return out
def grid(ims,n): w,h=ims[0].size; o=Image.new('RGB',(w*n,h*(-(-len(ims)//n)))); [o.paste(m,(i%n*w,i//n*h)) for i,m in enumerate(ims)]; return o
if __name__=='__main__':
    k=sys.argv[1] if len(sys.argv)>1 else 'turn'; ims=shots(SETS.get(k) or sys.argv[1:])
    if k=='turn':
        art=[Image.open(f'{ART}/CH-03-button-{v}.png').convert('RGB').resize((460,460)) for v in('front','side','back')]; row=[]
        for i in(0,None,1,2): t=Image.new('RGB',(480,520),(253,238,220)); (t.paste(art[i],(10,40)) if i is not None else 0); row.append(t)
        ims=row+ims
    ims+=[Image.new('RGB',ims[0].size,(253,238,220))]*(-len(ims)%4 if len(ims)>3 else 0); grid(ims,4 if len(ims)>3 else len(ims)).save(HERE+f'/dist/{k if k in SETS else "x"}.png')
