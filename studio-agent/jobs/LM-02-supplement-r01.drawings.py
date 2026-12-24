"""Line drawings for the Lanternwood supplement (LM-02-supplement-r01). Writes SVGs to the folder given as the
first argument. Units inside the wood's parts are centimetres, ground line at y=0, up is negative."""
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


# ---- parts of the wood, seen from the side
ground=lambda a,b: L(a,0,b,0,3)
def bloom(x,y,c,r=6): return ''.join(C(x+r*1.15*math.cos(a),y+r*1.15*math.sin(a),r*.78,c,1.2) for a in [i*2*math.pi/5-1.57 for i in range(5)])+C(x,y,r*.6,YE,1.2)
def leaf(x,y,r,c,a=0): return f'<g transform="translate({x} {y}) rotate({a}) scale({r/20})">'+P('M0 -23 C5 -20 6 -15 5 -11 C10 -16 18 -15 19 -9 C20 -4 15 -1 11 0 C17 1 19 7 15 11 C11 14 6 12 3 9 L0 20 L-3 9 C-6 12 -11 14 -15 11 C-19 7 -17 1 -11 0 C-15 -1 -20 -4 -19 -9 C-18 -15 -10 -16 -5 -11 C-6 -15 -5 -20 0 -23 Z',c,1.7)+L(0,-15,0,17,1,YE)+'</g>'
def lantern(x,y,s=1):   # hangs from y (the hook); 45 cm tall with its ring
    return G(x,y,C(0,6,6.5,'none',2.4,'#8a5c22')+P('M-6 13 L6 13 L16 20 L-16 20 Z',BR,1.8)+R(-14,20,28,22,GL,1.8)+L(-5,20,-5,42,1.4)+L(5,20,5,42,1.4)+P('M0 25 L1.6 29.5 L6 29.5 L2.5 32.5 L4 37 L0 34.2 L-4 37 L-2.5 32.5 L-6 29.5 L-1.6 29.5 Z',SK,.8)+R(-17,42,34,4,BR,1.6,1),s)
def bow(x,y,s=1): return G(x,y,P('M0 0 C-14 -12 -22 -8 -20 2 C-19 9 -10 6 0 0 C14 -12 22 -8 20 2 C19 9 10 6 0 0 Z',PL,1.4)+P('M-1 1 L-9 26 L-3 24 L0 4 L3 24 L9 26 L1 1 Z',PL,1.4),s)
def crook(s=1,lamp=True,rib=True): # 2.7 m post, hook reaching to the right; lantern foot at 2.0 m
    b=P('M-5 0 L-5 -228 C-5 -282 58 -282 58 -246 L49 -246 C49 -266 5 -266 5 -228 L5 0 Z',WO,2)
    b+=E(0,-3,15,6,CO,1.6)
    if rib: b+=bow(0,-150)
    if lamp: b+=lantern(53,-248)
    return G(0,0,b) if s==1 else M(b)
def benchfront(star=True):
    b=R(-84,-46,10,46,WO,2)+R(74,-46,10,46,WO,2)
    b+=P('M-78 -48 L-78 -88 C-70 -112 -35 -120 0 -120 C35 -120 70 -112 78 -88 L78 -48 Z',BE)
    for x in(-39,0,39): b+=L(x,-118 if x==0 else -114,x,-50,1.6)
    if star: b+=bloom(0,-84,YE,8)
    else: b+=R(-80,-104,160,8,WO,1.8,2)+R(-80,-66,160,8,WO,1.8,2)
    b+=R(-94,-100,13,100,WO,2,4)+R(81,-100,13,100,WO,2,4)
    if star: b+=R(-82,-54,164,9,BE,2,3)
    return E(0,0,122,8,ST,2)+b
def benchside():  # faces left
    return E(0,0,58,7,ST,2)+R(-34,-46,8,46,WO,2)+P('M24 0 L22 -52 L32 -118 C36 -122 41 -119 40 -114 L32 -50 L32 0 Z',BE,2)+R(-38,-54,66,8,BE,2,3)+R(-40,-80,70,8,WO,2,4)+R(-36,-74,8,26,WO,1.8)
def trunk(lean=1,h=250):
    b=P(f'M-62 0 C-40 -14 -34 -60 -26 -120 C-20 -170 -40 -200 -84 {-h} L-56 {-h-12} C-24 -222 -4 -208 4 -190 C16 -214 44 -230 74 {-h-16} L98 {-h+4} C56 -206 40 -176 38 -120 C38 -64 46 -18 74 0 Z',BK,2.4)
    for x,y in((-8,-40),(14,-90),(-2,-130),(20,-150),(4,-66)): b+=L(x,y,x+4,y-10,2,YE)
    return b if lean==1 else M(b)
