"""Line drawings for the Moon Garden supplement (LM-01-supplement-r01). Writes SVGs to the folder given as the
first argument. Units inside the garden parts are centimetres, ground line at y=0, up is negative."""
import math, os, sys
S=(sys.argv[1] if len(sys.argv)>1 else 'dia').rstrip('/')+'/'
os.makedirs(S,exist_ok=True)
INK='#5b463c';ST='#b3a598';MO='#a3a860';HO='#e2a553';CO='#9fae80';SO='#8a5d43';MI='#e8d2bd';BE='#a8b5a2';YE='#f0b23c'
PK='#dd9a9c';LV='#b79bc4';BU='#eccb6b';CR='#f6e9d2';BL='#a5b8d4';RO='#dca09c';SK='#fdf6ea';FOX='#e08a45';GR='#cfd8b6'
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

# ---- garden parts, seen from the side
def bloom(x,y,c,r=6): return ''.join(C(x+r*1.15*math.cos(a),y+r*1.15*math.sin(a),r*.78,c,1.2) for a in [i*2*math.pi/5-1.57 for i in range(5)])+C(x,y,r*.6,YE,1.2)
def flower(x,h,c,base=-32): return L(x,base,x,-h,2,'#7f9160')+E(x-6,base-6,6,3,CO,1.2)+E(x+6,base-10,6,3,CO,1.2)+bloom(x,-h,c)
COL=[PK,LV,BU,CR,BL,'#e79a78']
def flowers(xs): return ''.join(flower(x,54+(i*7)%19,COL[i%6]) for i,x in enumerate(xs))
def rimside(): return R(-180,-40,360,30,HO,2.5,3)+''.join(L(180*math.sin(math.radians(a)),-40,180*math.sin(math.radians(a)),-30,1.6)+C(180*math.sin(math.radians(a))+4,-36,1.5,INK,0) for a in(-60,-30,0,30,60))
def stones(): return ''.join(E(x,-15,17.5,15+(i%3),MO if i%3==1 else ST,2.2) for i,x in enumerate(range(-198,199,33)))
def flat(x): return E(x,-3,16,4.5,ST,2)
def benchfront(star=True,legs='rim'):
    b=''
    for x in(-52,52): b+=R(x-4,-60,8,60 if legs=='ground' else 20,BE,2)
    b+=P('M-62 -60 L-62 -88 C-60 -108 -30 -115 0 -115 C30 -115 60 -108 62 -88 L62 -60 Z',BE)
    b+=L(-22,-113,-22,-62,1.6)+L(22,-113,22,-62,1.6)+R(-65,-64,130,8,BE,2.2,3)
    if star: b+=bloom(0,-90,YE,6)
    else: b+=R(-60,-84,120,7,BE,2)
    return b
def benchside():   # faces left; front leg on the rim, back leg outside
    return R(170,-60,7,20,BE,2)+P('M219 0 L217 -60 L223 -115 C228 -118 232 -114 230 -108 L226 -56 L227 0 Z',BE,2.2)+R(160,-66,66,7,BE,2.2,3)+E(223,-2,13,4,ST,2)
ground=lambda a,b: L(a,0,b,0,3)
def doll(): return R(-20,-42,17,42,'#7d5a6b')+R(3,-42,17,42,'#7d5a6b')+P('M-22 -104 L22 -104 L32 -42 L-32 -42 Z',LV)+C(-27,-160,13,'#a97c50')+C(27,-160,13,'#a97c50')+C(0,-132,32,'#eec39a')+C(-10,-130,2.6,INK,0)+C(10,-130,2.6,INK,0)
def sitter():      # sits on the side-view bench, facing left
    return P('M172 -78 L160 -76 C152 -74 150 -66 151 -50 L160 -50 L163 -66 L190 -66 L192 -78 Z','#7d5a6b')+E(153,-47,9,5,'#a97c50',2)+P('M172 -118 L196 -118 L206 -66 L166 -66 Z',LV)+C(196,-174,12,'#a97c50')+C(184,-146,30,'#eec39a')+C(166,-146,2.6,INK,0)+P('M178 -106 L160 -84 L166 -78 L186 -94 Z',LV,2)
