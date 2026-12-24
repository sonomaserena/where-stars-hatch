"""Line drawings for the Little Bakery supplement (LM-06-supplement-r01). Writes SVGs to the folder given as the first
argument. Units inside the parts are centimetres, ground line at y=0, up is negative."""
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
def lantern(x,y,s=1):   # hangs from y (the hook); 45 cm tall with its ring
    return G(x,y,C(0,6,6.5,'none',2.4,'#8a5c22')+P('M-6 13 L6 13 L16 20 L-16 20 Z',BR,1.8)+R(-14,20,28,22,GL,1.8)+L(-5,20,-5,42,1.4)+L(5,20,5,42,1.4)+P('M0 25 L1.6 29.5 L6 29.5 L2.5 32.5 L4 37 L0 34.2 L-4 37 L-2.5 32.5 L-6 29.5 L-1.6 29.5 Z',SK,.8)+R(-17,42,34,4,BR,1.6,1),s)
def bow(x,y,s=1): return G(x,y,P('M0 0 C-14 -12 -22 -8 -20 2 C-19 9 -10 6 0 0 C14 -12 22 -8 20 2 C19 9 10 6 0 0 Z',PL,1.4)+P('M-1 1 L-9 26 L-3 24 L0 4 L3 24 L9 26 L1 1 Z',PL,1.4),s)
def doll(): return R(-20,-42,17,42,'#7d5a4b')+R(3,-42,17,42,'#7d5a4b')+P('M-22 -104 L22 -104 L32 -42 L-32 -42 Z',IN)+C(6,-168,15,'#5a3d33')+C(0,-134,33,'#5a3d33')+E(0,-128,26,24,'#a9714f')+C(-9,-128,2.6,INK,0)+C(9,-128,2.6,INK,0)
def axo(): return P('M12 -4 C34 -2 48 -8 52 -14 C40 -14 24 -16 14 -14 Z',AX,2)+E(0,-13,15,14,AX,2)+''.join(E(sx*23,-46+i*11,9,5,'#d9727f',1.6) for sx in(-1,1) for i in range(3))+E(0,-37,20,17,AX,2)+C(-7,-38,2.2,INK,0)+C(7,-38,2.2,INK,0)

WA='#a8714c';CB='#f6e4c6';TE='#7f9f9d';MO='#a3a45a';FS='#b3a5ad';RD='#c9695a';EA='#cfa284'
def apple(s=1): return G(0,0,P('M0 -5 C-9 -11 -14 -2 -9 6 C-6 11 -3 10 0 8 C3 10 6 11 9 6 C14 -2 9 -11 0 -5 Z',RD,1.3)+L(0,-5,1,-11,1.4)+P('M1 -9 C5 -14 9 -12 9 -10 C6 -7 3 -7 1 -9 Z',CO,1),s)
def tuft(s=1): return G(0,0,P('M-14 0 C-12 -8 -10 -12 -8 -14 C-7 -8 -6 -4 -4 0 C-3 -8 0 -14 2 -18 C4 -10 4 -4 5 0 C7 -8 10 -11 13 -13 C13 -6 13 -3 12 0 Z',CO,1.3),s)

# ---- pieces of the bakery
TH='#e3b04f';WL='#f7e6cd';AP='#eeb3ac';AC='#f8e3b4';DK='#6e4c3b';PO='#9aa6bd';GY='#b9b4b2'
def croissant(s=1): return G(0,0,P('M-16 6 C-16 -6 -8 -12 0 -12 C8 -12 16 -6 16 6 C12 2 8 0 0 0 C-8 0 -12 2 -16 6 Z',TH,1.5)+L(-7,-10,-5,0,1.2)+L(7,-10,5,0,1.2),s)
def boots(s=1): return G(0,0,''.join(G(x,0,P('M-6 -11 L2 -11 L2 1 C8 2 10 5 9 9 L-6 9 Z',DK,1.3)+L(-6,-6,2,-6,1,SK)) for x in(-8,7)),s)
def pie(x,y,c=WO,s=1): return G(x,y,P('M-9 0 C-9 -9 9 -9 9 0 Z',c,1.3),s)
def tray(odd=False):
    b=R(-42,-4,84,6,GY,1.5,2)
    if not odd: return b+''.join(pie(x,-4) for x in(-31,-10,11,32))
    return b+pie(-31,-4)+C(-34,-8,1,INK,0)+C(-29,-9,1,INK,0)+C(-31,-6,1,INK,0)+pie(-10,-4)+L(-10,-11,-10,-20,1.6,'#7f9160')+leaf(-7,-17,4,CO,40)+pie(32,-4,'#b69ac0')