def cloud(rx,ry,cols=(OL,OL,LV)):
    pts=[]; n=15
    b=E(0,0,rx*.9,ry*.86,OL,2)
    for i in range(n):
        a=i*2*math.pi/n; b+=leaf(round(rx*.86*math.cos(a),1),round(ry*.84*math.sin(a),1),34,cols[i%3],round(math.degrees(a))+90)
    for i in range(7):
        a=i*2*math.pi/7+.3; b+=leaf(round(rx*.45*math.cos(a),1),round(ry*.42*math.sin(a),1),32,cols[(i+1)%3],i*40)
    return b
def tree(lean=1): return trunk(lean)+G(0,-330,cloud(170,104))
def glow(h=80,s=1,lit=True):
    b=P(f'M0 0 C-4 {-h*.6} -2 {-h} 16 {-h} C28 {-h} 30 {-h*.9} 30 {-h*.82}',w=4,c='#7f9160')+E(-13,-8,14,5,CO,1.4)+E(13,-6,14,5,CO,1.4)
    b+=G(30,-h*.82,P('M-5 0 C-16 5 -17 20 -20 29 C-14 26 -11 32 -7 27 C-4 33 4 33 7 27 C11 32 14 26 20 29 C17 20 16 5 5 0 Z',PK,1.8)+(E(0,20,5,6,GL,1) if lit else '')+E(0,0,7,3.4,CO,1.4))
    return G(0,0,b,s)
def moonbell():
    cup=lambda x,y,s: G(x,y,C(0,-9,8,CR,1.4)+P('M-17 -20 C-19 6 19 6 17 -20 C12 -8 -12 -8 -17 -20 Z',MB,1.8),s)
    return P('M0 0 C-2 -20 -4 -34 -10 -46',w=3.4,c='#7f9160')+P('M-2 -18 C6 -28 14 -28 18 -34',w=3,c='#7f9160')+E(-15,-7,15,6,CO,1.4)+E(15,-6,15,6,CO,1.4)+cup(-10,-46,1)+cup(20,-34,.85)
def moth(s=1,up=False):
    w=P('M0 -2 C-10 -20 -30 -18 -26 -4 C-24 4 -10 5 0 3 Z',MB,1.6)+P('M0 -2 C10 -20 30 -18 26 -4 C24 4 10 5 0 3 Z',MB,1.6)
    return G(0,0,w+C(-17,-7,2.6,YE,.6)+C(17,-7,2.6,YE,.6)+E(0,1,4.5,8,CR,1.4)+P('M-2 -7 C-5 -14 -9 -15 -12 -15 M2 -7 C5 -14 9 -15 12 -15',w=1.6,c='#c98a1c'),s)
def doll(): return R(-20,-42,17,42,'#7d5a4b')+R(3,-42,17,42,'#7d5a4b')+P('M-22 -104 L22 -104 L32 -42 L-32 -42 Z',IN)+C(6,-168,15,'#5a3d33')+C(0,-134,33,'#5a3d33')+E(0,-128,26,24,'#a9714f')+C(-9,-128,2.6,INK,0)+C(9,-128,2.6,INK,0)
def lying():  # on its back, head to the right, looking up
    return P('M-92 -2 L-92 -18 L-40 -26 L-40 0 Z','#7d5a4b')+P('M-42 0 L-42 -30 L18 -28 L18 0 Z',IN)+E(-96,-10,8,10,'#7d5a4b')+C(62,-14,12,'#5a3d33')+C(42,-26,27,'#5a3d33')+E(37,-30,20,20,'#a9714f')+C(33,-41,2.4,INK,0)
def keeper(arm=True): # side view, faces right, long hooked pole
    b=R(-14,-34,13,34,'#a8a2a0')+R(3,-34,13,34,'#a8a2a0')+E(-5,-3,12,5,PL,1.6)+E(13,-3,12,5,PL,1.6)
    b+=P('M-22 -120 L20 -120 L34 -28 L-38 -28 Z',IN)+P('M-20 -160 C-40 -140 -38 -90 -32 -72 L-18 -72 C-14 -100 -8 -130 -6 -150 Z','#5a3d33')+C(4,-152,31,'#5a3d33')+E(13,-148,22,24,'#8a5a44')+C(24,-150,2.6,INK,0)+bow(-24,-130,.7)
    if arm: b+=P('M2 -112 L46 -150 L58 -128 L26 -84 Z',IN,2)+C(52,-140,7,'#8a5a44',2)
    return b
