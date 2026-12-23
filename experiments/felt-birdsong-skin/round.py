"""Pictures of the test page. round.py OUT.jpg COLUMNS '{"shown":"now","yaw":20,"zoom":3}' ...   Build first."""
import sys,os,io,json,base64,functools,http.server,threading
from playwright.sync_api import sync_playwright
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'dist')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
def shots(jobs,w=640,h=640):
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=D)); threading.Thread(target=s.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=b.new_page(viewport={'width':w,'height':h})
        pg.on('pageerror',lambda e:print('ERR',str(e)[:1500])); pg.on('console',lambda m:print(m.text[:1800]) if m.type in('error','warning') and 'GPU stall' not in m.text else 0)
        pg.goto(f'http://127.0.0.1:{s.server_port}/test.html'); pg.wait_for_function('!!window.BIRD',timeout=120000); r=[]
        for j in jobs: r.append(Image.open(io.BytesIO(base64.b64decode(pg.evaluate('o=>BIRD.shot(o)',j).split(',')[1]))).convert('RGB'))
        b.close(); return r
def grid(im,n): w,h=im[0].size; o=Image.new('RGB',(w*n,h*(-(-len(im)//n)))); [o.paste(m,(i%n*w,i//n*h)) for i,m in enumerate(im)]; return o
if __name__=='__main__': grid(shots([json.loads(x) for x in sys.argv[3:]]),int(sys.argv[2])).save(sys.argv[1],quality=92)