def log2(x): return C(x,-9,9,BK,1.6)+C(x,-9,4,CB,1.2)
def oven(open_=True):
    b=P('M-52 0 L-52 -62 L52 -62 L52 0 Z',FS)
    for x,y in((-34,-14),(0,-14),(34,-14),(-18,-32),(18,-32)): b+=E(x,y,15,8,'none',1.2)
    b+=P('M-56 -62 C-56 -138 56 -138 56 -62 Z',WL)+C(0,-84,21,GL if open_ else DK,2.4)
    if open_: b+=P('M-13 -72 C-10 -88 -4 -84 -2 -96 C4 -90 10 -86 12 -72 Z','#f0a04b',1.2)
    return b+C(-40,-80,11,GY,1.8)
def bowl(x,y,s=1): return G(x,y,P('M-17 -18 L17 -18 C16 -4 9 0 0 0 C-9 0 -16 -4 -17 -18 Z',SK,1.6)+L(-16,-14,16,-14,1.5,'#8fa2c4')+bloom(0,-7,PK,2.2),s)
def table():
    return R(-66,-78,132,9,WO,2,2)+R(-60,-69,9,69,WO,2)+R(51,-69,9,69,WO,2)+R(-60,-24,120,6,WO,1.6)+bowl(-36,-78)+R(-10,-85,34,6,TH,1.5,3)+L(-16,-82,-10,-82,3)+L(24,-82,30,-82,3)+P('M34 -78 L34 -84 L47 -82 L60 -84 L60 -78 Z',YE,1.4)
def jars(x,y): return ''.join(R(x+i*16,y-14,11,14,c,1.3,3) for i,c in enumerate((RD,TH,CO,'#b69ac0')))
def shelf(x,y): return jars(x+3,y)+R(x,y,68,5,WO,1.5)
def dome(w): return f'M{-w} 0 L{-w} -120 C{-w} -180 {-w+6} -240 {-w+30} -275 L{w-30} -275 C{w-6} -240 {w} -180 {w} -120 L{w} 0 Z'
def foot(w): return ''.join(E(x,-10,24,14,FS,1.8) for x in range(-w+16,w,44))
def thatch(w,h=410):
    b=P(f'M{-w-34} -222 C{-w-20} -300 {-w*.55} {-h+8} 0 {-h} C{w*.55} {-h+8} {w+20} -300 {w+34} -222 C{w*.7} -254 {w*.4} -262 0 -262 C{-w*.4} -262 {-w*.7} -254 {-w-34} -222 Z',TH)
    n=9
    for i in range(1,n):
        t=-1+2*i/n; b+=P(f'M{t*w*.62:.0f} {-h+26+34*t*t:.0f} C{t*w*.8:.0f} -340 {t*w*.95:.0f} -300 {t*w*1.02:.0f} {-262+16*t*t:.0f}',w=1.2,c='#b5842f')
    pts=[(-w*.55+i*w*.11, -h+24+22*(((-w*.55+i*w*.11)/(w*.55))**2)) for i in range(11)]
    for a in(0,1): b+=P('M'+' L'.join(f'{x:.0f} {y+(9 if (i+a)%2 else -9):.0f}' for i,(x,y) in enumerate(pts)),w=2.6,c=SK)
    return b