def axo(): return P('M12 -4 C34 -2 48 -8 52 -14 C40 -14 24 -16 14 -14 Z',AX,2)+E(0,-13,15,14,AX,2)+''.join(E(sx*23,-46+i*11,9,5,'#d9727f',1.6) for sx in(-1,1) for i in range(3))+E(0,-37,20,17,AX,2)+C(-7,-38,2.2,INK,0)+C(7,-38,2.2,INK,0)
def canopy(x0,x1,gap=None,y=-345,h=70):
    b=''; i=0; x=x0
    while x<=x1:
        for k in range(4):
            xx=x+(k%2)*20
            if gap and gap[0]<xx<gap[1]: continue
            b+=leaf(round(xx),y-h/2-34+k*h/2+(i%3)*8,38,[OL,LV,OL,OL][(i+k)%4],(i*53+k*70)%360)
        x+=44; i+=1
    return b
def G6(xs): return ''.join(G(x,0,glow(h)) for x,h in xs)

K=.98
save('front',900,762,G(450,560,G(-300,0,trunk(1))+G(300,0,trunk(-1))+canopy(-420,420)+G(0,-26,benchfront(True))+G(-190,-6,crook(1))+G(190,-6,crook(-1))+G6([(-372,86),(-240,70)])+G(236,0,glow(76))+G(372,0,M(glow(88)))+''.join(E(x,8,52,9,ST,2) for x in(-216,-108,0,108,216))+E(0,34,60,11,ST,2)+E(0,64,70,13,ST,2)+ground(-440,-90)+ground(90,440),K)+T(450,692,'from the path',28))
save('side',900,762,G(450,590,G(-315,0,trunk(1))+G(330,0,trunk(-1))+canopy(-430,430,(-130,120))+G(-150,0,crook(1))+G(110,0,crook(-1))+G(215,0,benchside())+G6([(-235,80),(268,64)])+''.join(E(x,5,34,6,ST,1.8) for x in(-190,-60,20,100))+ground(-440,440),K)+T(450,692,'path on the left, bench on the right',28))
save('rear',900,762,G(450,590,G(-310,0,trunk(1))+G(310,0,trunk(-1))+canopy(-420,420)+G(-205,-12,crook(1))+G(205,-12,crook(-1))+G(-130,-16,G(0,0,crook(1),.8))+G(130,-16,G(0,0,crook(-1),.8))+benchfront(False)+G6([(-375,78)])+G(372,0,M(glow(90)))+ground(-440,440),K)+T(450,692,'from behind the bench',28))

# ---- from above
RX,RY=390,300   # centre line of the ring, cm
def ring(n=30): return ''.join(E(round(RX*math.cos(a),1),round(RY*math.sin(a),1),41,34,ST,2) for a in [k*2*math.pi/n for k in range(n)])
LAMP=[(-150,-1),(-120,0),(178,0),(2,0),(60,0),(120,0)]
def lamp(a,n=None):
    r=lambda k:(round((RX+k)*math.cos(math.radians(a))),round((RY+k)*math.sin(math.radians(a))))
    x,y=r(92); x2,y2=r(40); return C(x,y,10,WO,2)+L(x,y,x2,y2,7,WO)+C(x2,y2,22,BR,2)+C(x2,y2,12,GL,1.6)
def benchtop(): return E(0,0,122,66,ST,2)+R(-92,-34,184,58,BE,2.2,6)+R(-92,-42,184,14,BE,2.2,5)+R(-104,-42,15,66,WO,2,4)+R(89,-42,15,66,WO,2,4)
def top(trees=True,gap=True):
    b=E(0,0,RX+190,RY+170,'#e3e8cd',0)+E(0,0,RX,RY,'#d3dcb4',0)+ring()+''.join(E(0,RY+66+i*70,56,30,ST,2) for i in range(3))
    b+=G(0,-412,benchtop())
    b+=''.join(lamp(a) for a in(-158,-128,-52,-22,36,144))
    if trees:
        for a in(176,-142,-38,4,58,122): 
            x=(RX+215)*math.cos(math.radians(a)); y=(RY+165)*math.sin(math.radians(a)); b+=G(round(x),round(y),E(0,0,105,82,OL,2)+leaf(-30,-10,38,LV,20)+leaf(34,14,38,OL,80)+leaf(4,-34,34,OL,150)+C(0,0,24,BK,2))
    if gap: b+=E(0,0,205,170,'none',3,IN,'5 13')
    return b
