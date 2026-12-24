"""Line drawings for the Grove and Hollow supplement (LM-07-supplement-r01). Writes SVGs to the folder given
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
PADS=((-74,-330,66,38),(22,-404,76,40),(132,-448,82,42),(246,-436,78,42),(346,-396,72,38),(412,-338,58,34),(-10,-300,48,28))
def limb(d,w): return P(d,w=w+4.6)+P(d,w=w,c=WD)
def trunk(roots=True):
    b=''
    if roots:
        for d in('M-40 -30 C-70 -20 -100 -16 -128 2 L-92 4 C-70 -4 -50 -8 -30 -10 Z','M30 -34 C64 -24 92 -16 120 2 L84 4 C64 -6 44 -10 24 -12 Z','M-14 -26 C-22 -12 -34 -4 -44 6 L-16 6 C-8 0 0 -8 6 -20 Z'): b+=P(d,WD,2)
    for d,w in(('M-14 -190 C-30 -230 -50 -270 -72 -318',15),('M40 -262 C40 -310 30 -350 22 -390',15),('M110 -290 C126 -340 130 -390 132 -430',16),('M200 -306 C226 -340 240 -380 246 -420',14),('M286 -322 C316 -340 334 -360 346 -388',13)): b+=limb(d,w)
    b+=P('M-56 0 C-34 -50 -58 -130 -16 -205 C26 -275 110 -300 200 -318 C280 -334 340 -338 404 -346 L408 -330 C360 -316 300 -286 240 -266 C170 -244 122 -218 96 -172 C70 -130 60 -60 78 0 Z',WD,2.4)
    for x,y,u,v in((-10,-50,-2,-16),(24,-90,-2,-18),(14,-150,8,-16),(56,-190,12,-14),(110,-250,18,-9),(190,-282,20,-6),(270,-306,20,-7),(36,-36,-3,-16)): b+=L(x,y,x+u,y+v,1.8,YE)
    return b+P('M-46 -6 C-34 -46 -48 -100 -26 -150 C-28 -100 -16 -50 -20 -6 Z',MO,1.2)
def tree(pale=(2,3),bare=False,roots=True):
    b=trunk(roots)
    if not bare: b+=''.join(G(x,y,pad(a,c,(PE,) if i in pale else (GN,))) for i,(x,y,a,c) in enumerate(PADS))
    return b
def stump(w=100,h=60):
    b=P(f'M{-w-22} 0 C{-w-4} -8 {-w+4} -26 {-w+6} {-h} L{w-6} {-h} C{w-4} -26 {w+4} -8 {w+22} 0 Z',WD,2.2)
    for k in(1,.7,.42,.16): b+=E(0,-h,round((w-6)*k,1),round(17*k,1),CB if k==1 else 'none',2 if k==1 else 1.2)
    for x in(-60,-22,20,58): b+=L(x,-h+24,x-3,-10,1.4)
    return b+P(f'M{-w-20} 0 C{-w} -14 {-w+22} -16 {-w+40} 0 Z',MO,1.2)
def shelf(x,y,s=1): return G(x,y,P('M-26 0 C-22 -14 22 -14 26 0 C14 7 -14 7 -26 0 Z',AM,1.6)+P('M-24 1 C-12 8 12 8 24 1',w=1.3,c=CB),s)
def log(): return R(-95,-70,200,70,WD,2.2,26)+E(-93,-35,20,34,CB,2)+E(-93,-35,13,24,'#7d5a4b',1.4)+L(-50,-52,70,-52,1.3)+L(-40,-22,80,-22,1.3)+P('M-10 -70 C10 -84 50 -84 74 -70 C50 -62 10 -62 -10 -70 Z',MO,1.2)+shelf(20,-34,.9)+shelf(56,-46,.7)
def toad(s=1): return G(0,0,P('M-5 0 C-4 -8 -5 -14 -4 -19 L4 -19 C5 -14 4 -8 5 0 Z',CB,1.4)+P('M-17 -16 C-15 -36 15 -36 17 -16 C8 -12 -8 -12 -17 -16 Z',RD,1.5)+C(-6,-24,2.6,SK,.6)+C(5,-26,3,SK,.6)+C(10,-19,2,SK,.6),s)
def button(s=1): return G(0,0,P('M-4 0 L-4 -11 L4 -11 L4 0 Z',CB,1.3)+P('M-12 -9 C-11 -23 11 -23 12 -9 C6 -7 -6 -7 -12 -9 Z',SK,1.4),s)
def tiny(s=1): return G(0,0,''.join(L(x,0,x+(x>0)*2-1,-h,2.4,WD)+P(f'M{x-7} {-h} C{x-5} {-h-9} {x+5} {-h-9} {x+7} {-h} Z',AM,1.2) for x,h in((-9,13),(0,20),(9,11))),s)
def chant(s=1): return G(0,0,P('M-4 0 C-4 -12 -14 -18 -19 -28 C-12 -34 -6 -28 0 -32 C6 -28 12 -34 19 -28 C14 -18 4 -12 5 0 Z',GO,1.5)+L(-2,-6,-9,-24,1)+L(1,-6,0,-26,1)+L(3,-6,9,-24,1),s)
def moonc(s=1): return G(0,0,P('M-4 0 L-3 -16 L3 -16 L4 0 Z',CB,1.3)+P('M-18 -13 C-16 -32 16 -32 18 -13 C8 -9 -8 -9 -18 -13 Z',LI,1.5)+P('M-14 -17 q3.5 4 7 0 q3.5 4 7 0 q3.5 4 7 0 q3.5 4 7 0',w=1.1,c=SK),s)
def pebble(x,y,a=9,c=FS): return E(x,y,a,a*.7,c,1.5)
def fern(s=1):
    b=''
    for x,h in((-40,26),(40,26),(-26,44),(26,44),(0,54)):
        q=lambda t:(2*(1-t)*t*x*.25+t*t*x, -(2*(1-t)*t*h*1.05+t*t*h))
        b+=P(f'M0 0 Q{x*.25:.1f} {-h*1.05:.1f} {x} {-h}',w=1.4,c='#7f8f4c')
        for i in range(1,9):
            t=i/8; u,v=q(t); u2,v2=q(max(0,t-.05)); a=math.degrees(math.atan2(v-v2,u-u2)); n=9.5*(1.12-t)
            b+=''.join(f'<g transform="translate({u:.1f} {v:.1f}) rotate({a+d:.0f})">{E(n/2,0,round(n/2+1,1),2.1,GN,.8)}</g>' for d in(-58,58))
    return G(0,0,b,s)
def stone(x,s=1): return G(x,0,P('M-24 0 C-28 -18 -10 -27 4 -25 C22 -23 28 -10 24 0 Z',FS,2)+P('M-17 -14 C-10 -26 6 -28 14 -21 C6 -17 -6 -19 -17 -14 Z',MO,1.2),s)
def ringfront(): return ''.join(G(x,y,f(s)) for x,y,f,s in((-34,6,button,1),(-6,14,tiny,1),(34,20,chant,1),(74,20,button,.9),(112,18,toad,1),(150,16,moonc,1),(196,12,tiny,1)))
def bankshape(a=-480): return f'M{a} 0 L{a} -90 L-130 -90 C-126 -72 -128 -58 -118 -50 L-72 -50 C-66 -40 -70 -30 -60 -25 L-14 -25 C-8 -16 -8 -8 0 0 Z'
def stairs(): return ''.join(P(f'M{x} {y} C{x-6} {y-13} {x+4} {y-15} {x+16} {y-13} L{x+50} {y-12} C{x+66} {y-10} {x+64} {y+6} {x+54} {y+8} L{x+8} {y+8} C{x+2} {y+8} {x} {y+4} {x} {y} Z',WD,2) for x,y in((-186,-78),(-126,-38),(-68,-13)))

# ---- the whole place, from three sides
K=.88
b=P(bankshape(),'#dde2c0',2.4)+G(-270,-88,tree())+stairs()+G(320,-6,log())+G(140,-4,stump())+G(262,-2,fern(1))+stone(-440,1)+stone(440,.9)+ground(-480,480)+ringfront()+P('M-480 40 C-300 70 -160 66 -60 44',w=20,c=ST)+P('M-480 40 C-300 70 -160 66 -60 44',w=1.5,x='stroke-dasharray="5 8"')
save('front',900,762,G(450,600,b,K)+T(450,716,'from the path',28))
b=P('M-420 0 L-420 -84 C-260 -96 260 -96 420 -84 L420 0 Z','#dde2c0',2.4)
b+=G(0,-90,P('M-70 0 C-40 -40 -42 -120 -30 -190 C-60 -230 -110 -262 -150 -300 L-138 -310 C-90 -282 -50 -264 -22 -258 C-18 -310 -26 -360 -30 -400 L-14 -402 C-6 -350 6 -300 12 -262 C50 -280 100 -300 146 -330 L154 -318 C110 -280 60 -236 34 -190 C40 -120 44 -40 74 0 Z',WD,2.4)+P('M-60 0 C-90 -12 -110 -4 -130 4 L-60 6 Z',WD,2)+P('M60 0 C90 -12 110 -4 130 4 L60 6 Z',WD,2)+''.join(G(x,y,pad(a,c,(PE,) if p else (GN,))) for x,y,a,c,p in((-150,-330,72,38,0),(150,-346,72,38,0),(-82,-400,76,40,0),(76,-410,78,40,1),(-10,-448,78,40,1),(0,-316,60,32,0))))
b+=''.join(R(-w,y,2*w,h,WD,2.2,10) for w,y,h in((74,-92,42),(84,-52,27),(94,-27,27)))
b+=P('M-420 -40 C-340 -34 -270 -10 -190 40',w=20,c=ST)+P('M-420 -40 C-340 -34 -270 -10 -190 40',w=1.5,x='stroke-dasharray="5 8"')
b+=ground(-440,440)+G(316,0,C(0,-35,35,WD,2.2)+C(0,-35,24,'#7d5a4b',1.6)+P('M-24 -62 C-12 -76 16 -76 26 -60 C10 -56 -10 -56 -24 -62 Z',MO,1.2))+G(262,0,fern(1))+G(150,14,stump())+''.join(G(x,y,f(z)) for x,y,f,z in((-170,8,button,1.1),(-134,16,tiny,1.1),(-92,20,toad,1.1),(-48,20,button,1),(-6,20,moonc,1)))+stone(396,1)+stone(-392,1)
save('side',900,762,G(450,600,b,K)+T(450,716,'from the hollow, looking up the stairs',28))
b=P(bankshape(),'#dde2c0',2.4)+G(-270,-88,tree())+stone(-400,1)+G(-190,0,fern(.8))+G(150,-6,stump())+G(258,10,log())+G(60,6,fern(1))+stone(420,1)+ground(-480,480)
save('rear',900,762,G(450,600,M(b),K)+T(450,716,'from behind',28))

# ---- from above
def knees(x,y,s=1): return E(x-13*s,y,11*s,14*s,EA,1.8)+E(x+13*s,y,11*s,14*s,EA,1.8)
b=P('M470 610 C370 520 350 180 460 60 C600 10 760 30 812 90 C850 180 820 250 830 330 C838 440 800 560 720 612 Z','#dfe6c4',2.4)+P('M830 330 C900 60 1250 20 1330 190 C1390 380 1290 590 1060 600 C930 600 840 480 830 330 Z','#efe0c8',2.4)
b+=P('M430 650 C560 590 700 640 830 570 C910 530 930 500 960 470',w=40,c=ST)+P('M430 650 C560 590 700 640 830 570 C910 530 930 500 960 470',w=1.6,x='stroke-dasharray="6 9"')
for x2,y2,w in((470,230,16),(480,370,18),(560,440,18),(580,170,16),(690,180,18)): b+=P(f'M590 300 Q{(590+x2)/2+14:.0f} {(300+y2)/2-10:.0f} {x2} {y2}',w=w+4)+P(f'M590 300 Q{(590+x2)/2+14:.0f} {(300+y2)/2-10:.0f} {x2} {y2}',w=w,c=WD)
b+=P('M590 300 C660 280 720 300 780 262',w=38)+P('M590 300 C660 280 720 300 780 262',w=34,c=WD)+E(716,288,21,13,CB,1.8)+E(757,276,11,8,CB,1.8)
b+=C(590,300,46,WD,2.4)+C(590,300,26,'none',1.5)
b+=''.join(f'<g transform="rotate(8 {x} 380)">{R(x-19,328,38,104,WD,2,10)}</g>' for x in(790,834,878))
b+=C(1010,236,92,WD,2.4)+C(1010,236,78,CB,2)+C(1010,236,54,'none',1.4)+C(1010,236,30,'none',1.4)+C(1010,236,9,'none',1.4)
b+=f'<g transform="rotate(24 1210 200)">{R(1120,168,180,64,WD,2.2,22)}{E(1122,200,16,30,CB,1.8)}{E(1200,232,20,9,AM,1.5)}{E(1242,232,15,8,AM,1.5)}</g>'
for i,(a,c,r) in enumerate(((198,SK,9),(236,AM,8),(252,RD,12),(276,SK,9),(294,AM,8),(2,RD,13),(20,GO,14),(40,AM,8),(76,LI,14),(98,SK,9),(112,RD,11),(128,AM,8))): t=math.radians(a); b+=C(1096+128*math.cos(t),470+82*math.sin(t),r,c,1.6)
b+=knees(1046,346,.9)+E(736,288,268,232,'none',3,'#7f8f4c','4 11')
for y,t,x2,y2 in((92,'edge of the leaves',560,116),(200,'its roots',476,230),(308,'whispering tree',552,304),(470,'low bank, 0.9 m up',440,470),(602,'path, the gentle way',490,630)): b+=T(312,y+8,t,27,'end')+L(324,y,x2,y2,2)
for y,t,x2,y2 in((196,'mossy log',1290,222),(300,"Fern's knees",1070,344),(434,'root stairs',892,420),(540,'broken ring',1216,506)): b+=T(1424,y+8,t,27,'start')+L(1412,y,x2,y2,2)
b+=T(1250,48,'old stump',27)+L(1180,56,1042,158,2)+T(950,44,'two worn places',27)+L(880,54,752,264,2)
save('plan',1750,654,b)

# ---- cut through bank and hollow
b=P('M-480 0 L-480 150 L460 150 L460 0 Z',EA,0)+P(bankshape(),'#dcb797',0)+P('M-480 -90 L-130 -90 C-126 -72 -128 -58 -118 -50 L-72 -50 C-66 -40 -70 -30 -60 -25 L-14 -25 C-8 -16 -8 -8 0 0 L460 0',w=6,c='#9aa35c')
b+=P('M160 -640 L300 -640 L250 -66 L36 -66 Z','#fbecc0',0,x='opacity=".85"')
b+=P('M-250 -80 C-210 10 -120 66 -20 78 C40 84 80 78 104 66',w=17)+P('M-250 -80 C-210 10 -120 66 -20 78 C40 84 80 78 104 66',w=13,c=WD)+P('M170 -4 C168 30 150 54 112 64',w=21)+P('M170 -4 C168 30 150 54 112 64',w=17,c='#8d6a55')
b+=G(-270,-88,tree())+stairs()+G(140,0,stump())+G(270,0,toad(1.2))+G(312,0,tiny(1.2))+G(360,0,fern(1))+''.join(pebble(x,y,15) for x,y in((-420,60),(-330,120),(-60,122),(60,126),(250,112),(400,70),(330,40)))
b+=P('M330 -640 C300 -590 300 -560 330 -530 C380 -520 430 -540 460 -540 L460 -640 Z',GN,2)+P('M-480 -640 L110 -640 C130 -604 60 -600 0 -606 C-160 -590 -320 -610 -480 -580 Z',GN,2)
save('section',860,700,G(436,520,b,.82)+T(622,44,'the gap',26)+T(430,676,'a cut through, with the long root',28))

k=.95
b=G(144,600,tree((2,3)),k)+G(326,600,doll(),k)+G(410,600,axo(),k*1.55)+G(560,600,stump(),k)+G(694,600,toad(1),k)+G(796,600,log(),k*.86)+L(10,600,890,600,4)
for x,t,z in((110,'tree','4.9 m'),(312,'doll','1.7 m'),(416,'hatchling','1 m'),(560,'stump','0.6 m'),(690,'toadstool','0.35 m'),(812,'log','0.7 m')): b+=T(x,646,t,23)+T(x,680,z,23)
b+=L(250,400,476,400,2.2,PL,'6 7')+arrow(470,592,470,408,2.4).replace(INK,PL)+T(486,440,'2.1 m clear',22,'start',PL)
save('compare',900,804,b)

# ---- taken apart
g=G(120,330,trunk(),.66)+T(190,372,'trunk and roots',24)+G(520,130,pad(80,42),1)+G(520,250,pad(80,42,(PE,)),1)+T(520,330,'leaf pads, both sides',24)
g+=G(752,140,P('M-66 20 C-74 -10 -56 -26 -30 -24 L46 -22 C70 -18 66 14 50 22 Z',WD,2.4)+P('M-40 -16 C-10 -22 20 -20 44 -14',w=2,c=CB)+P('M-60 18 C-50 6 -36 8 -30 21 Z',MO,1.2),1.1)+G(752,240,P('M-60 16 C-66 -8 -50 -16 -30 -16 L46 -14 C64 -10 60 12 48 17 Z',WD,2.4),1.1)+G(752,310,P('M-60 16 C-66 -8 -50 -16 -30 -16 L46 -14 C64 -10 60 12 48 17 Z',WD,2.4),1.1)+T(752,372,'three root steps',24)
g+=G(1000,300,stump(),1)+T(1000,372,'old stump',24)+G(1290,290,log(),1.08)+T(1290,372,'log and shelf fungus',24)
for x,items in((130,((-60,button),(-22,tiny),(24,toad),(62,tiny))),(390,((-56,tiny),(-14,chant),(30,button),(62,button))),(640,((-44,toad),(0,button),(42,moonc)))): g+=E(x,514,98,12,MO,1.8)+''.join(G(x+dx*1.15,512,f(1.7)) for dx,f in items)
g+=T(390,570,'the ring, in three short pieces',24)+G(870,512,fern(1.5))+T(870,570,'fern',24)+G(1040,512,stone(0,1.4))+T(1040,570,'stones',24)+''.join(pebble(1190+i*34,504-(i%2)*7,13,(FS,CB,'#cfc6cd')[i%3]) for i in range(7))+T(1292,570,'pebbles, for winter',24)
save('parts',1450,589,g)

# ---- how a leaf whispers
twig=lambda: P('M-110 -6 C-60 -14 -20 -10 20 0',w=9)+P('M-110 -6 C-60 -14 -20 -10 20 0',w=6,c=WD)
for_=((130,oak(20,2,80,GN,180,2.4)),(380,oak(20,0,72,GN,128,2.4)),(640,oak(18,0,66,PE,58,2.4)))
b=''.join(G(x,110 if i<2 else 190,twig()+l) for i,(x,l) in enumerate(for_))
b+=T(150,350,'hanging still',27)+T(410,350,'lifting',27)+T(676,350,'turned over',27)
for i in range(3): b+=G(76+i*262,400,''.join(G(x*.36,y*.36+178,pad(a*.36,c*.36,(PE,) if j in ((0,1),(2,3),(4,5))[i] else (GN,)).replace('rotate','rotate')) for j,(x,y,a,c) in enumerate(PADS[:6])))
b+=arrow(90,590,720,590,4).replace(INK,PL)+T(400,640,'the pale patch crosses the whole tree',27)+T(400,678,'in about four breaths',27)
save('swing',800,716,b)

# ---- the way round
b=G(480,440,P('M-360 0 L-360 -90 L-130 -90 C-126 -72 -128 -58 -118 -50 L-72 -50 C-66 -40 -70 -30 -60 -25 L-14 -25 C-8 -16 -8 -8 0 0 Z','#dde2c0',2.4)+stairs()+L(-360,0,230,0,3)+G(-92,-50,axo(),1.05)+G(-264,-90,doll(),1)+G(170,0,toad(1.2))+G(210,0,tiny(1.2)),1.3)
for y1,y2,t in((-90,-50,'0.4 m'),(-50,-25,'0.25 m'),(-25,0,'0.25 m')): Y1,Y2=440+y1*1.3,440+y2*1.3; b+=L(500,Y1,500,Y2,2.4,PL)+L(490,Y1,510,Y1,2.4,PL)+L(490,Y2,510,Y2,2.4,PL)+T(522,(Y1+Y2)/2+9,t,24,'start',PL)
b+=P('M40 560 C260 560 420 630 760 640',w=28,c=ST)+P('M40 560 C260 560 420 630 760 640',w=1.6,x='stroke-dasharray="6 9"')+T(560,560,'or walk round, by the slope',27)+T(480,70,'the stair that is too tall',27)+arrow(440,90,296,300,3)
save('look',800,716,b)

# ---- where things attach
b=G(200,470,tree(),.9)+G(850,470,log(),1.4)+G(470,548,ringfront(),1.1)+L(20,474,1080,474,4)+G(960,560,''.join(pebble(i*30-60,-6*(i%2),12,(FS,CB)[i%2]) for i in range(5)))
for x,y,n in((320,66,1),(100,436,2),(985,444,3),(392,540,4),(850,552,5),(430,206,6)): b+=num(x,y,n)
for i,t in enumerate(['leaf pads, each on its own twig','moss, on roots and on the sides of steps','shelf fungus, two pieces on the log','the ring, three short pieces with gaps','pebbles, winter only, in the same places','snow, along the limb, stump and log']): b+=num(1190,66+i*92,i+1)+T(1236,76+i*92,t,30,'start')
save('attach',2200,592,b)

# ---- what moves
def cell(i,b,a,c): x=220+i*440; return G(x,0,b)+T(x,488,a,30)+T(x,536,'still: '+c,25,it=True)
b=cell(0,G(-98,430,tree((3,4)),.62)+arrow(-90,90,150,90,4).replace(INK,PL),'the pale patch crosses','some leaves already pale')
b+=cell(1,P('M20 40 L110 40 L70 330 L-90 330 Z','#fbecc0',0)+G(0,420,stump(),1.35)+E(-10,339,56,13,'#fbe2a0',1.6),'light slides over the stump','light in the middle')
b+=cell(2,G(0,410,fern(4.6))+P('M-170 210 A190 190 0 0 1 -110 140',w=3,x='stroke-dasharray="6 8"')+P('M170 210 A190 190 0 0 0 110 140',w=3,x='stroke-dasharray="6 8"'),'fronds nod','fronds at rest')
b+=cell(3,oak(-60,150,44,GN,-30)+oak(50,270,44,PE,-60)+oak(-60,374,44,GN,84)+P('M-60 160 C-50 200 40 180 52 196 M52 284 C40 316 -50 306 -60 332',w=3,x='stroke-dasharray="6 8"')+L(-150,400,150,400,3),'a leaf comes down','a leaf lying')
b+=cell(4,G(0,420,E(0,-20,27,20,'#ece4f7',0)+moonc(1),7)+P('M-150 300 C-170 200 -90 150 0 148 C90 150 170 200 150 300',w=3,c='#a58cc8',x='stroke-dasharray="6 8"'),"the Mooncap's rim glows",'a steady rim')
save('moving',2200,592,b)
for n,(w,h,s) in out.items(): open(S+n+'.svg','w').write(s)