def chimney(x): return ''.join(R(x-28+(4 if i%2 else 0),-466+i*24,56-(8 if i%2 else 0),24,FS,1.8,7) for i in range(6))+R(x-34,-484,68,20,FS,2,8)
def smoke(x,y,s=1): return G(x,y,P('M0 0 C-14 -16 14 -30 0 -48 C-12 -62 12 -72 2 -88',w=3,c='#a99c9c'),s)
def sign(): return R(-60,-6,62,11,WA,2,3)+L(-42,5,-42,20,2.4,BR)+L(-14,5,-14,20,2.4,BR)+R(-54,20,54,42,WO,2,8)+G(-27,45,croissant(.95))
ARCH='M-55 {b} L-55 -200 C-55 -262 55 -262 55 -200 L55 {b} Z'
def lower(x=0): return G(x,0,R(-55,-120,110,120,WO,2,2)+L(-18,-118,-18,-2,1.4)+L(18,-118,18,-2,1.4)+R(-55,-100,30,7,YE,1.4)+R(-55,-28,30,7,YE,1.4)+C(42,-96,4.5,YE,1.4))
def upper(): return P('M-55 -122 L-55 -200 C-55 -262 55 -262 55 -200 L55 -122 Z',WO,2)+L(-18,-242,-18,-124,1.4)+L(18,-242,18,-124,1.4)+R(-55,-150,30,7,YE,1.4)+C(42,-140,4.5,YE,1.4)
def tag(): return L(0,-206,0,-192,1.8,TE)+C(0,-207,3,WA,1.4)+C(0,-174,18,CB,2)+G(0,-173,boots(.72))
def inside(): # the alcove seen through the open half
    return P(ARCH.format(b=-120),'#f3d49b',2)+shelf(-46,-188)+f'<g transform="translate(24 -120)">{P("M-27 0 C-27 -48 27 -48 27 0 Z",WL,1.6)+C(0,-15,11,GL,1.6)}</g>'
def openupper(): return P('M-57 -122 L-57 -206 L-82 -236 L-96 -218 L-96 -122 Z',WO,2)+L(-76,-222,-76,-124,1.3)+C(-90,-150,3.5,YE,1.3)
def frame(): return P('M-62 0 L-62 -200 C-62 -274 62 -274 62 -200 L62 0',w=7,c=DK)+P('M-62 0 L-62 -200 C-62 -274 62 -274 62 -200 L62 0',w=4,c=WO)
def door(state='open',boots_=False):
    if state=='open': return inside()+frame()+lower()+openupper()
    if state=='out': return P(ARCH.format(b=0),'#f3d49b',2)+shelf(-46,-188)+G(24,0,oven(),.5)+frame()+openupper()+P('M-57 0 L-57 -120 L-96 -120 L-96 0 Z',WO,2)
    return frame()+lower()+upper()+(tag() if boots_ else '')
def window(trays=True):
    b=R(-78,-216,156,96,GL,2,6)+L(-26,-214,-26,-122,2)+L(26,-214,26,-122,2)+P('M-76 -196 '+' '.join(f'q9.5 12 19 0' for _ in range(8))+' L76 -214 L-76 -214 Z',SK,1.4)+R(-92,-120,184,11,WO,2,3)
    return b+(G(0,-120,tray()) if trays else '')
def awning():
    b=''
    for i in range(8):
        x=-96+i*24; b+=P(f'M{x*.94:.0f} -246 L{(x+24)*.94:.0f} -246 L{x+24} -196 C{x+20} -184 {x+4} -184 {x} -196 Z',AP if i%2==0 else AC,1.6)
    return b
def bench(): return R(-62,-45,124,9,WO,2,3)+R(-50,-36,10,36,WO,2)+R(40,-36,10,36,WO,2)
def book(): return P('M-14 0 L0 -9 L14 0 L12 2 L0 -6 L-12 2 Z',PL,1.4)
def basket(s=1): return G(0,0,''.join(G(x,y,apple(1.1)) for x,y in((-16,-44),(2,-50),(18,-44)))+P('M-32 -40 L32 -40 L25 0 L-25 0 Z',TH,2)+L(-30,-26,30,-26,1.3)+L(-28,-13,28,-13,1.3),s)
def pot(): return P('M-15 -46 L15 -46 L13 -40 C26 -30 22 0 12 0 L-12 0 C-22 0 -26 -30 -13 -40 Z',PO,2)+P('M-15 -46 L15 -46 L13 -40 C26 -30 22 0 12 0 L-12 0 C-22 0 -26 -30 -13 -40 Z',PO,2)+bloom(-8,-54,SK,5)+bloom(9,-58,SK,5)
def front(state='open'):
    return smoke(150,-486)+chimney(150)+P(dome(255),WL,2.5)+foot(255)+thatch(255)+G(-95,0,door(state))+G(112,0,window()+awning())+G(-222,-226,sign())+G(-204,0,basket())+G(112,4,bench()+G(28,-46,book()))+G(232,4,pot())