s=.50
b=G(840,322,top(),s)+T(1440,110,'trees',30,'start')+L(1430,102,1126,166,2)+T(1440,215,'six lanterns',30,'start')+L(1430,207,1092,250,2)+T(1440,325,'ring of stones',30,'start')+L(1430,317,1244,317,2,d='2 6')+L(1244,317,1076,317,2,d='2 6')+T(1440,435,'gap in the leaves',30,'start')+L(1430,427,930,372,2)+T(1440,585,'path in',30,'start')+L(1430,577,880,568,2)
b+=T(270,105,'bench,',30,'end')+T(270,143,'facing the path',30,'end')+L(284,108,770,98,2)+T(270,440,'grass',30,'end')+L(284,430,740,350,2)
save('plan',1750,654,b)
b=G(400,350,top(False,False)+arrow(-300,196,-372,60,7).replace(INK,PL)+arrow(300,196,372,60,7).replace(INK,PL)+arrow(0,520,0,360,7).replace(INK,PL)+G(-60,70,E(0,0,26,74,'none',3,PL,'5 9'))+G(60,70,E(0,0,20,50,'none',3,PL,'5 9')),.60)+T(470,660,'room for two,',28,'start')+T(470,694,'all the way round',28,'start')+T(20,676,'two places to lie down',28,'start')+L(180,650,380,410,2)
save('room',800,716,b)

# ---- cut through the middle
b=G(430,560,P('M-440 0 L-440 24 L440 24 L440 0 Z','#cbb98f',0)+G(-330,0,trunk(1))+G(335,0,trunk(-1))+P('M-28 -44 L-150 -470 L190 -470 Z','#dcdcf0',1.6,IN,'stroke-dasharray="5 9" fill-opacity=".55"')+canopy(-430,430,(-160,175))+G(-190,0,crook(1))+G(118,0,crook(-1))+G(228,0,benchside())+G(-70,0,lying())+''.join(E(x,4,34,6,ST,1.8) for x in(-205,150))+ground(-440,440)+''.join(P(f'M{x} {y-9} L{x+2.5} {y-2.5} L{x+9} {y} L{x+2.5} {y+2.5} L{x} {y+9} L{x-2.5} {y+2.5} L{x-9} {y} L{x-2.5} {y-2.5} Z',YE,1) for x,y in((-60,-430),(30,-462),(100,-420),(-10,-395),(60,-385))),.94)+T(430,640,'lie down and look up',28)
save('section',860,700,b)
k=1.5
b=G(78,560,doll(),k)+G(176,560,crook(1),k)+G(352,560,glow(80),k)+G(470,560,moonbell(),k)+G(650,560,G(0,0,benchfront(True),.86),k)+G(822,560,axo(),k*.8)+L(20,560,890,560,4)
b+=T(78,606,'doll',26)+T(78,640,'1.7 m',24)+T(204,606,'lantern post',26)+T(204,640,'2.7 m',24)+T(362,606,'Glowbell',26)+T(362,640,'0.6 to 1 m',24)+T(478,690,'Moonbell',26)+L(474,664,474,580,2)+T(648,606,'bench',26)+T(648,640,'1.9 m',24)+T(828,606,'hatchling',26)
save('compare',900,804,b)

# ---- taken apart
g=G(150,560,P('M-5 0 L-5 -228 C-5 -282 58 -282 58 -246 L49 -246 C49 -266 5 -266 5 -228 L5 0 Z',WO,2),1.85)+G(330,300,bow(0,0),2.4)+G(330,96,lantern(0,0),2.4)+G(330,480,E(0,0,15,6,CO,1.6)+''.join(leaf(x,-3,8,CO,x*6) for x in(-12,0,12)),3.4)
g+=T(390,150,'lantern',26,'start')+T(390,322,'plum bow',26,'start')+T(404,478,'collar of',26,'start')+T(404,508,'leaves',26,'start')+T(192,582,'crook',24)
g+=G(800,470,trunk(1),.92)+T(800,512,'trunk and roots',26)+G(800,122,cloud(158,88),.92)+L(800,196,800,214,2.5,d='4 7')
g+=G(1200,170,benchfront(True),1.15)+T(1200,214,'bench',26)+E(1200,290,140,24,ST)+T(1200,352,'its one flat stone',26)
g+=G(1060,520,glow(80),1.5)+T(1080,560,'Glowbell',26)+E(1290,480,70,32,ST)+T(1290,560,'ring stone',26)
save('parts',1450,589,g)