def kneeler():     # kneels at x=0, leans right
    return P('M-44 0 L-46 -12 L-6 -34 L18 -14 L14 0 Z','#7d5a6b')+E(-46,-6,8,6,'#a97c50',2)+P('M-26 -34 L4 -88 L30 -76 L14 -22 Z',LV)+C(10,-140,12,'#a97c50')+C(28,-110,30,'#eec39a')+C(46,-110,2.6,INK,0)+P('M18 -74 L70 -48 L66 -38 L12 -58 Z',LV,2)+C(72,-41,6,'#eec39a',2)
def fox(): return P('M14 -4 C40 -2 42 -26 26 -30 C22 -18 18 -12 12 -12 Z',FOX,2)+E(0,-13,15,14,FOX,2)+P('M-19 -44 L-20 -66 L-5 -52 Z',FOX,2)+P('M19 -44 L20 -66 L5 -52 Z',FOX,2)+E(0,-38,21,16,FOX,2)+E(0,-33,13,8,CR,0)+C(-8,-39,2.2,INK,0)+C(8,-39,2.2,INK,0)
def garden(): return rimside()+stones()

save('front',900,762,G(450,500,G(0,-4,benchfront(True))+flowers([-160,-128,-98,-66,-34,0,34,66,98,128,160])+garden()+ground(-232,232),1.85)+T(450,590,'3.6 m across the rim',28)+L(117,540,783,540,2.5)+L(117,528,117,552)+L(783,528,783,552))
save('side',900,762,G(440,500,flowers([-160,-124,-88,-50,-12,26,64,100,132])+garden()+benchside()+ground(-228,242),1.8)+T(830,556,'bench',28))
save('rear',900,762,G(450,500,flowers([-166,-138,-110,-82,82,110,138,166])+garden()+flat(-52)+flat(52)+benchfront(False,'ground')+ground(-232,232),1.85))

# ---- from above
def top(r=1,fl=True,bench=True):
    b=''.join(C(197*math.cos(a),197*math.sin(a),19.5+(i%2),MO if i%3==1 else ST,2) for i,a in enumerate([k*2*math.pi/31 for k in range(31)]))
    b+=C(0,0,180,HO)+C(0,0,168,SO)
    for k in range(12):
        a=k*math.pi/6+math.pi/12; ca,sa=math.cos(a),math.sin(a)
        b+=L(44*ca,44*sa,168*ca,168*sa,7,'#7d8c5c')+L(168*ca,168*sa,180*ca,180*sa,2)
        c=k*math.pi/6
        if fl: b+=bloom(122*math.cos(c-.09),122*math.sin(c-.09),COL[k%6],9)+bloom(96*math.cos(c+.1),96*math.sin(c+.1),COL[(k+2)%6],7)
    b+=C(0,0,45,MI)
    if bench: b+=E(224,-50,12,15,ST,2)+E(224,50,12,15,ST,2)+P('M168 -64 C174 -20 174 20 168 64 L226 64 C232 20 232 -20 226 -64 Z',BE)+L(216,-64,221,0,2)+L(221,0,216,64,2)
    return b
b=R(0,0,1750,654,'#eef0dc',0)+C(1720,330,520,RO)+C(1720,330,470,'#e8b3ae',1.6)+P('M1214 270 L1246 270 L1246 390 L1214 390 Z',LV)
for x,y in((1160,330),(1090,372),(1032,440),(1010,520),(1020,600)): b+=E(x,y,32,22,ST)
b+=C(620,327,322,'none',3,'#8fa06e','4 12')+G(620,327,top(),1.12)+T(1470,342,'cottage',34)+T(1200,300,'door',28,'end')+T(1070,610,'path',28,'start')+T(150,342,'meadow',32)+T(900,120,'clear grass all round',28,'start')+L(890,122,872,150,2.5)+T(964,250,'bench',28,'start')+L(958,242,884,282,2.5)
save('plan',1750,654,b)
b=C(0,0,335,'#e3e8cd',3,'#8fa06e')+C(0,0,216,'#f6efe0',0)+top(fl=False)
b+=arrow(275,-190,224,-92)+arrow(275,190,224,92)+L(-218,0,-333,0,3)+L(-218,-12,-218,12,3)+L(-333,-12,-333,12,3)+T(-275,-22,'1.2 m',26)
save('room',800,716,G(400,350,b))