def shut(x): return G(x,0,R(-34,-196,68,76,GL,2,16)+L(0,-196,0,-120,2)+L(-34,-160,34,-160,2)+R(-66,-196,28,78,WO,2,6)+R(38,-196,28,78,WO,2,6)+''.join(P(f'M{k} -152 c-9 -9 -5 -14 0 -9 c5 -5 9 0 0 9 Z',DK,1) for k in(-52,52)))
def side(): # chimney side; front of the building faces left
    return smoke(6,-486)+P(dome(150),WL,2.5)+foot(150)+thatch(150)+chimney(6)+shut(20)+P('M-150 -246 L-206 -196 C-206 -186 -198 -184 -194 -192 L-150 -214 Z',AP,2)+R(-172,-120,24,10,WO,2,3)+G(-196,4,R(-20,-45,40,9,WO,2,3)+R(-14,-36,8,36,WO,2)+R(6,-36,8,36,WO,2))+G(-150,4,G(0,0,pot(),.8))
def rear(): return smoke(-150,-486)+chimney(-150)+P(dome(255),WL,2.5)+foot(255)+thatch(255)+shut(0)
def view(b,cap): return G(450,598,b+ground(-440,440),1.0)+T(450,694,cap,28)
save('front',900,762,view(front(),'upper door open, oven lit'))
save('side',900,762,view(side(),'chimney side, front on the left'))
save('rear',900,762,view(rear(),'from behind'))

# ---- from above, roof off
u=1.0
W=P('M560 150 C560 96 610 70 660 70 L1130 70 C1190 70 1230 100 1230 150 L1230 360 C1230 420 1190 440 1130 440 L880 440 L880 408 L1190 408 L1190 102 L600 102 L600 408 L690 408 L690 440 L660 440 C600 440 560 410 560 360 Z',WL,3)
b=P('M596 98 L1194 98 L1194 412 L596 412 Z','#ead3b0',0)
b+=P('M612 266 L1010 266 L1010 412 L612 412 Z','#fbeecb',2.4)+W+R(690,408,190,32,'#fbeecb',0)
b+=T(890,190,'solid: wall and chimney',26)+E(950,322,50,44,WL,2.4)+C(908,336,13,GL,2)+R(1002,292,40,60,FS,2,8)
b+=R(626,274,240,36,WO,2,3)+C(664,292,13,SK,1.8)+R(700,287,48,9,TH,1.6,4)+P('M772 280 L808 280 L808 304 L772 304 Z',YE,1.6)
b+=E(770,366,30,20,'#e9d9bd',2)+C(770,366,20,AP,2)
b+=R(690,428,190,12,WO,2,2)+f'<g transform="translate(690 440) rotate(172)">{R(0,-6,176,12,WO,2,2)}</g>'
b+=R(930,424,240,26,WO,2,3)+R(1006,430,86,14,GY,1.6,3)
b+=P('M912 454 L1188 454 L1200 512 L900 512 Z','none',2.4,INK,'stroke-dasharray="9 7"')+R(980,528,150,40,WO,2,4)+C(600,500,34,TH,2)+C(590,494,10,RD,1.4)+C(608,506,10,RD,1.4)+C(1262,470,24,PO,2)
b+=''.join(E(785,y,46,24,ST,2.2) for y in(486,546,606))
for y,t,x2,y2 in((190,'worktable',650,284),(290,'baker stands here',738,362),(400,'door, open flat',560,452),(500,"Juniper's apples",566,500)): b+=T(410,y+8,t,28,'end')+L(422,y,x2,y2,2)
for y,t,x2,y2 in((230,'oven, under the chimney',1000,310),(360,'the sensible tray',1094,436),(470,'pot',1288,470),(560,'bench, awning above',1134,552)): b+=T(1350,y+8,t,28,'start')+L(1340,y,x2,y2,2)
save('plan',1750,654,b)