# ---- hanging a lantern
s=1.95
b=G(230,610,P('M-120 0 L-120 14 L300 14 L300 0 Z','#cbb98f',0)+keeper()+L(20,-94,118,-262,6,'#8a5c22')+P('M118 -262 C122 -272 134 -270 132 -258',w=5,c='#8a5c22')+lantern(132,-262)+M(G(-230,0,crook(1,False)))+P('M96 -205 C108 -250 136 -282 172 -256',w=2.4,c=PL,x='stroke-dasharray="6 7"')+arrow(164,-266,175,-250,2.4).replace(INK,PL)+ground(-120,300),s)+T(400,684,'a long hooked pole does the reaching',28)
save('hanging',800,716,b)

# ---- attachments
def num(x,y,n): return C(x,y,23,PL,0)+T(x,y+10,str(n),28,c='#fff8ee')
b=G(210,520,trunk(1)+G(0,-318,cloud(158,88)),1.12)+G(500,520,crook(1),1.5)+G(345,520,lying(),.95)+G(815,520,benchfront(True),1.18)+G(985,520,glow(92),1.6)+L(20,520,1080,520,4)
b+=G(579,150,moth(1.2))+G(224,330,moth(1.2))
for x,y,n in((634,200,1),(166,330,2),(530,112,2),(815,356,3),(345,450,4),(60,60,5),(1080,350,5)): b+=num(x,y,n)
for i,t in enumerate(['lantern, on the hook by its ring','moths, on lantern caps, bark, bells and sleeves','two seats on the bench','two places to lie down, in the middle of the grass','snow, on leaves, lantern caps, bench and bells']): b+=num(1190,96+i*100,i+1)+T(1236,106+i*100,t,31,'start')
save('attach',2200,592,b)
# ---- moving
def cell(i,b,a,c): x=220+i*440; return G(x,0,b)+T(x,488,a,30)+T(x,536,'still: '+c,25,it=True)
b=cell(0,L(-130,60,130,60,12,BK)+G(-60,140,leaf(0,0,62,OL,180))+G(62,140,leaf(0,0,62,LV,152))+L(-60,60,-60,80,3)+L(62,60,54,84,3)+P('M30 236 C60 250 100 244 126 216',w=3,x='stroke-dasharray="6 8"')+arrow(112,232,130,212,3.2),'leaves lift in a breeze','leaves hanging level')
b+=cell(1,P('M-120 90 C-120 40 0 30 0 82',w=16,c=WO)+f'<g transform="rotate(12 0 90)">{G(0,82,lantern(0,0),4.6).replace("fill-opacity","x")}</g>'+P('M-92 340 A270 270 0 0 0 60 352',w=3,x='stroke-dasharray="6 8"'),'a lantern swings on its ring','hanging straight')
def bell(o): return G(0,0,(P('M-5 0 C-12 12 -11 34 0 46 C11 34 12 12 5 0 Z',PK,1.8)+L(0,10,0,44,1.2) if not o else P('M-5 0 C-16 5 -17 20 -20 29 C-14 26 -11 32 -7 27 C-4 33 4 33 7 27 C11 32 14 26 20 29 C17 20 16 5 5 0 Z',PK,1.8)+E(0,20,5,6,GL,1))+E(0,0,7,3.4,CO,1.4)+P('M0 -2 C-1 -20 -12 -26 -22 -20',w=3,c='#7f9160'))
b+=cell(2,G(-90,170,bell(False),4)+G(100,170,bell(True),4)+arrow(-38,240,2,240,3.5),'a bell opens at dusk','shut, then open')
b+=cell(3,G(0,70,lantern(0,0),4.4)+E(0,215,150,72,'none',3,INK,'6 9')+G(-140,190,moth(2.2)),'a moth circles','a moth on the cap')
b+=cell(4,G(-90,120,lantern(0,0).replace(GL,'#d9b98a'),3.6)+G(100,120,lantern(0,0),3.6)+''.join(L(100+88*math.cos(a),230+88*math.sin(a),100+112*math.cos(a),230+112*math.sin(a),3,YE) for a in [i*math.pi/6 for i in range(12)])+arrow(-24,230,2,230,3.5),'light grows in the glass','unlit, then lit')
save('moving',2200,592,b)
for n,(w,h,s) in out.items(): open(S+n+'.svg','w').write(s)
