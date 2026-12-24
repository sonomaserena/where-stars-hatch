"""Line drawings for the Quiet Places supplement (LM-10-supplement-r01). Writes SVGs to the folder given
as the first argument. Units inside the parts are centimetres, ground line at y=0, up is negative."""
import math, os, sys
S=(sys.argv[1] if len(sys.argv)>1 else 'dia').rstrip('/')+'/'
os.makedirs(S,exist_ok=True)
INK='#5b463c';ST='#c9a99b';VI='#a79bb3';BK='#b07a58';OL='#b3b06a';LV='#c3a3bd';WO='#d9a35c';BR='#c08a3c';GL='#fbe2a0'
BE='#a8b5a2';YE='#f0b23c';PK='#f3c9c0';PL='#905764';CO='#9fae80';SO='#8a5d43';SK='#fdf6ea';IN='#6b6a99';MB='#c9b4dc';CR='#f6e9d2';AX='#eda3aa'
out={}
def T(x,y,s,sz=28,a='middle',c=INK,it=False):
    i=' font-style="italic"' if it else ''
    return f'<text x="{x}" y="{y}" font-family="DejaVu Sans" font-size="{sz}" text-anchor="{a}" fill="{c}"{i}>{s}</text>'
def L(x1,y1,x2,y2,w=2.5,c=INK,d=''):
    dd=f' stroke-dasharray="{d}"' if d else ''
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"{dd}/>'
def P(d,f='none',w=2.5,c=INK,x=''): return f'<path d="{d}" fill="{f}" stroke="{c}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {x}/>'
def E(x,y,a,b,f='none',w=2.5,c=INK,d=''):
    dd=f' stroke-dasharray="{d}"' if d else ''
    return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{a}" ry="{b}" fill="{f}" stroke="{c}" stroke-width="{w}"{dd}/>'