# ---- cut front to back through the doorway (front on the left)
s=1.25
b=P('M-290 0 L-290 18 L250 18 L250 0 Z',EA,0)
b+=P('M-64 -250 L250 -250 L250 0 L56 0 L56 -196 C56 -226 30 -236 0 -236 L-64 -236 Z','#ead3b0',2)+R(-64,-3,120,3,FS,1.5)
b+=G(150,40,chimney(0),.98)+P('M-120 -224 C-96 -300 -10 -386 130 -404 L250 -406 L250 -248 L60 -248 C-20 -252 -80 -246 -120 -224 Z',TH,2.4)
b+=P('M-64 0 L-78 0 L-78 -120 L-64 -120 Z',WO,2)+P('M-64 -236 L-86 -232 L-86 -262 L-64 -262 Z',WL,2)
b+=G(18,0,oven(),.6)+shelf(-14,-150).replace('width="68"','width="66"')
b+=G(-34,0,P('M-20 0 L-20 -42 L20 -42 L20 0 Z','#e9d9bd',2)+P('M-21 -104 L21 -104 L28 -40 L-28 -40 Z',SK,2)+C(2,-134,32,'#a5673c')+E(-8,-128,23,23,'#d99a6c')+P('M-30 -140 C-28 -172 32 -176 36 -134 C20 -152 -8 -154 -30 -140 Z',AP,2)+C(-18,-130,2.6,INK,0))
b+=G(-150,0,R(-14,-44,28,44,DK,2)+P('M-20 -104 L20 -104 L28 -40 L-28 -40 Z',IN)+C(-16,-164,13,'#5a3d33')+C(-2,-134,31,'#5a3d33')+E(8,-130,22,23,'#a9714f')+C(19,-131,2.6,INK,0))
b+=ground(-290,250)
s=1.2
save('section',860,700,G(455,585,b,s)+L(455-64*s,622,455+56*s,622,2.6)+L(455-64*s,612,455-64*s,632,2.6)+L(455+56*s,612,455+56*s,632,2.6)+T(450,664,'1.2 m, one long step',28)+T(648,470,'solid',26))

k=1.55
b=G(85,560,doll(),k)+G(270,560,frame()+P(ARCH.format(b=-120),'#f3d49b',2)+lower(),k)+G(520,560,R(-86,-120,172,11,WO,2,3)+G(0,-120,tray())+R(-60,-45,120,9,WO,2,3)+R(-48,-36,9,36,WO,2)+R(39,-36,9,36,WO,2),k)+G(755,560,axo(),k*1.5)+L(10,560,890,560,4)
for x,t,z in((85,'doll','1.7 m'),(270,'half-door','1.2 m'),(520,'sill and bench','1.2 m, 0.45 m'),(757,'hatchling','1 m')): b+=T(x,606,t,26)+T(x,640,z,24)
save('compare',900,804,b)

# ---- taken apart
g=G(250,430,thatch(200,360),.92)+T(250,268,'thatch',24)
g+=G(425,672,chimney(0),.72)+T(425,476,'chimney',24)
g+=G(135,560,upper(),.95)+G(290,470,lower(),.95)+T(135,476,'upper half',24)+T(290,512,'lower half',24)
g+=G(640,330,window(False),1.0)+T(640,254,'window and sill',24)+G(640,560,awning(),1.0)+R(538,306,204,8,WA,1.8,4)+T(640,412,'awning, on a rail',24)
g+=G(860,60,sign(),1.35)+T(826,180,'sign',24)+G(850,400,oven(),1.15)+T(850,436,'oven',24)
g+=G(1050,190,table(),1.25)+T(1050,226,'worktable',24)+G(1030,330,tray(),1.35)+T(1030,366,'sensible',24)+G(1190,330,tray(True),1.35)+T(1190,366,'not sensible',24)
g+=G(1300,330,tag(),1.5)+T(1300,130,'boots tag',24)+G(1090,520,bench(),1.2)+T(1090,556,'bench',24)+G(1290,520,basket(),1.2)+T(1290,556,'apples',24)+G(640,530,book(),2.4)+T(640,566,'frightening book',24)
save('parts',1450,589,g)

