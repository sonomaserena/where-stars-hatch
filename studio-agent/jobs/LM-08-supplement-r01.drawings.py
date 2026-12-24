"""Line drawings for the Wayside Objects supplement (LM-08-supplement-r01). Writes SVGs to the folder given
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

# ---- the things, each at 1 unit to the centimetre. Hanging things hang from 0,0.
def bird(s=1): return G(0,0,C(0,0,5,SK,1.1)+P('M1.5 1 L6 2.2 L1.5 3.2 Z',BA,.8)+C(-1.6,-1.2,.9,INK,0)+C(2.4,-1.2,.9,INK,0),s)
def loop(): return E(0,4.5,3.6,5,'none',2.6,RO)
def birdhouse(who=True,back=False):
    b=loop()+P('M-15 26 L-15 51 L15 51 L15 26 L0 13 Z',SG,1.6)+''.join(L(x,30 if abs(x)>9 else 23,x,50,.8) for x in(-9.5,9.5))+R(-16.5,50,33,3,HO,1.2,1)
    if not back: b+=C(0,33,6.4,DP,1.4)+(G(0,34.5,bird(.95)) if who else '')+bloom(0,45,SK,1.9)
    return b+P('M0 8 L-22 28 L-18 34 L0 17 L18 34 L22 28 Z',PU,1.6)+''.join(L(s*x,8+x*.92,s*(x-3),8+x*.92+6,.9) for s in(-1,1) for x in(7,13,18))
def birdside(): return loop()+R(-15,26,30,25,SG,1.6)+L(-5,30,-5,50,.8)+L(5,30,5,50,.8)+R(-16.5,50,33,3,HO,1.2,1)+P('M-20 9 L20 9 L22 31 L-22 31 Z',PU,1.6)+''.join(L(-20.5,y,20.5,y,.9) for y in(16,23))+''.join(L(x,y,x,y+7,.8) for y,xs in((9,(-10,0,10)),(16,(-14,-5,5,14)),(23,(-10,0,10))) for x in xs)
TUBES=((-10.5,24),(-3.5,33),(3.5,28),(10.5,19))
def chime(a=0,back=False):
    b=loop()+''.join(f'<g transform="rotate({a*(1+i*.18):.1f} {x} 17)">{L(x,17,x,27,1.5,PU)}{R(x-2.3,27,4.6,h,BA,1.2,1.6)}</g>' for i,(x,h) in enumerate(TUBES))
    b+=P('M-17 18 C-17 6 17 6 17 18 C10 20 -10 20 -17 18 Z',WA,1.6)+('' if back else bloom(0,13.4,YE,1.6))
    return b
def tuft(s=1): return G(0,0,P('M-14 0 C-12 -8 -10 -12 -8 -14 C-7 -8 -6 -4 -4 0 C-3 -8 0 -14 2 -17 C3 -10 4 -5 5 0 C8 -6 10 -9 14 -12 C13 -7 12 -3 11 0 Z','#a9b67c',1.4),s)
def flowers(x): return G(x,0,tuft(1)+bloom(-9,-17,PK,3)+bloom(9,-14,SK,3))
def postbox(back=False,open_=False): # front view
    b=R(-6,-86,12,86,WA,1.8)+P('M-18 -84 L-18 -106 C-18 -126 18 -126 18 -106 L18 -84 Z',PU,1.8)
    if open_: return b+P('M-14 -87 L-14 -106 C-14 -121 14 -121 14 -106 L14 -87 Z',DP,1.4)+R(-10,-103,20,13,SK,1.2)+P('M-10 -103 L0 -95 L10 -103',w=1.1)+P('M-14 -86 L14 -86 L17 -72 C16 -66 -16 -66 -17 -72 Z',TE,1.6)
    return b+P('M-14 -87 L-14 -106 C-14 -121 14 -121 14 -106 L14 -87 Z',TE,1.4)+('' if back else bloom(0,-107,YE,2.3)+C(0,-94,2.4,BA,1.1))
def postside(open_=False): # door at the left
    b=R(-6,-86,12,86,WA,1.8)+P('M6 -58 L20 -84 L6 -84 Z',WA,1.6)+P('M-25 -84 L-25 -110 C-25 -122 -20 -122 -16 -122 L22 -122 C26 -122 27 -116 27 -108 L27 -84 Z',TE,1.8)+P('M-25 -84 L-25 -110 C-25 -122 -22 -122 -19 -122 L-15 -122 L-15 -84 Z',PU,1.5)+P('M-4 -94 C2 -104 10 -104 16 -94',w=1.4,c=YE)+bloom(6,-106,YE,2.2)
    return b+(P('M-25 -85 L-56 -80 L-56 -76 L-25 -81 Z',TE,1.5)+C(-50,-81,2.3,BA,1) if open_ else R(-29,-116,4,31,TE,1.4,1.5)+C(-31,-100,2.3,BA,1))
def musicbox(open_=False,turn=0):
    lid=P('M-16 0 L-16 -5 C-16 -9 16 -9 16 -5 L16 0 Z',SG,1.4)+bloom(0,-4.6,SK,1.4)
    b=R(-15,-14,30,14,SG,1.5,2)+R(-16,-3.4,32,3.6,HO,1.1,1)+bloom(-6,-8.4,SK,1.5)+bloom(4,-9.2,SK,1.1)
    b+=L(15,-8,20,-8,1.8,BA)+f'<g transform="rotate({turn} 20 -8)">{L(20,-8,20,-2,1.8,BA)}{C(20,-1,2.1,BA,1)}</g>'
    if open_: b=R(-9,-19,18,7,BA,1.2,3)+''.join(C(x,y,.7,INK,0) for x,y in((-6,-17),(-3,-15.5),(0,-17),(3,-16),(6,-17.2)))+f'<g transform="translate(-15 -15) rotate(-68)">'+G(16,0,lid)+'</g>'+b+R(-16,-16,32,3.2,HO,1.1,1)
    else: b+=G(0,-14,lid)
    return b
def spoon(x,y,s=1): return G(x,y,L(-4,0,3,0,1.6,CB)+E(5,0,2.4,1.5,CB,.8)+P('M-4 .8 L3 .8',w=.6),s)
def treedoor(sp=True): return P('M-26 0 L-26 -32 C-26 -66 26 -66 26 -32 L26 0 Z',WD,1.8)+P('M-18 0 L-18 -31 C-18 -55 18 -55 18 -31 L18 0 Z',PU,1.6)+''.join(L(x,-y,x,-1,.9) for x,y in((-9,45),(0,48),(9,45)))+C(12,-22,2.6,BA,1.1)+P('M-27 -24 C-32 -56 -12 -66 4 -62 C-6 -56 -16 -48 -20 -24 Z',MO,1.2)+R(-24,-1,48,7,FS,1.5,3)+(spoon(0,-2.6,1) if sp else '')
def bole(w=80,h=190): return P(f'M{-w-40} 0 C{-w-6} -14 {-w+8} -60 {-w+16} {-h} L{w-16} {-h} C{w-8} -60 {w+6} -14 {w+40} 0 Z',WD,2.2)+''.join(L(x,-h+20,x+(3 if x>0 else -3),-h+70,1.3) for x in(round(-w*.42),round(-w*.12),round(w*.2),round(w*.46)))
def starstone():
    s=lambda x,y:P('M'+' L'.join(f'{x+(6.4 if i%2==0 else 2.7)*math.cos(i*math.pi/5-1.57):.1f} {y+(6.4 if i%2==0 else 2.7)*math.sin(i*math.pi/5-1.57):.1f}' for i in range(10))+' Z',YE,1)
    pts=((-34,-46),(-6,-72),(36,-42),(-10,-20),(-34,-46)); d='M'+' L'.join(f'{x} {y}' for x,y in pts)+' M-6 -72 L-10 -20'
    return P('M-70 0 C-78 -40 -50 -78 -12 -88 C30 -94 72 -60 68 -18 C68 -6 66 0 62 0 Z',FS,2.2)+P('M-68 -20 C-68 -58 -36 -84 -12 -88 C-30 -70 -46 -58 -52 -34 Z',MO,1.2)+P(d,w=1.6,c=CB)+''.join(s(x,y) for x,y in pts[:4])
def table(): # 0.6 m high, 1 m across
    mug=lambda x,d:R(x-5,-76,10,12,CB,1.3,1.5)+P(f'M{x+5*d} -73 C{x+11*d} -74 {x+11*d} -66 {x+5*d} -66',w=1.6,c='#8f9a6a')+P(f'M{x-1.5} -67 L{x} -73 L{x+1.5} -67',w=.9,c='#8f9a6a')
    return ''.join(P(f'M{x} -54 L{x+9} -54 L{x+9+k} 0 L{x-1+k} 0 Z',WA,1.6) for x,k in((-36,-10),(27,10)))+P('M-6 -54 L4 -54 L3 -8 L-5 -8 Z',WA,1.4)+E(0,-58,50,8,HO,2)+E(0,-65,14,2.6,SK,1.1)+R(-6,-74,12,8,SK,1.2,1)+L(-6,-70,6,-70,1,'#d9a35c')+''.join(C(x,-75.5,1.8,RD,.7) for x in(-2.4,1,3.4))+mug(-26,-1)+mug(27,1)+P('M14 -56 L30 -58 L34 -38 L18 -36 Z',SK,1.2)+bloom(25,-46,PU,1.8)
def seat(): return P('M-26 0 C-20 -6 -19 -18 -18 -38 L18 -38 C19 -18 20 -6 26 0 Z',WD,1.8)+E(0,-38,18,5,CB,1.4)+E(0,-38,9,2.4,'none',1)
def footprint(water=False): # from above, 2.5 m long, toes up, centred
    c='#bcd3d8' if water else '#c08a68'; e='#d9ab8a'
    return P('M-112 20 C-120 -70 -96 -138 0 -142 C96 -138 120 -70 112 20 C108 100 60 128 0 128 C-60 128 -108 100 -112 20 Z',e,0)+P('M-62 8 C-34 -26 34 -26 62 8 C96 44 82 104 40 110 C16 113 -16 113 -40 110 C-82 104 -96 44 -62 8 Z',c,2.2)+''.join(f'<g transform="rotate({r} {x} {y})">{E(x,y,24,31,c,2.2)}</g>' for x,y,r in((-82,-46,-24),(-32,-92,-8),(32,-92,8),(82,-46,24)))
def waytree(back=False):
    hang=lambda x,y,b:L(x,y-14,x,y+1,2,RO)+G(x,y,b)
    b=P('M-250 0 C-222 -14 -214 -60 -208 -120 C-204 -170 -214 -210 -236 -262 L-196 -270 C-180 -240 -168 -226 -150 -222 C-90 -210 -10 -214 72 -232 L76 -218 C0 -196 -80 -188 -138 -188 C-160 -180 -162 -150 -160 -120 C-158 -60 -150 -14 -122 0 Z',WD,2.4)+''.join(L(x,y,x+2,y-40,1.4) for x,y in((-196,-30),(-180,-80),(-190,-140)))
    b+=''.join(G(x,y,pad(rx,ry)) for x,y,rx,ry in((-262,-290,72,38),(-206,-326,84,44),(-122,-312,84,42),(-160,-286,64,32),(-40,-272,66,30),(48,-262,62,30)))
    return b+hang(-76,-183,birdhouse(True,back))+hang(12,-196,chime(0,back))

# ---- the wayside tree from three sides
K=1.42
cap=lambda t:T(450,716,t,28)
b=waytree()+flowers(-262)+stone(-110,.8)+G(150,0,postbox())+flowers(126)+tuft(.9).replace('<g','<g',1)+stone(208,.7)+P('M-300 34 C-120 26 80 40 260 28',w=26,c=ST)+ground(-300,260)
save('front',900,762,G(484,590,b,K)+cap('from the path'))
b=G(-60,0,P('M-52 0 C-30 -14 -26 -70 -24 -140 L-20 -250 L24 -250 L26 -140 C28 -70 32 -14 54 0 Z',WD,2.4)+''.join(L(x,y,x+1,y-40,1.4) for x,y in((-8,-40),(8,-100),(-6,-160))))
b+=''.join(G(x-60,y,pad(rx,ry)) for x,y,rx,ry in((-96,-290,80,40),(90,-292,80,40),(-44,-336,84,44),(48,-334,84,44),(0,-284,76,38)))
b+=E(-60,-213,17,17,WD,2)+L(-60,-197,-60,-181,2,RO)+G(-60,-183,birdside())+G(150,0,M(postside()))+flowers(-140)+stone(30,.8)+flowers(176)+E(238,14,52,9,ST,2)+ground(-250,290)
save('side',900,762,G(424,590,b,K)+cap('end on, with the path at the right'))
b=waytree(True)+stone(-262,.9)+G(150,0,postbox(True))+flowers(-100)+flowers(178)+ground(-300,260)
save('rear',900,762,G(416,590,M(b),K)+cap('from behind'))

# ---- where they go
def grove(x,y,r=1): return ''.join(G(x+dx*r,y+dy*r,pad(38,26)) for dx,dy in((-112,-34),(-84,-86),(112,-34),(84,-86),(0,-108)))
path='M150 560 C300 470 260 330 430 320 C640 306 620 520 830 500 C1040 480 980 270 1170 270 C1370 270 1340 480 1560 420'
b=P(path,w=46,c=ST)+P(path,w=1.6,x='stroke-dasharray="6 9"')
for x,y,o,s,t,tx,ty in((404,262,G(0,-64,birdhouse()),1.7,'birdhouse',404,284),(470,486,G(0,-66,chime()),1.6,'chime',470,518),(812,430,postbox(),.95,'mailbox',812,458),(1150,392,musicbox(True),2.3,'music box',1150,424)): b+=G(x,y,o,s)+T(tx,ty,t,25)
for x,y,o,s,t in((170,310,treedoor(),1.35,'tree door'),(660,196,starstone(),.8,'carved stone'),(1010,172,'',1,'table'),(1540,214,footprint(),.62,'footprint')):
    b+=grove(x,y-20,1.0 if t!='footprint' else 1.12)+(G(x,y+6,table()+G(-78,2,seat())+G(78,2,seat()),1.0) if t=='table' else G(x,y+(0 if t!='footprint' else -6),o,s))+T(x,y+(44 if t!='footprint' else 104),t,25)
b+=T(1250,580,'answers: beside the path',26,'start',PL)+T(1250,618,"doesn't: a few steps off, and alone",26,'start',PL)
save('plan',1750,654,b)

# ---- a cut through the tree with the tiny door
b=P('M0 560 L860 560 L860 640 L0 640 Z',EA,0)+P('M210 560 C250 540 268 480 268 440 L268 60 L760 60 C760 260 770 470 830 560 Z','#d9b48c',2.6)
b+=''.join(P(f'M{x} 62 C{x+4} 220 {x+6} 420 {x+22} 556',w=1.4,c='#b98a64') for x in(660,700,736))+P('M268 60 L268 300',w=12,c=WD)
b+=f'<rect x="300" y="250" width="330" height="296" rx="70" fill="#fdf6ea" stroke="{INK}" stroke-width="2.6" stroke-dasharray="5 10"/>'+T(465,386,'left blank',30)+T(465,426,'on purpose',30)
b+=P('M262 560 L262 312 C262 294 290 290 300 306 L300 560 Z',WD,2.4)+R(248,316,14,240,PU,2.2,2)+C(238,440,10,BA,2)+P('M240 318 C226 300 250 272 282 280 C300 286 300 304 288 312 C270 300 256 306 254 340 L244 340 Z',MO,1.6)
b+=R(96,536,146,26,FS,2.4,8)+G(168,528,spoon(0,0,1),5)+L(0,560,96,560,4)
b+=T(150,470,'the spoon',26)+L(158,482,164,512,2)+T(112,380,'door, shut',26)+L(180,376,244,392,2)+T(126,286,'moss right',26)+T(126,318,'across',26)+L(190,296,240,304,2)+T(150,612,'step',26)
save('section',860,700,b+T(430,682,'a cut through the tree',28))

# ---- how big
k=1.1
b=G(92,240,doll(),k)+G(228,240,axo(),k*1.6)+G(368,240,postbox(),k)+G(498,240-190*k+7*k,L(0,-12,0,1,2,RO)+birdhouse(),k)+G(636,240-198*k+4*k,L(0,-6,0,1,2,RO)+chime(),k)+G(780,240,musicbox(True),k)+L(20,240,880,240,3.5)
for x,t,z in((92,'doll','1.7 m'),(228,'hatchling','1 m'),(368,'mailbox','1.2 m'),(498,'birdhouse','0.4 m'),(636,'chime','0.6 m'),(784,'music box','0.3 m')): b+=T(x,274,t,22)+T(x,303,z,22)
b+=G(70,700,treedoor(),k)+G(232,700,starstone(),k*.98)+G(434,700,table(),k)+G(716,532,footprint(),1.18)+L(20,700,520,700,3.5)
for x,t,z in((70,'tree door','0.5 m'),(232,'stone','0.9 m'),(434,'table','0.6 m')): b+=T(x,740,t,22)+T(x,769,z,22)
b+=T(716,740,'footprint, from above',22)+T(716,769,'2.5 m long',22)
save('compare',900,804,b)

# ---- taken apart
def col(x,t): return T(x,560,t,26)
g=G(180,20,loop(),3.4)+G(180,30,P('M0 8 L-22 28 L-18 34 L0 17 L-3 14 Z',PU,1.2)+P('M3 8 L25 28 L21 34 L3 17 L6 14 Z',PU,1.2),3.6)+G(180,110,P('M-15 26 L-15 51 L15 51 L15 26 L0 13 Z',SG,1)+C(0,33,6.4,DP,1)+bloom(0,45,SK,1.9),3.4)+G(56,330,R(-6,-20,12,30,SG,.8),3)+G(306,330,R(-6,-20,12,30,SG,.8),3)+G(180,350,R(-16.5,0,33,4,HO,.9,1),3.6)+G(180,460,P('M-14 -6 C-12 6 12 6 14 -6 C6 -2 -6 -2 -14 -6 Z',CB,1)+G(0,-6,bird(1.1)),3.6)+col(180,'birdhouse, and who’s in it')
g+=G(520,20,loop(),3.2)+G(520,34,P('M-17 18 C-17 6 17 6 17 18 C10 20 -10 20 -17 18 Z',WA,1)+bloom(0,13.4,YE,1.6),3.6)+''.join(G(520+x*9,150,L(0,0,0,16,1.2,PU)+C(0,17,1.6,PU,.6)+R(-2.6,24,5.2,h*1.35,BA,1,1.6),4) for x,h in TUBES)+col(520,'chime: four notes')
g+=G(880,76,P('M-18 0 L-18 -4 C-18 -18 18 -18 18 -4 L18 0 L14 0 L14 -4 C14 -13 -14 -13 -14 -4 L-14 0 Z',PU,1),3.4)+G(880,200,P('M-26 0 L-26 -22 C-26 -34 26 -34 26 -22 L26 0 Z',TE,1)+bloom(0,-14,YE,2.6),3.2)+G(880,300,P('M-14 0 L-14 -8 C-14 -21 14 -21 14 -8 L14 0 Z',TE,1)+C(0,-6,2,BA,.8),3)+G(1000,290,R(-10,-13,20,13,SK,.9)+P('M-10 -13 L0 -5 L10 -13',w=.8),2.8)+G(880,330,R(-6,0,12,46,WA,1),4)+G(945,350,P('M0 26 L14 0 L0 0 Z',WA,1),3)+col(880,'mailbox and its post')
g+=G(1250,100,P('M-16 0 L-16 -5 C-16 -9 16 -9 16 -5 L16 0 Z',SG,1)+bloom(0,-4.6,SK,1.4),5.4)+G(1250,200,R(-9,-8,18,8,BA,1,3)+''.join(C(x,y,.6,INK,0) for x,y in((-6,-5.6),(-3,-3.4),(0,-5.8),(3,-3.6),(6,-5.2)))+R(-9,2,18,2.4,BA,.8,.6)+''.join(L(x,2,x,4.4,.4) for x in range(-7,9,2)),5.4)+G(1230,380,R(-15,-14,30,14,SG,1,2)+R(-16,-3.4,32,3.6,HO,.9,1)+R(-16,-16,32,3.2,HO,.9,1)+bloom(-6,-8,SK,1.5)+bloom(4,-8.6,SK,1.1),5.4)+G(1374,350,L(-6,0,2,0,1.6,BA)+L(2,0,2,7,1.6,BA)+C(2,8,2.1,BA,.9),5)+T(1250,232,'',1)+T(1250,440,'lid, pins and comb, box, handle',22)+col(1250,'music box')
save('parts',1450,589,g)

# ---- what opens
AR=lambda x1,y1,x2,y2,cx,cy:P(f'M{x1} {y1} Q{cx} {cy} {x2} {y2}',w=3,c=PL,x='stroke-dasharray="7 7"')
b=G(230,312,postside(True),2.25)+AR(152,56,98,120,102,62)+T(200,350,'drops forward',26).replace('y="350"','y="352"')
b+=G(600,250,musicbox(True,-40),4.6)+AR(720,240,704,176,744,206)+T(600,352,'lifts, and winds',26)
b+=G(200,390,birdhouse(False),4.4)+G(290,616,R(-16,0,33,3.4,HO,.8,1),4.2)+arrow(312,650,366,650,3).replace(INK,PL)+T(200,700,'floor slides, for spring cleaning',24)
b+=G(600,640,treedoor(),4.0)+T(600,700,"doesn't",28)
save('swing',800,716,b)

# ---- how close you come
k=1.45
b=G(86,330,doll(),k)+G(170,330,postbox(False,True),k)+G(318,330,doll(),k)+G(394,330-196*k,L(0,-12,0,1,2,RO)+birdhouse(),k)+L(350,40,470,40,9,WD)+G(662,330,bole(50,190),k)+G(678,330,treedoor(),k)+G(544,334,M(axo()),k*1.5)+L(16,332,784,332,3.5)
b+=T(130,372,'at hand height',24)+T(350,372,'just above',24)+T(640,372,'nose to nose',24)
b+=E(400,540,268,118,'#dfe6c4',2.2,'#7f8f4c','5 10')+G(400,546,footprint(),.72)+arrow(560,540,656,540,3).replace(INK,PL)+arrow(606,540,500,540,3).replace(INK,PL)+T(586,524,'1 m',22,'middle',PL)+T(400,700,'clear ground all the way round',24)
save('look',800,716,b)

# ---- where things attach
b=P('M30 90 C160 70 330 74 520 96',w=30)+P('M30 90 C160 70 330 74 520 96',w=25,c=WD)
b+=G(170,64,birdhouse(),4.3)+G(170,72,E(0,4,5,9,'none',2.4,RO),4)+G(392,92,chime(),4)+G(610,540,postbox(),2.6)+G(840,540,bole(66,190),1.9)+G(840,540,treedoor(),2.0)+G(1126,540,starstone(),1.2)+L(20,540,1220,540,4)
for x,y,n in((222,60,1),(446,84,2),(650,336,3),(908,446,4),(1070,440,5),(884,560,6)): b+=num(x,y,n)
for i,t in enumerate(('rope loop, over the branch','chime, on a small hook','box, pegged to its post','door and frame, set into the root','gold stars and cord, set into the stone','spoon, lying loose on the step')): b+=num(1310,60+i*92,i+1)+T(1356,70+i*92,t,29,'start')
save('attach',2200,592,b)

# ---- what moves
def cell(i,b,a,c): x=220+i*440; return G(x,0,b)+T(x,488,a,30)+T(x,536,'still: '+c,25,it=True)
ring=lambda x,y,r:E(x,y,r,round(r*.5),'none',2.2,'#7f9da6')
b=cell(0,G(0,30,chime(9),6)+P('M-150 210 C-166 250 -164 290 -146 326',w=3,c=PL,x='stroke-dasharray="7 8"')+P('M150 210 C166 250 164 290 146 326',w=3,c=PL,x='stroke-dasharray="7 8"'),'the chime sways','tubes hanging straight')
b+=cell(1,G(0,40,birdhouse(),6.8),'somebody looks out','the bird, looking out')
b+=cell(2,G(-6,370,musicbox(True,30),6.4),'the drum turns','lid up, drum at rest')
b+=cell(3,G(0,440,table(),3.4)+''.join(P(f'M{x} 168 C{x-16} 140 {x+16} 116 {x} 84 C{x-12} 60 {x+10} 44 {x} 24',w=4,c='#a9a0a6') for x in(-88,92)),'steam goes up','a little steam, not moving')
b+=cell(4,G(0,236,footprint(True),1.42)+ring(-6,300,30)+ring(-6,300,60)+ring(116,170,16),'rain makes rings','still water')
save('moving',2200,592,b)
for n,(w,h,s) in out.items(): open(f'{S}{n}.svg','w').write(s)