def C(x,y,r,f='none',w=2.5,c=INK,d=''): return E(x,y,r,r,f,w,c,d)
def R(x,y,w,h,f='none',s=2.5,r=0): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" stroke="{INK}" stroke-width="{s}"/>'
def G(x,y,b,s=1): return f'<g transform="translate({x} {y}) scale({s})">{b}</g>'
def M(b): return f'<g transform="scale(-1 1)">{b}</g>'
def save(n,w,h,b): out[n]=(w,h,f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{b}</svg>')
def arrow(x1,y1,x2,y2,w=4):
    a=math.atan2(y2-y1,x2-x1); k=5*w
    return L(x1,y1,x2,y2,w)+P(f'M{x2-k*math.cos(a-.5):.1f} {y2-k*math.sin(a-.5):.1f} L{x2} {y2} L{x2-k*math.cos(a+.5):.1f} {y2-k*math.sin(a+.5):.1f}',w=w)


# ---- shared helpers, from the Lanternwood drawings
ground=lambda a,b: L(a,0,b,0,3)
def bloom(x,y,c,r=6): return ''.join(C(x+r*1.15*math.cos(a),y+r*1.15*math.sin(a),r*.78,c,1.2) for a in [i*2*math.pi/5-1.57 for i in range(5)])+C(x,y,r*.6,YE,1.2)
def leaf(x,y,r,c,a=0): return f'<g transform="translate({x} {y}) rotate({a}) scale({r/20})">'+P('M0 -23 C5 -20 6 -15 5 -11 C10 -16 18 -15 19 -9 C20 -4 15 -1 11 0 C17 1 19 7 15 11 C11 14 6 12 3 9 L0 20 L-3 9 C-6 12 -11 14 -15 11 C-19 7 -17 1 -11 0 C-15 -1 -20 -4 -19 -9 C-18 -15 -10 -16 -5 -11 C-6 -15 -5 -20 0 -23 Z',c,1.7)+L(0,-15,0,17,1,YE)+'</g>'
def doll(): return R(-20,-42,17,42,'#7d5a4b')+R(3,-42,17,42,'#7d5a4b')+P('M-22 -104 L22 -104 L32 -42 L-32 -42 Z',IN)+C(6,-168,15,'#5a3d33')+C(0,-134,33,'#5a3d33')+E(0,-128,26,24,'#a9714f')+C(-9,-128,2.6,INK,0)+C(9,-128,2.6,INK,0)
def axo(): return P('M12 -4 C34 -2 48 -8 52 -14 C40 -14 24 -16 14 -14 Z',AX,2)+E(0,-13,15,14,AX,2)+''.join(E(sx*23,-46+i*11,9,5,'#d9727f',1.6) for sx in(-1,1) for i in range(3))+E(0,-37,20,17,AX,2)+C(-7,-38,2.2,INK,0)+C(7,-38,2.2,INK,0)


GN='#a9b67c';PE='#ebe9e4';WD='#b98a64';CB='#f6e4c6';RD='#c9695a';FS='#b3a5ad';EA='#cfa284';MO='#a3a45a';AM='#e0a35a';LI='#c3b2dc';GO='#efbd55'
def num(x,y,n): return C(x,y,23,PL,0)+T(x,y+10,str(n),28,c='#fff8ee')
def oak(x,y,r,c,a=0,w=1.5): # one broad, softly lobed leaf; its stalk is at 0,0 and it points up before turning
    k=r/20; rib='#7f8f4c' if c==PE else '#dfe0a8'
    f=lambda pts: ' '.join(f'{v*k:.1f}' if not isinstance(v,str) else v for v in pts)
    return f'<g transform="translate({x:.1f} {y:.1f}) rotate({a})">'+P(f(['M',0,0,'C',-4,-3,-12,-2,-13,-9,'C',-14,-14,-11,-15,-9,-16,'C',-16,-18,-17,-28,-9,-29,'C',-9,-36,-4,-40,0,-40,'C',4,-40,9,-36,9,-29,'C',17,-28,16,-18,9,-16,'C',11,-15,14,-14,13,-9,'C',12,-2,4,-3,0,0,'Z']),c,w)+L(0,0,0,-33*k,w*.8,rib)+''.join(L(0,-q*k,sx*8*k,-(q+6)*k,w*.7,rib) for q in(8,19) for sx in(-1,1))+'</g>'
def pad(rx,ry,cols=(GN,)):
    b=E(0,0,rx*.8,ry*.66,cols[0],1.4)
    for i in range(11): a=i*2*math.pi/11; b+=oak(rx*.5*math.cos(a),ry*.36*math.sin(a),13,cols[0],round(math.degrees(math.atan2(math.sin(a)*.7,math.cos(a))))+90,1.3)
    for i in range(5): b+=oak(-rx*.42+i*rx*.2,(6,1,8,1,6)[i],12,cols[0],-56+i*28,1.3)
    return b
def stone(x,s=1): return G(x,0,P('M-24 0 C-28 -18 -10 -27 4 -25 C22 -23 28 -10 24 0 Z',FS,2)+P('M-17 -14 C-10 -26 6 -28 14 -21 C6 -17 -6 -19 -17 -14 Z',MO,1.2),s)
SG='#b4bd98';PU='#a87592';TE='#8fa9a3';RO='#b98a55';DP='#5a3d33';BA='#d3a04c';WA='#a36c48';HO='#dba868'

def tuft(s=1): return G(0,0,P('M-14 0 C-12 -8 -10 -12 -8 -14 C-7 -8 -6 -4 -4 0 C-3 -8 0 -14 2 -17 C3 -10 4 -5 5 0 C8 -6 10 -9 14 -12 C13 -7 12 -3 11 0 Z','#a9b67c',1.4),s)
def flowers(x): return G(x,0,tuft(1)+bloom(-9,-17,PK,3)+bloom(9,-14,SK,3))
def bole(w=80,h=190): return P(f'M{-w-40} 0 C{-w-6} -14 {-w+8} -60 {-w+16} {-h} L{w-16} {-h} C{w-8} -60 {w+6} -14 {w+40} 0 Z',WD,2.2)+''.join(L(x,-h+20,x+(3 if x>0 else -3),-h+70,1.3) for x in(round(-w*.42),round(-w*.12),round(w*.2),round(w*.46)))
# ---- the things, each at 1 unit to the centimetre, standing on 0,0
SG='#b4bd98';PU='#a87592';TE='#8fa9a3';RO='#b98a55';DP='#5a3d33';BA='#d3a04c';WA='#a36c48';HO='#dba868'
def leafcut(x,y,s=1,c='#b4bd98'): return G(x,y,P('M0 9 L0 0',w=1,c='#7f8f4c')+P('M0 -10 C6 -6 6 0 0 3 C-6 0 -6 -6 0 -10 Z',c,1)+P('M0 4 C4 -1 10 -2 13 1 C9 6 4 7 0 4 Z',c,1)+P('M0 4 C-4 -1 -10 -2 -13 1 C-9 6 -4 7 0 4 Z',c,1),s)
def chair(): # front, 0.8 m high, seat at 0.4 m
    b=''.join(R(x,-78,5,78,HO,1.5,2) for x in(-21,16))+P('M-22 -64 L-22 -76 C-12 -86 12 -86 22 -76 L22 -64 C12 -70 -12 -70 -22 -64 Z',HO,1.6)+leafcut(0,-74,.62)+L(-16,-54,16,-54,3,RO)
    b+=P('M-22 -36 L-19 -44 L19 -44 L22 -36 Z',CB,1.5)+''.join(L(x,-43.4,x*1.15,-36.6,2,PU) for x in(-14,-7,0,7,14))+R(-23,-37,46,4,HO,1.4,1)+''.join(R(x,-34,5,34,HO,1.4,1) for x in(-22,17))+L(-17,-14,17,-14,2.4,RO)
    return b
def chairside(): # faces right
    return P('M-17 0 L-17 -40 L-24 -80 L-19 -81 L-12 -40 L-12 0 Z',HO,1.5)+R(13,-40,5,40,HO,1.5,1)+R(-17,-43,36,5,CB,1.5,2)+''.join(L(x,-42,x,-39,2,PU) for x in(-10,-3,4,11))+L(-12,-16,13,-16,2.4,RO)
def post(peg=0): # 1.4 m, flat top
    b=(L(peg*12,-104,peg*23,-107,5,RO)+C(peg*23,-107,3,RO,1.2) if peg else '')
    return b+R(-13,-132,26,132,WA,1.8,1)+R(-18,-140,36,9,WD,1.8,2)+P('M0 -118 L7 -106 L0 -94 L-7 -106 Z',HO,1.3)+L(-6,-60,-6,-20,1)+L(5,-80,5,-44,1)
def pot(s=1): return G(0,0,P('M8 -8 C16 -10 14 -17 19 -18',w=3.4)+P('M8 -8 C16 -10 14 -17 19 -18',w=1.8,c=SK)+E(-12,-9,5,6,'none',1.6)+E(0,-9,11,9,PU,1.5)+''.join(P(f'M{x} -17 C{x*1.5} -10 {x*1.4} -5 {x} -1',w=.8) for x in(-5,0,5))+C(0,-19,2.2,SK,1.1),s)
def mug(s=1): return G(0,0,E(6,-5,3,3.2,'none',1.2)+R(-5,-10,10,10,SK,1.2,1.5),s)
def gate(back=False): # 1.87 m at the top of the arch, 1.3 m across
    b=P('M-64 -6 L-64 -128 C-50 -204 50 -204 64 -128 L64 -6 Z',SG if not back else '#a9ae90',2)+''.join(L(x,-7,x,-(128+57*math.cos(x/64*1.35)**.8 if abs(x)<62 else 128),1.1) for x in(-43,-21,0,21,43))+P('M-64 -128 C-50 -204 50 -204 64 -128 L56 -126 C44 -190 -44 -190 -56 -126 Z',WD,1.6)
    if back: return b+R(-60,-46,120,9,WD,1.6,1)+R(-60,-122,120,9,WD,1.6,1)+P('M-56 -46 L48 -113 L56 -113 L-48 -46 Z',WD,1.5)
    return b+leafcut(0,-104,1.9,'#d8dcae')+R(-58,-90,26,10,WD,1.5,2)+C(-38,-78,5,'none',2.2,'#6d6a68')
def hedge(w,h=212,seed=0):
    q=min(46,w*.28); p=f'M{-w/2} 0 C{-w/2-10} {-h*.5} {-w/2-2} {-h*.86} {-w/2+q} {-h*.95} C{-w*.12} {-h*1.02} {w*.12} {-h*1.02} {w/2-q} {-h*.95} C{w/2+2} {-h*.86} {w/2+10} {-h*.5} {w/2} 0 Z'
    b=P(p,GN,2); n=0
    for r in range(6):
        for c in range(int(w//34)):
            x=-w/2+24+c*34+(14 if r%2 else 0); y=-22-r*35
            if x>w/2-18 or (r==5 and w<130) or (r==5 and abs(x)>w/2-52): continue
            b+=oak(x,y+16,8.5,GN,((r*37+c*53+seed)%70)-35,1); n+=1
            if (r*5+c*3+seed)%7==0: b+=bloom(x+15,y-4,SK,2.6)
    return b
def wall(): # the one glimpsed wall, its window over the hedge
    b=P('M-95 0 L-95 -330 L95 -330 L95 0 Z','#f1e3d3',2)
    b+=P('M-34 -232 L-34 -280 C-30 -312 30 -312 34 -280 L34 -232 Z',GL,2)+L(0,-303,0,-232,2)+L(-34,-268,34,-268,2)+''.join(R(x,-296,24,66,TE,1.8,2)+P(f'M{x+12} -254 C{x+2} -262 {x+5} -272 {x+12} -266 C{x+19} -272 {x+22} -262 {x+12} -254 Z',GL,1.2) for x in(-62,38))
    return b+R(-42,-230,84,15,WA,1.8,2)+''.join(bloom(x,-237-(i%2)*4,c,3.6) for i,(x,c) in enumerate(((-32,PK),(-19,LI),(-6,PK),(8,LI),(20,PK),(33,LI))))
def moonstone(lit=False,s=1): return G(0,0,E(0,0,45,20,'#fffaf0' if lit else '#cfc6d3',2)+P('M-28 -4 C-16 -10 -4 -2 10 -8',w=1.1,c='#a79bb3'),s)
def seatstone(s=1): return G(0,0,P('M-62 0 C-72 -22 -56 -44 -34 -45 C-14 -40 14 -40 36 -45 C60 -44 70 -20 62 0 Z',FS,2)+P('M-62 0 C-72 -22 -56 -44 -40 -45 C-52 -30 -50 -14 -44 0 Z',MO,1.3)+P('M20 0 C28 -8 44 -10 60 0 Z',MO,1.2),s)
def wisp(s=1): # hovers; 1.3 m to the tip of the tuft
    b=E(0,0,22,4,'#ddd2e2',0)+''.join(L(x,-30,x*.55,-14+abs(x)*.5,1.2,'#d9b98f') for x in range(-16,17,4))
    b+=P('M-26 -44 C-24 -24 24 -24 26 -44 Z','#f6cf85',1.5)
    for y,w,h in((-36,27,20),(-50,31,20),(-64,29,20)): b+=P(f'M{-w} {y-h*.6} '+' '.join(f'Q{-w+(i+.5)*w/2:.1f} {y+13} {-w+(i+1)*w/2:.1f} {y-2}' for i in range(4))+f' L{w} {y-h*.6} Z','#b9b2e0',1.4)
    b+=P('M-34 -66 C-38 -92 -18 -108 -4 -112 C-6 -122 -14 -124 -10 -130 C-2 -136 12 -128 6 -112 C20 -106 38 -92 34 -66 C20 -60 -20 -60 -34 -66 Z','#b9b2e0',1.7)+E(0,-79,21,18,SK,1.4)
    return G(0,0,b+C(-8,-79,2.6,INK,0)+C(8,-79,2.6,INK,0)+C(0,-72,1,INK,0),s)
def shadetree(): # 6.8 m high, 11 m across
    b=P('M-92 0 C-60 -20 -48 -80 -56 -170 C-90 -250 -170 -290 -240 -320 L-226 -342 C-150 -318 -70 -290 -30 -250 C-24 -320 -40 -360 -60 -400 L-34 -406 C-4 -350 12 -310 20 -256 C70 -300 140 -320 220 -340 L232 -318 C150 -290 80 -240 56 -170 C48 -90 62 -24 98 0 Z',WD,3.4)+''.join(L(x,y,x+3,y-60,2) for x,y in((-20,-30),(14,-80),(-8,-150)))
    return b+''.join(G(x,y,pad(38,20),s) for x,y,s in((-400,-330,3.0),(390,-330,3.0),(-290,-440,3.4),(280,-440,3.4),(-130,-520,3.8),(130,-524,3.8),(0,-600,3.2),(-190,-350,2.6),(180,-350,2.6),(0,-440,3.4)))

# ---- the gate from three sides
K=1.24
cap=lambda t:T(450,716,t,28)
front=G(196,0,wall())+G(-222,0,hedge(230,212,3))+G(222,0,hedge(230,212,9))+gate()+G(-84,0,post())+G(84,0,post(1))+G(84,-140,G(-3,0,pot(1))+G(-1,0,''))+G(166,8,chair())+flowers(-150)+flowers(-262)+flowers(262)+ground(-350,350)
save('front',900,762,G(450,560,front,K)+P('M150 606 C330 594 600 618 760 604',w=26,c=ST)+cap('from the path'))
save('side',900,762,G(440,560,G(0,0,hedge(120,212,5))+G(0,0,post())+G(0,-140,pot(1))+G(-120,0,M(chairside()))+G(120,0,chairside())+flowers(-230)+flowers(190)+E(262,13,62,9,ST,2)+ground(-310,330),K)+T(290,626,'garden',26)+T(676,626,'path',26)+cap('end on, a chair on each side'))
rear=G(-222,0,hedge(230,212,9))+G(222,0,hedge(230,212,3))+gate(True)+G(-84,0,post())+G(84,0,post())+G(-84,-140,M(pot(1)))+G(-168,8,chair())+flowers(150)+flowers(-270)+flowers(272)+ground(-350,350)
save('rear',900,762,G(450,560,rear,K)+cap('from the garden'))

# ---- three places
b=''
tx,ty=300,300
b+=f'<ellipse cx="{tx}" cy="{ty}" rx="250" ry="236" fill="#e6e7c4" stroke="{INK}" stroke-width="2"/>'
SQ=[(200,58),(232,20),(262,-18),(292,-58),(322,-100)]
for i,a in enumerate((215,262,309,356,43)):
    r=math.radians(a); x=tx+158*math.cos(r); y=ty+150*math.sin(r); last=i==4
    q=f'<g transform="translate({x:.0f} {y:.0f}) rotate({a+90})">'+R(-33,-33,66,66,'#f6e4c6' if last else '#d3d49c',2.4 if last else 1.6,3)
    if last: q+=''.join(L(v,-33,v,33,3,PU)+L(-33,v,33,v,3,PU) for v in(-16,0,16))
    b+=q+'</g>'
b+=G(tx,ty,''.join(G(66*math.cos(a),60*math.sin(a),pad(34,26),1.25) for a in[i*math.pi/3 for i in range(6)])+pad(44,34))+T(tx,600,'the meadow: lunch follows the shade',24)
cx,cy=880,300
b+=f'<ellipse cx="{cx}" cy="{cy}" rx="250" ry="236" fill="#d9dcc6" stroke="{INK}" stroke-width="2"/>'
for i in range(14): a=i*2*math.pi/14; b+=leaf(cx+222*math.cos(a),cy+208*math.sin(a),30,'#e2dfe6',round(math.degrees(a))+90)
for i in range(8):
    a=math.pi*(1+i/4); x=cx+136*math.cos(a); y=cy+128*math.sin(a); b+=E(x,y,36,31,('#fffaf0' if i in(0,2,4) else '#cfc6d3'),2.2)
b+=''.join(num(cx+136*math.cos(math.pi*(1+i/4)),cy+128*math.sin(math.pi*(1+i/4)),n) for i,n in((0,1),(2,2),(4,3)))
b+=P(f'M{cx-92} {cy-16} C{cx-70} {cy-96} {cx+70} {cy-96} {cx+92} {cy-16}',w=3,c=PL,x='stroke-dasharray="7 8"')+T(cx,600,'the clearing: the moon goes round',24)
gx,gy=1460,300
b+=f'<ellipse cx="{gx}" cy="{gy}" rx="250" ry="236" fill="#e6e7c4" stroke="{INK}" stroke-width="2"/>'+P(f'M{gx+4} {gy+232} C{gx-6} {gy+170} {gx+6} {gy+110} {gx} {gy+56}',w=50,c=ST)
b+=''.join(G(gx+x,gy+y,pad(36,26),1.15) for x,y in((-204,6),(-140,2),(-94,12),(100,12),(150,2),(206,6)))+R(gx-52,gy-6,104,14,SG,2,2)+R(gx-76,gy-15,28,30,WA,2,2)+R(gx+48,gy-15,28,30,WA,2,2)+C(gx+62,gy,9,PU,1.8)
sq=lambda x,y:R(x-19,y-19,38,38,CB,2.2,4)+L(x-7,y-17,x-7,y+17,3,PU)+L(x+7,y-17,x+7,y+17,3,PU)
b+=sq(gx+118,gy-72)+sq(gx+118,gy+76)+T(gx+146,gy-62,'Nettle',22,'start')+T(gx+146,gy+90,'spare',22,'start')+R(gx-92,gy-196,120,16,'#f1e3d3',2)+T(gx-32,gy-150,'window',22)+T(gx,600,'the gate: a chair on each side',24)
save('plan',1750,654,b)

# ---- through the gate
k=2.0
b=P('M0 560 L860 560 L860 640 L0 640 Z',EA,0)+P('M330 560 C318 330 330 140 380 122 C420 108 460 108 500 122 C550 140 562 330 550 560 Z','#c9cf9e',2.4)+P('M368 556 C356 380 370 220 440 206 C510 220 524 380 512 556 Z','#e6dcc0',2,'#8f7a52')
b+=G(440,560,post(),k)+G(440,560-140*k,pot(1),k)+G(200,560,M(chairside()),k)+G(680,560,chairside(),k)+G(790,560,'',k)+G(262,560-46*k,'',k)+G(120,560-0,'',k)
b+=T(200,340,'Nettle’s side',26)+T(690,340,'the path side',26)+T(440,612,'post',26)+L(0,560,860,560,3)
b+=T(440,64,'the pot, in reach of both',26)
save('section',860,700,b+T(430,682,'a cut through hedge and post',28))

# ---- how big
k=.92
b=G(70,240,doll(),k)+G(196,240,axo(),k*1.6)+G(312,240,wisp(),k)+G(410,240,chair(),k)+G(530,240,seatstone(),k)+G(650,240,post(),k)+G(790,240,gate(),k)+L(16,240,884,240,3.5)
for x,t,z in((70,'doll','1.7 m'),(196,'hatchling','1 m'),(312,'Wisp','1.3 m'),(410,'chair','0.8 m'),(530,'seat','0.45 m'),(650,'post','1.4 m'),(790,'gate','1.9 m')): b+=T(x,274,t,22)+T(x,303,z,22)
k=.52
b+=G(70,720,doll(),k)+G(230,720,hedge(230,212,3),k)+G(610,720,shadetree(),k)+L(16,720,884,720,3.5)+T(74,756,'same doll',20)+T(236,756,'hedge, 2.2 m',22)+T(610,756,'shade tree, 6.8 m',22)
save('compare',900,804,b)

# ---- taken apart
def col(x,t): return T(x,560,t,26)
g=G(146,436,gate(),1.5)+G(290,150,leafcut(0,0,1),4)+G(290,250,R(-13,-5,26,10,WD,.8,2)+C(8,6,5,'none',1.3,'#6d6a68'),3)+G(290,410,P('M0 -14 L7 -2 L0 10 L-7 -2 Z',HO,.8),3)+col(190,'gate, leaf, latch, diamond')
g+=G(560,84,P('M-22 0 L-22 -12 C-12 -22 12 -22 22 -12 L22 0 C12 -6 -12 -6 -22 0 Z',HO,1)+leafcut(0,-10,.62),3)+G(560,150,P('M-22 8 L-19 -4 L19 -4 L22 8 Z',CB,1)+''.join(L(x,-3,x*1.15,7,2,PU) for x in(-14,-7,0,7,14)),3)+G(560,225,R(-23,-4,46,5,HO,1,1),3)+''.join(G(560+x*30,500,R(-2.5,-78 if abs(x)==3 else -36,5,78 if abs(x)==3 else 36,HO,1,1),3) for x in(-3,-1,1,3))+G(560,268,L(-16,0,16,0,3,RO),3)+col(560,'the spare chair')
g+=G(900,120,moonstone(True),2.1)+G(900,270,P('M-50 -4 C-44 20 44 20 50 -4 C40 10 -40 10 -50 -4 Z',MO,1.2),2.1)+G(900,390,P('M-56 -6 C-50 26 50 26 56 -6 Z',EA,1.2),2.1)+T(900,200,'stone',22)+T(900,330,'moss',22)+T(900,474,'a shallow hollow',22)+col(900,'one moon-stone')
g+=G(1270,90,R(-60,-24,120,48,CB,2,4)+''.join(L(x,-23,x,23,4,PU) for x in(-40,-20,0,20,40))+''.join(L(-59,y,59,y,4,PU) for y in(-8,8)),1.6)+G(1150,330,P('M-34 0 C-40 -30 40 -30 34 0 Z',WD,1.8)+R(-36,0,72,34,HO,1.8,8)+''.join(L(x,2,x,32,1) for x in(-22,-8,8,22)),1.7)+G(1290,360,P('M-30 0 C-34 -30 30 -34 32 0 Z','#c78a4c',1.8)+E(0,0,31,5,CB,1.6),1.6)+''.join(G(x,370,C(0,-12,12,RD,1.6)+L(0,-23,3,-30,1.8),1.6) for x in(1370,1412))+T(1270,170,'blanket, 1.8 m square',22)+T(1270,440,'basket, bread, two apples',22)+col(1270,'lunch')
save('parts',1450,589,g)

# ---- what opens
b=G(120,320,post(1),1.7)+G(260,320,chair(),1.7)+T(190,362,'down: there’s room',25)
b+=G(520,320,post(1),1.7)+G(520+23*1.7+22,320-107*1.7+80*1.7+2,chair(),1.7)+T(600,362,'up: a quiet afternoon',25)
w=G(200,740,G(0,0,wall()),1.42).replace('','')
b+=f'<svg x="40" y="396" width="320" height="272" viewBox="-85 -322 170 144">{wall()}</svg>'+T(200,700,'shutters fold back',25)
b+=G(600,662,gate(),1.36)+G(600-84*1.36,662,post(),1.36)+G(600+84*1.36,662,post(1),1.36)+T(600,700,'shut',28)
save('swing',800,716,b)

# ---- room for one more
def sitdoll(): # side on, facing right, seat height at 0
    return P('M-16 -2 C-18 -40 -10 -62 4 -62 C16 -60 18 -30 16 -2 Z',IN,2)+P('M-10 -12 L34 -12 L36 34 L22 34 L22 4 L-10 4 Z','#7d5a4b',2)+C(-4,-108,14,'#5a3d33')+C(4,-86,29,'#5a3d33')+E(12,-82,20,22,'#a9714f')+C(20,-84,2.6,INK,0)
b=G(66,330,bole(34,250),1.15)+G(176,318,G(0,-8,P('M-16 -2 C-18 -40 -10 -62 4 -62 C16 -60 18 -30 16 -2 Z',IN,2)+P('M-10 -14 L62 -12 L64 6 L-10 6 Z','#7d5a4b',2)+C(-4,-108,14,'#5a3d33')+C(4,-86,29,'#5a3d33')+E(12,-82,20,22,'#a9714f')+C(20,-84,2.6,INK,0)),1.35)+G(340,330,axo(),1.9)+L(16,332,410,332,3.5)+T(210,372,'against the tree',24)
b+=G(600,332,seatstone(),1.6)+G(544,332-42*1.6,sitdoll(),1.6)+R(616,208,60,44,'none',2.4,10).replace('stroke-width','stroke-dasharray="6 8" stroke-width')+T(646,192,'room',24)+L(450,332,784,332,3.5)+T(610,372,'on the stone',24)
b+=G(280,662,chairside(),1.6)+G(280,662-44*1.6,sitdoll(),1.6)+G(130,662,post(),1.6)+G(130,662-140*1.6,pot(1),1.6)+G(40,662,hedge(90,212,3),1.0).replace('scale(1.0)','scale(1.0)')+L(16,662,784,662,3.5)+T(230,702,'in the spare chair',24)
b+=G(500,662,wisp(),1.3)+G(700,662,axo(),1.55)+arrow(600,640,642,640,3).replace(INK,PL)+arrow(600,640,552,640,3).replace(INK,PL)+T(600,702,'Wisp keeps a few steps away',22)
save('look',800,716,b)

# ---- where things attach
b=G(380,540,G(-188,0,hedge(200,212,3))+gate()+G(-84,0,post())+G(84,0,post(1))+G(84,-140,pot(1)),2.15)
b+=f'<svg x="690" y="40" width="290" height="246" viewBox="-85 -322 170 144">{wall()}</svg>'
b+=G(780,520,E(0,6,54,24,MO,2)+moonstone(True),1.6)+G(1050,540,seatstone(),1.7)+L(20,540,1200,540,4)
for x,y,n in((640,310,1),(566,176,2),(380,250,3),(140,190,4),(830,262,5),(850,500,6)): b+=num(x,y,n)
for i,t in enumerate(('chair, on a peg in the post','teapot, standing loose on top','leaf, set into the boards','flowers, tucked into the hedge','flower box, under the window','moon-stone, sunk in moss')): b+=num(1310,60+i*92,i+1)+T(1356,70+i*92,t,29,'start')
save('attach',2200,592,b)

# ---- what moves
def cell(i,b,a,c): x=220+i*440; return G(x,0,b)+T(x,488,a,30)+T(x,536,'still: '+c,25,it=True)
dash='stroke-dasharray="7 8"'
b=cell(0,E(62,376,120,26,'#cdd19a',0)+G(0,380,shadetree(),.36)+P('M-150 420 C-60 446 80 446 160 416',w=3,c=PL,x=dash),'the shade goes round','shade in one place')
rg=''
for i in range(8): a=math.pi*(1+i/4); rg+=E(140*math.cos(a),250+96*math.sin(a),38,22,('#fffaf0' if i==1 else '#cfc6d3'),2.4)
b+=cell(1,f'<path d="M-40 40 L30 40 L-66 192 L-132 172 Z" fill="#fbf0cf" stroke="none"/>'+rg+P('M-110 130 C-60 96 60 96 110 130',w=3,c=PL,x=dash),'the light goes round','one stone lit')
b+=cell(2,G(0,440,post(),2.1)+G(0,440-140*2.1,pot(1),2.6)+''.join(P(f'M{x} 78 C{x-12} 62 {x+12} 48 {x} 30',w=4,c='#a9a0a6') for x in(-4,40)),'steam goes up','a little steam, not moving')
def grass(h): return ''.join(P(f'M{x} 0 C{x-3} {-h*.5} {x+3} {-h*.8} {x+((i%3)-1)*8} {-h-(i%4)*7}',w=5,c='#a9b67c') for i,x in enumerate(range(-150,160,14)))
b+=cell(3,f'<g transform="translate(0 420)">'+''.join(P(f'M{x} 0 C{x-3} {-h*.5} {x+3} {-h*.8} {x+((i%3)-1)*8} {-h-(i%4)*7}',w=5,c='#8f9c5c') for i,x in enumerate(range(-160,170,13)) for h in((150 if abs(x)>78 else 34),))+L(-170,0,170,0,4)+'</g>'+arrow(0,360,0,270,4).replace(INK,PL),'the grass gets up','grass pressed flat')
b+=cell(4,G(0,410,wisp(),2.7)+P('M-120 150 C-140 200 -140 260 -120 310',w=3,c=PL,x=dash)+P('M120 150 C140 200 140 260 120 310',w=3,c=PL,x=dash),'Wisp drifts','Wisp, quite still')
save('moving',2200,592,b)
for n,(w,h,s) in out.items(): open(f'{S}{n}.svg','w').write(s)