# ---- how the door works
b=''
for i,(st,t) in enumerate((('shut','both shut'),('open','upper open'),('out','both open'))): b+=G(152+i*252,440,door(st),1.12)+T(148+i*252,494,t,28)
save('swing',800,716,L(20,440,780,440,3)+b+T(400,580,'they open outward and lie flat against the wall',27))

# ---- looking in, from the side
s=1.7
b=R(0,-3,120,3,FS,1.5)+P('M120 0 L120 -250 L160 -250 L160 0 Z','#ead3b0',2)+R(-14,-120,14,120,WO,2,2)+G(76,0,oven(),.72)+shelf(48,-170)
eye=(-34,-138); b+=''.join(L(eye[0],eye[1],x,y,2,PL,'7 6') for x,y in((118,-210),(118,-60)))
b+=G(-62,0,R(-14,-44,28,44,DK,2)+P('M-20 -104 L20 -104 L28 -40 L-28 -40 Z',IN)+C(-16,-164,13,'#5a3d33')+C(-2,-134,31,'#5a3d33')+E(8,-130,22,23,'#a9714f')+C(19,-131,2.6,INK,0)+P('M10 -96 L52 -126 L58 -118 L18 -86 Z','#a9714f',1.8))
b+=ground(-170,170)
save('look',800,716,G(400,500,b,s)+T(400,566,'leaning on the door, you see all of it',28)+T(400,606,'a hatchling needs a lift',28))

# ---- where things attach
def num(x,y,n): return C(x,y,23,PL,0)+T(x,y+10,str(n),28,c='#fff8ee')
b=G(500,540,smoke(150,-486,0.01)+chimney(150)+P(dome(255),WL,2.5)+foot(255)+thatch(255)+G(-95,0,door('shut',True))+G(112,0,window()+awning())+G(-222,-226,sign())+G(112,4,bench()+G(28,-46,book())),1.02)+L(140,540,900,540,4)
for x,y,n in((204,336,1),(452,362,2),(740,410,3),(738,300,4),(700,508,5),(500,104,6)): b+=num(x,y,n)
for i,t in enumerate(['the sign, on its bracket by two chains','the boots tag, on a peg, only when Mallow is out','the sensible tray, on the sill','the awning, on its rail','the book, and room for two, on the bench','snow, on thatch, awning, sign and bench']): b+=num(1010,84+i*86,i+1)+T(1056,94+i*86,t,30,'start')
save('attach',2200,592,b)

# ---- what moves
def cell(i,b,a,c): x=220+i*440; return G(x,0,b)+T(x,488,a,30)+T(x,536,'still: '+c,25,it=True)
b=cell(0,G(0,764,chimney(0))+smoke(0,276,2.5),'smoke, oven lit','one curl, holding')
b+=cell(1,R(-150,70,190,26,WA,2,6)+f'<g transform="rotate(9 -30 96)">{L(-70,96,-70,150,5,BR)+L(10,96,10,150,5,BR)+R(-110,150,160,120,WO,3,20)+G(-30,222,croissant(3))}</g>'+P('M-110 330 A270 270 0 0 0 40 340',w=3,x='stroke-dasharray="6 8"'),'the sign swings','hanging straight')
b+=cell(2,G(0,620,awning(),1.9)+P('M-150 310 C-90 340 -20 290 40 320',w=3,x='stroke-dasharray="6 8"')+arrow(30,312,52,330,3.2),"the awning's edge lifts",'edge hanging')
b+=cell(3,G(0,404,oven(),2.7)+''.join(L(0+78*math.cos(a),177+78*math.sin(a),0+98*math.cos(a),177+98*math.sin(a),3,YE) for a in [i*math.pi/6 for i in range(12)]),'the oven breathes','steady glow')
b+=cell(4,G(0,380,tray(),3.4)+''.join(smoke(x,300,1.6) for x in(-70,0,70)),'steam over a new tray','no steam')
save('moving',2200,592,b)
for n,(w,h,s) in out.items(): open(S+n+'.svg','w').write(s)