# ---- cut through the middle
def cut():
    b=P('M-250 0 L-250 26 L250 26 L250 0 Z','#cbb98f',0)
    b+=R(-168,-8,336,8,'#d8c8ad',1.5)+''.join(E(x,-4,6,3.2,ST,1.2) for x in range(-160,166,14))+R(-168,-32,336,24,SO,2)
    b+=L(-166,-34,-46,-34,6,'#7d8c5c')+L(46,-34,166,-34,6,'#7d8c5c')+P('M-45 -12 L-45 -36 C-42 -42 42 -42 45 -36 L45 -12 Z',MI)
    b+=R(-180,-40,12,40,HO)+R(168,-40,12,40,HO)+E(-199,-15,18,16,ST)+E(199,-15,18,16,MO)
    return b+flower(-130,66,LV,-34)+flower(-100,58,BU,-34)+flower(96,56,PK,-34)+flower(122,40,CR,-34)+benchside()+sitter()+ground(-250,-218)+ground(218,250)
b=G(430,470,cut(),1.68)+T(100,330,'stones',26)+L(98,342,96,424)+T(200,280,'rim',26)+L(192,292,140,398)+T(430,340,'middle stone',26)+L(430,352,430,396)+T(270,570,'soil',26)+L(270,546,262,440)+T(430,612,'pebbles',26)+L(430,586,430,466)+T(600,570,'cord',26)+L(598,546,570,416)
save('section',860,700,b)
b=G(72,540,doll(),1.15)+G(500,540,flowers([-120,-84,-46,-6,34,72,108,134])+garden()+benchside()+G(-232,0,kneeler()),1.15)+G(832,540,fox(),1.15)+L(20,540,880,540,4)
b+=T(72,592,'doll',28)+T(72,628,'1.7 m',26)+T(480,592,'the bed and its bench',28)+T(480,628,'4.3 m across the stones',26)+T(820,592,'hatchling',26)
save('compare',900,804,b)

# ---- taken apart
def ring(y,rx,ry,n,rs,cols): return ''.join(E(rx*math.cos(a),y+ry*math.sin(a),rs,rs*.8,cols[i%len(cols)],2) for i,a in sorted(enumerate([k*2*math.pi/n for k in range(n)]),key=lambda t: math.sin(t[1])))
b=ring(500,216,54,24,24,[ST,ST,MO])
b+=P('M-190 335 A190 48 0 0 0 190 335 L190 359 A190 48 0 0 1 -190 359 Z',HO)+E(0,335,190,48,HO)+E(0,335,174,42,SK)+P('M-174 337 A174 42 0 0 1 174 337 A190 48 0 0 0 -174 337 Z','#c98f45',1.5)
for a in range(15,180,30): c,s=math.cos(math.radians(a)),math.sin(math.radians(a)); b+=L(190*c,335+48*s,190*c,359+48*s,2)
for a in range(15,360,30): c,s=math.cos(math.radians(a)),math.sin(math.radians(a)); b+=L(174*c,335+42*s,190*c,335+48*s,2)
b+=P('M-172 228 A172 42 0 0 0 172 228 L172 246 A172 42 0 0 1 -172 246 Z','#734a35')+E(0,228,172,42,SO)
for a in range(15,360,30): c,s=math.cos(math.radians(a)),math.sin(math.radians(a)); b+=L(46*c,134+12*s,172*c,134+42*s,8,'#7d8c5c')
b+=P('M-46 44 A46 13 0 0 0 46 44 L46 58 A46 13 0 0 1 -46 58 Z','#d8bfa8')+E(0,44,46,13,MI)
g=G(725,0,b)
for y,s in((58,'middle stone'),(144,'twelve cords'),(242,'bed of soil'),(352,'rim, in twelve pieces'),(508,'ring of stones')): g+=L(962,y-9,1010,y-9,2.5,d='4 7')+T(1024,y,s,28,'start')
g+=G(250,372,benchfront(True,'ground'),2.1)+T(250,425,'bench',28)
g+=''.join(G(1285+i*62,250,flower(0,60+i*8,c,0),1.6) for i,c in enumerate([PK,LV,BU]))+T(1347,300,'flowers',28)
save('parts',1450,589,g)

