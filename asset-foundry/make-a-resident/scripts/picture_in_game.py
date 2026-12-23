"""picture_in_game.py OUT.jpg CHOICES_JSON SHOTS_JSON [W H]: opens the hosted game (build it first: cd game && node build.mjs --host) in the test room and
pictures Mrs. Birdsong. For anyone else, change frame.birdsong, parts.bird and birdSeen to theirs. shot: {wait, js, cam:[x,y,z], at:[x,y,z]} in her own frame, metres"""
import sys,json,os,threading,http.server,functools,io,time
from PIL import Image
from playwright.sync_api import sync_playwright
out,ch,shots=sys.argv[1],json.loads(sys.argv[2]),json.loads(sys.argv[3]); W,H=(int(x) for x in (sys.argv[4:6] or (600,600)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../game/dist-host'))); threading.Thread(target=srv.serve_forever,daemon=True).start()
CAM="""([c,a])=>{const B=__wsh.herAt||=__wsh.game.frame.birdsong,q=B.quat,r=p=>{const u=[q[0],q[1],q[2]],x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],k=x(u,p).map(i=>i*2),m=x(u,k);return p.map((v,i)=>v+k[i]*q[3]+m[i]+B.pos[i])},l=Math.hypot(...B.pos);__wsh.debugCam={pos:r(c),target:r(a),up:B.pos.map(i=>i/l)}}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=b.new_page(viewport={'width':W,'height':H}); er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:300])); pg.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' and '404' not in m.text else None)
    pg.add_init_script("sessionStorage.setItem('wsh-testroom',%s)"%json.dumps(json.dumps(ch))); t0=time.time(); pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
    pg.wait_for_function("window.__wsh&&__wsh.parts&&__wsh.parts.bird&&__wsh.parts.bird.live&&__wsh.parts.birdSeen",timeout=90000); print('ready',round(time.time()-t0)); I=[]
    pg.add_style_tag(content="body>*:not(#scene):not(#game){visibility:hidden!important} #game>*:not(canvas):not(#scene){opacity:0!important}") if not any(s.get('ui') for s in shots) else None
    for s in shots:
        if s.get('js'): r=pg.evaluate(s['js']); print(r) if r is not None else None
        if s.get('cam'): pg.evaluate("()=>{delete __wsh.herAt}"); pg.evaluate(CAM,[s['cam'],s['at']])
        pg.wait_for_timeout(int(s.get('wait',1)*1000)); 
        if s.get('cam'): pg.evaluate("()=>{delete __wsh.herAt}"); pg.evaluate(CAM,[s['cam'],s['at']]); pg.wait_for_timeout(500)
        I.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB')); print(pg.evaluate("()=>{const p=__wsh.parts,B=__wsh.game.frame.birdsong;return [B.clip,B.held,B.atScope,p.bird.state.current,+p.bird.state.time.toFixed(2),p.bird.now.point,p.bird.now.fix].join(' ')}"))
    print('errors',er[:6]); b.close()
n=min(3,len(I)); R=(len(I)+n-1)//n; o=Image.new('RGB',(W*n,H*R)); [o.paste(i,((k%n)*W,(k//n)*H)) for k,i in enumerate(I)]; o.save(out,quality=88)