# ---- planting reach
b=G(0,0,P('M-250 0 L-250 24 L400 24 L400 0 Z','#cbb98f',0))
s=2.35
k=R(12,-32,135,24,SO,1.6)+R(12,-32,66,24,'#c98a5c',1.6)+R(12,-8,135,8,'#d8c8ad',1.4)+R(0,-40,12,40,HO,1.8)+E(-19,-15,18,16,ST,1.8)+P('M147 -12 L147 -36 C150 -42 190 -42 194 -36 L194 -12 Z',MI,1.8)+flower(112,58,LV,-34)
k+=G(-52,0,kneeler())+P('M44 -34 C48 -42 58 -42 62 -34 Z','#734a35',1.4)+P('M-32 -76 A92 92 0 0 1 78 -40',w=1.8,x='stroke-dasharray="4 5"')
save('planting',800,716,G(300,470,k,s)+L(20,470,205,470,3)+T(405,560,'planting place',28)+L(405,534,405,456,2.5)+T(690,560,'middle stone',26)+T(170,560,'from the grass',28))

# ---- attachments
def num(x,y,n): return C(x,y,23,'#8a5a66',0)+T(x,y+10,str(n),28,c='#fff8ee')
b=G(560,296,top(),1.24)
for x,y,n in((560+1.24*30,296-1.24*142,1),(560+1.24*226,296,2),(560,296,3),(560-1.24*130,296+1.24*148,4),(560+1.24*196,296+1.24*40,5)): b+=num(x,y,n)
for i,t in enumerate(['flowers, in the outer half of each plot','bench, on its piece of rim and two flat stones','the hatchling’s seat, on the middle stone','snow, on stones, rim, middle stone and bench','a sitting doll, or two side by side']): b+=num(1130,96+i*100,i+1)+T(1176,106+i*100,t,31,'start')
save('attach',2200,592,b)
# ---- moving
def cell(i,b,a,c): x=220+i*440; return G(x,0,b)+T(x,480,a,30)+T(x,528,'still: '+c,25,it=True)
b=cell(0,G(0,400,P('M0 0 C2 -40 18 -70 40 -92',w=3,c='#7f9160',x='stroke-dasharray="4 5"')+P('M0 0 C-2 -40 -18 -70 -40 -92',w=3,c='#7f9160',x='stroke-dasharray="4 5"')+L(0,0,0,-96,4,'#7f9160')+E(-10,-20,10,5,CO)+E(10,-30,10,5,CO)+bloom(0,-104,LV,11),2.4)+arrow(-60,90,-104,112)+arrow(60,90,104,112),'flowers sway','upright')
def bud(x,h,o): return L(x,0,x,-h,4,'#7f9160')+E(x-9,-20,9,5,CO)+(P(f'M{x-13} {-h} C{x-14} {-h-22} {x-4} {-h-32} {x} {-h-38} C{x+4} {-h-32} {x+14} {-h-22} {x+13} {-h} Z',CO)+P(f'M{x-3} {-h-30} L{x} {-h-38} L{x+3} {-h-30} Z',LV,1.5) if not o else bloom(x,-h-14,LV,12))
b+=cell(1,G(0,400,bud(-46,70,False)+bud(46,70,True)+arrow(-16,-62,16,-62,3),2.2),'a bud opens','closed, then open')
b+=cell(2,G(0,360,R(-70,0,140,30,SO)+P('M-34 0 C-30 -34 30 -34 34 0 Z','#734a35')+P('M-42 0 C-36 -52 36 -52 42 0',w=2.5,x='stroke-dasharray="4 5"')+arrow(0,-74,0,-48,3),2),'soil settles','a small mound')
b+=cell(3,G(-412,430,benchside()+sitter()+P('M140 -58 A26 26 0 0 0 158 -38',w=2.2,x='stroke-dasharray="4 4"')+R(168,-40,12,40,HO),2.2),'feet swing','hanging')
b+=cell(4,G(0,330,L(-80,14,80,14,14,'#7d8c5c')+fox()+arrow(-34,-20,-72,-20,3),2.1),'tiptoe along a cord','sitting on the stone')
save('moving',2200,592,b)
for n,(w,h,s) in out.items(): open(S+n+'.svg','w').write(s)
