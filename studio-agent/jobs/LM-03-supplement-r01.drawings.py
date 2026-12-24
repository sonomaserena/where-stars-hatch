"""Line drawings for the paths, rests and waymarks supplement (LM-03-supplement-r01). Writes SVGs to the folder given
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
def lantern(x,y,s=1):   # hangs from y (the hook); 45 cm tall with its ring
    return G(x,y,C(0,6,6.5,'none',2.4,'#8a5c22')+P('M-6 13 L6 13 L16 20 L-16 20 Z',BR,1.8)+R(-14,20,28,22,GL,1.8)+L(-5,20,-5,42,1.4)+L(5,20,5,42,1.4)+P('M0 25 L1.6 29.5 L6 29.5 L2.5 32.5 L4 37 L0 34.2 L-4 37 L-2.5 32.5 L-6 29.5 L-1.6 29.5 Z',SK,.8)+R(-17,42,34,4,BR,1.6,1),s)
def bow(x,y,s=1): return G(x,y,P('M0 0 C-14 -12 -22 -8 -20 2 C-19 9 -10 6 0 0 C14 -12 22 -8 20 2 C19 9 10 6 0 0 Z',PL,1.4)+P('M-1 1 L-9 26 L-3 24 L0 4 L3 24 L9 26 L1 1 Z',PL,1.4),s)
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
def doll(): return R(-20,-42,17,42,'#7d5a4b')+R(3,-42,17,42,'#7d5a4b')+P('M-22 -104 L22 -104 L32 -42 L-32 -42 Z',IN)+C(6,-168,15,'#5a3d33')+C(0,-134,33,'#5a3d33')+E(0,-128,26,24,'#a9714f')+C(-9,-128,2.6,INK,0)+C(9,-128,2.6,INK,0)
def lying():  # on its back, head to the right, looking up
    return P('M-92 -2 L-92 -18 L-40 -26 L-40 0 Z','#7d5a4b')+P('M-42 0 L-42 -30 L18 -28 L18 0 Z',IN)+E(-96,-10,8,10,'#7d5a4b')+C(62,-14,12,'#5a3d33')+C(42,-26,27,'#5a3d33')+E(37,-30,20,20,'#a9714f')+C(33,-41,2.4,INK,0)
def axo(): return P('M12 -4 C34 -2 48 -8 52 -14 C40 -14 24 -16 14 -14 Z',AX,2)+E(0,-13,15,14,AX,2)+''.join(E(sx*23,-46+i*11,9,5,'#d9727f',1.6) for sx in(-1,1) for i in range(3))+E(0,-37,20,17,AX,2)+C(-7,-38,2.2,INK,0)+C(7,-38,2.2,INK,0)

# ---- pieces of the trail, seen from the side
WA='#a8714c';CB='#f6e4c6';TE='#7f9f9d';MO='#a3a45a';FS='#b3a5ad';RD='#c9695a';EA='#cfa284'
def fish(s=1): return G(0,0,P('M-14 0 C-8 -9 5 -8 9 0 L16 -6 L16 6 L9 0 C5 8 -8 9 -14 0 Z',TE,1.3)+C(-8,-2,1.2,INK,0),s)
def apple(s=1): return G(0,0,P('M0 -5 C-9 -11 -14 -2 -9 6 C-6 11 -3 10 0 8 C3 10 6 11 9 6 C14 -2 9 -11 0 -5 Z',RD,1.3)+L(0,-5,1,-11,1.4)+P('M1 -9 C5 -14 9 -12 9 -10 C6 -7 3 -7 1 -9 Z',CO,1),s)
def house(s=1): return G(0,0,P('M-10 -1 L-10 9 L10 9 L10 -1',WO,1.3)+P('M-14 0 L0 -11 L14 0 Z',BR,1.3)+R(-3,2,6,7,CB,1)+P('M9 -8 C8 -13 13 -13 12 -17',w=1.2),s)
def sandwich(s=1): return G(0,0,P('M-15 0 L15 0 L3 -11 Z',CB,1.2)+R(-15,0,30,3,WO,1,1)+R(-14,3,28,2.6,CO,.8,1)+R(-14,5.6,28,2.4,RD,.8,1)+R(-15,8,30,3,WO,1,1),s)
def board(d,pic,w=44,h=13): # arrow board centred on 0,0; d=-1 points left
    b=P(f'M{-w} {-h} L{w-14} {-h} L{w+4} 0 L{w-14} {h} L{-w} {h} Z',CB,1.8)
    return (b if d>0 else M(b))+G(-4*d,0,pic)
def post(h,w=14,peak=True): return P(f'M{-w/2} 0 L{-w/2} {-h+(8 if peak else 0)} '+(f'L0 {-h} ' if peak else '')+f'L{w/2} {-h+(8 if peak else 0)} L{w/2} 0 Z',WA,2)
def tuft(s=1): return G(0,0,P('M-14 0 C-12 -8 -10 -12 -8 -14 C-7 -8 -6 -4 -4 0 C-3 -8 0 -14 2 -18 C4 -10 4 -4 5 0 C7 -8 10 -11 13 -13 C13 -6 13 -3 12 0 Z',CO,1.3),s)
def sign(s=1): return post(210)+G(-6,-180,board(-1,fish(1)))+G(6,-146,board(1,apple(.95)))+G(-6,-112,board(-1,house(.95)))+tuft()
def signback(): return G(6,-180,board(1,''))+G(-6,-146,board(-1,''))+G(6,-112,board(1,''))+post(210)+tuft()
def signside(): return post(210)+''.join(R(-12,y-12,5,24,CB,1.6) for y in(-180,-146,-112))+tuft()
def lamppost(d=1):
    b=post(260)+R(0,-252,62,9,WA,2,2)+P('M7 -222 L34 -243 L41 -243 L7 -212 Z',WA,1.6)+lantern(52,-245)+tuft()
    return b if d>0 else M(b)
def lampside(): return post(260)+R(-6,-254,12,12,WA,2,2)+lantern(0,-245)+tuft()
def star(x,y,r,c=SK): return ''.join(L(x-r*math.cos(a),y-r*math.sin(a),x+r*math.cos(a),y+r*math.sin(a),1.5,c) for a in [k*math.pi/4 for k in range(4)])
def tails(k=0): return P(f'M-3 0 C-10 14 {-16-k} 24 {-17-k} 40 L{-5-k} 42 C-3 26 0 12 2 2 Z',TE,1.5)+P(f'M3 0 C9 12 {13+k} 22 {15+k} 35 L{4+k} 38 C3 24 0 12 -2 2 Z',TE,1.5)+star(-10-k,29,4.5)+star(9+k,25,4.5)
def ribbonpost(k=0): return post(110,16,False)+R(-10,-92,20,11,TE,1.6,3)+G(0,-84,tails(k)+C(0,0,5.5,TE,1.5))+tuft()
def stack(): return E(0,-15,35,17,FS,2)+E(1,-41,28,14,FS,2)+E(-1,-61,19,11,FS,2)+P('M-18 -64 C-12 -76 8 -76 14 -68 C6 -64 -4 -68 -18 -64 Z',MO,1.2)+P('M-26 -44 C-20 -54 -6 -54 2 -53 C-6 -49 -14 -46 -26 -44 Z',MO,1.2)+bloom(-24,-5,SK,4)+bloom(24,-4,SK,4)
def lunch(): return post(44,9,False)+f'<g transform="rotate(-9 0 -46)">{G(0,-46,board(1,sandwich(.85),31,12))}</g>'+tuft(.8)
def edge(x,s=1): return G(x,0,P('M-24 0 C-28 -18 -10 -27 4 -25 C22 -23 28 -10 24 0 Z',FS,2)+P('M-17 -14 C-10 -26 6 -28 14 -21 C6 -17 -6 -19 -17 -14 Z',MO,1.2),s)
def wall():
    b=''
    for x,w in((-90,50),(-40,38),(-2,46),(44,46)): b+=R(x,-25,w,25,FS,2,8)
    for x,w in((-94,44),(-50,50),(0,46),(46,48)): b+=R(x,-46,w,22,FS,2,8)
    return b+P('M-60 -24 C-50 -31 -40 -30 -34 -24 Z',MO,1.2)+tuft(.8)
def stump(): return P('M-44 0 C-32 -8 -30 -24 -29 -44 L29 -44 C30 -24 32 -8 44 0 Z',BK,2)+E(0,-44,29,8,CB,2)+E(0,-44,18,5,'none',1.2)+E(0,-44,8,2.2,'none',1.2)
def log(): return R(-62,-40,130,40,BK,2,18)+E(-62,-20,13,20,CB,2)+E(-62,-20,7,11,'none',1.2)+L(-30,-28,30,-28,1.4)+L(-10,-13,46,-13,1.4)
def step(w=60): return R(-w,-15,2*w,15,WO,2,3)+C(-w+12,-10,3,YE,1)+C(w-12,-10,3,YE,1)
def flat(x,y=6,a=46,b=8): return E(x,y,a,b,ST,2)
def seated(h): # side view, faces left, sitting on something h high
    return R(-46,-h-18,48,17,'#7d5a4b',2,7)+R(-46,-h-10,15,h+10,'#7d5a4b',2,5)+E(-44,-4,14,6,'#7d5a4b')+P(f'M-18 {-h} L-14 {-h-62} L14 {-h-62} L20 {-h} Z',IN)+C(14,-h-118,13,'#5a3d33')+C(0,-h-90,29,'#5a3d33')+E(-7,-h-86,21,22,'#a9714f')+C(-17,-h-87,2.4,INK,0)

K=.98
def scene(b,cap): return G(450,590,b+ground(-440,440),K)+T(450,692,cap,28)
save('front',900,762,G(450,560,G(150,-16,tree(1))+G(-250,-6,lamppost(1))+G(0,-14,benchfront(True))+G(300,-4,sign())+edge(-380,1.3)+edge(-330)+edge(196,.8)+edge(392,1.2)+''.join(flat(x,14,50,9) for x in(-216,-108,0,108,216))+flat(0,42,62,12)+flat(-10,76,74,14)+ground(-440,440),K)+T(450,692,'from the path',28))
bank=lambda: P('M250 0 L250 -14 L310 -14 L310 -29 L440 -34 L440 0 Z','#dde2c0',0)+G(278,0,R(-28,-15,56,15,WO,2,3))+G(338,-15,R(-28,-15,56,15,WO,2,3))+P('M366 -32 C390 -36 420 -36 440 -34',w=3)
save('side',900,762,scene(G(150,-4,tree(-1))+bank()+G(-190,0,lampside())+G(40,0,benchside())+G(-320,0,signside())+edge(-398,1.1)+''.join(flat(x,5,34,6) for x in(-110,-60))+E(0,0,0,0),'path on the left, two steps up on the right'))
save('rear',900,762,scene(G(0,0,benchfront(False))+G(-160,4,tree(-1))+G(250,0,lamppost(-1))+G(-335,0,signback())+edge(380,1.2)+edge(330)+edge(100,.8),'from behind the bench'))

# ---- from above
def stones(pts,r=26): return ''.join(E(x,y,r,r*.78,ST,2) for x,y in pts)
def benchtop(a): return f'<g transform="rotate({a})">'+R(-44,-16,88,32,BE,2,4)+R(-44,-20,88,9,BE,2,3)+R(-50,-20,8,36,WO,1.8,2)+R(42,-20,8,36,WO,1.8,2)+'</g>'
def postop(x,y,c=WA): return R(x-8,y-8,16,16,c,2,2)
way=[(840,626),(838,572),(842,518),(838,464)]
left=[(752,372),(694,334),(640,292),(592,246),(552,196),(520,144),(496,92)]
right=[(928,372),(984,336)]; right2=[(1118,226),(1160,176),(1194,124),(1222,72)]
b=P('M470 654 C360 520 330 240 420 30 L1290 30 C1400 220 1330 520 1210 654 Z','#e3e8cd',0)
b+=stones(way)+E(840,398,52,38,ST,2.4)+stones(left)+stones(right)+stones(right2)
b+=f'<g transform="rotate(-42 1048 284)">'+R(1008,258,20,56,WO,2,3)+R(1052,258,20,56,WO,2,3)+'</g>'
b+=postop(840,300)+f'<g transform="rotate(-140 840 300)">{R(840,294,52,11,CB,1.8)}</g>'+f'<g transform="rotate(-36 840 300)">{R(840,294,52,11,CB,1.8)}</g>'
b+=G(985,520,benchtop(90))+postop(930,440)+C(906,440,12,BR,2)+C(906,440,6,GL,1.4)
b+=f'<g transform="translate(700 520) rotate(80)">'+''.join(R(-60+i*31,-14,29,28,FS,2,7) for i in range(4))+'</g>'
b+=C(560,360,22,BK,2)+C(560,360,14,CB,1.6)+C(560,360,6,'none',1.4)+f'<g transform="translate(700 226) rotate(48)">{R(-40,-13,80,26,BK,2,11)}</g>'
b+=postop(470,176,TE)+C(1280,96,20,FS,2)+C(1280,96,13,FS,2)+C(1280,96,7,MO,1.6)
for y,t,x2,y2 in((104,'stacked stones',1306,96),(214,'two steps up',1090,262),(434,'lantern post',948,438),(530,'bench',1012,522)): b+=T(1440,y+8,t,28,'start')+L(1430,y,x2,y2,2)
for y,t,x2,y2 in((186,'ribbon post',456,178),(386,'stump',534,364),(500,'stone wall seat',678,512),(620,'path in',806,620)): b+=T(290,y+8,t,28,'end')+L(302,y,x2,y2,2)
b+=T(850,244,'signpost',28)+T(742,196,'log',28,'start')
save('plan',1750,654,b)

# ---- cut across the path and up the bank
def climb(): # a doll stepping up, faces right
    return R(-20,-44,16,44,'#7d5a4b')+f'<g transform="rotate(-24 10 -46)">{R(2,-48,16,40,"#7d5a4b")}</g>'+P('M-20 -104 L20 -104 L28 -40 L-28 -40 Z',IN)+C(-20,-164,13,'#5a3d33')+C(-2,-134,31,'#5a3d33')+E(8,-130,22,23,'#a9714f')+C(19,-131,2.6,INK,0)
s=1.7
b=G(330,470,P('M-190 0 L-190 60 L320 60 L320 -34 L190 -34 L190 -18 L128 -18 L128 0 Z',EA,0)+P('M-190 -5 L-92 -5 L-92 5 L-8 5 L-8 -5 L112 -5',w=5,c='#9aa35c')+R(-90,-8,80,14,ST,2,7)+edge(-140,1)+G(76,-4,edge(0,.8))+R(112,-17,66,16,WO,2,3)+R(172,-34,66,16,WO,2,3)+L(124,-14,124,14,3,BR)+L(184,-31,184,-2,3,BR)+P('M236 -36 C270 -42 300 -40 320 -38',w=5,c='#9aa35c')+''.join(E(x,y,7,5,FS,1.2) for x,y in((-150,34),(-60,40),(-100,50),(50,52),(290,46),(285,14),(-20,50),(-168,14)))+G(146,-17,climb()),s)
b+=T(248,512,'stone, let in',26)+T(620,512,'pegs go down',26)+T(620,544,'into the earth',26)
b+=T(430,650,'across the path, and up the bank',28)
save('section',860,700,b)

k=1.42
b=G(80,560,doll(),k)+G(172,560,lamppost(1),k)+G(352,560,sign(),k)+G(470,560,ribbonpost(),k)+G(562,560,stack(),k)+G(662,560,lunch(),k)+G(808,560,axo(),k*1.55)+L(10,560,890,560,4)
for x,t,z in((80,'doll','1.7 m'),(190,'lantern','2.6 m'),(352,'signpost','2.1 m'),(468,'ribbon','1.1 m'),(562,'stones','0.7 m'),(662,'lunch','0.6 m'),(800,'hatchling','1 m')): b+=T(x,606,t,25)+T(x,640,z,23)
save('compare',900,804,b)

# ---- taken apart
g=G(110,548,post(198,14,False),2.2)+G(110,86,P('M-7 0 L0 -10 L7 0 Z',WA,1.6),2.6)+T(110,574,'post and its top',24)
for y,d,pic,t in((100,-1,fish(1),'fish, for the dock'),(220,1,apple(.95),'apple, for the orchard'),(340,-1,house(.95),'house, for home')): g+=G(305,y,board(d,pic),2.2)+T(305,y+58,t,24)
g+=C(270,470,11,YE,2)+C(305,470,11,YE,2)+C(340,470,11,YE,2)+T(305,512,'brass pegs',24)
g+=G(545,330,post(110,16,False),2)+G(655,150,R(-10,-8,20,11,TE,1.6,3)+tails()+C(0,0,5.5,TE,1.5),2.4)+T(600,376,'ribbon and post',24)
g+=G(880,300,E(0,0,35,17,FS,2),2)+G(880,196,E(0,0,28,14,FS,2),2)+G(880,112,E(0,0,19,11,FS,2),2)+T(880,376,'three stones',24)
g+=G(620,520,step(),1.7)+L(541,440,541,484,5,BR)+L(699,440,699,484,5,BR)+T(620,566,'step and two pegs',24)
g+=G(1200,480,post(44,9,False),2.6)+f'<g transform="rotate(-9 1200 250)">{G(1200,250,board(1,sandwich(.85),31,12),2.9)}</g>'+T(1200,524,'the lunch sign,',24)+T(1200,556,'which points at a seat',24)
g+=G(880,520,edge(0),1.8)+T(880,566,'edge stone',24)
save('parts',1450,589,g)

# ---- places to sit
b=''
for i,(h,o,t,z) in enumerate(((50,G(0,0,benchside(),1),'bench','0.5 m'),(46,G(6,0,R(-22,-25,48,25,FS,2,8)+R(-24,-46,52,22,FS,2,8)),'wall','0.45 m'),(46,stump(),'stump','0.45 m'),(40,G(6,0,C(0,-20,20,BK,2)+C(0,-20,13,CB,1.4)+C(0,-20,6,'none',1.2)),'log','0.4 m'))):
    x=125+(i%2)*400+60; y=288+(i//2)*348; b+=G(x,y,o+seated(h),1.55)+L(x-130,y,x+140,y,3)+T(x,y+44,t+', '+z,26)
save('sitting',800,716,b)

# ---- ways through, from above
def head(x,y,c='#5a3d33',r=34): return E(x,y+4,r*1.2,r*.8,IN,2)+C(x,y,r*.82,c,2)+C(x-r*.2,y+r*.5,r*.42,c,2)
b=R(0,60,800,190,EA,0)+L(0,60,800,60,5,'#9aa35c')+L(0,250,800,250,5,'#9aa35c')+head(300,112)+head(300,200)+arrow(360,112,470,112,5).replace(INK,PL)+arrow(360,200,470,200,5).replace(INK,PL)+L(620,68,620,242,2.6)+L(608,68,632,68,2.6)+L(608,242,632,242,2.6)+T(644,164,'1.6 m',26,'start')+T(400,296,'earth path: two side by side',28)
b+=''.join(E(x,452,62,48,ST,2.4) for x in(96,248,400,552,704))+head(248,448)+E(400,452,24,18,AX,2)+''.join(C(400+dx,452+dy,6,'#d9727f',1.2) for dx in(-22,22) for dy in(-13,0,13))+arrow(300,372,470,372,5).replace(INK,PL)+T(400,566,'stepping stones: one at a time,',28)+T(400,602,'with clear grass either side',28)
save('room',800,716,b)

# ---- where things attach
def num(x,y,n): return C(x,y,23,PL,0)+T(x,y+10,str(n),28,c='#fff8ee')
b=G(150,520,sign(),1.9)+G(370,520,lamppost(1),1.7)+G(600,520,ribbonpost(),1.9)+G(850,520,benchfront(True),1.45)+L(20,520,1090,520,4)
for x,y,n in((262,240,1),(512,170,2),(652,360,3),(850,322,4),(150,94,5),(370,54,5),(600,286,5)): b+=num(x,y,n)
for i,t in enumerate(['three boards, held by brass pegs','the lantern, on its arm by one ring','the ribbon, one knot','two seats on the bench, two on the wall, one each elsewhere','snow, on post tops, boards, seats and stones']): b+=num(1190,96+i*100,i+1)+T(1236,106+i*100,t,30,'start')
save('attach',2200,592,b)

# ---- what moves
def cell(i,b,a,c): x=220+i*440; return G(x,0,b)+T(x,488,a,30)+T(x,536,'still: '+c,25,it=True)
b=cell(0,G(-60,440,post(110,16,False),3.2)+G(-60,146,R(-10,-8,20,11,TE,1.6,3)+P('M3 0 C20 -6 34 6 52 -2 L54 10 C36 18 20 6 2 6 Z',TE,1.5)+P('M3 3 C18 8 28 18 44 16 L43 28 C28 30 14 16 0 8 Z',TE,1.5)+star(42,4,4)+star(34,21,4)+C(0,0,5.5,TE,1.5),3.2),'ribbon tails lift','tails hanging')
b+=cell(1,R(-130,58,190,24,WA,2,5)+f'<g transform="rotate(12 0 90)">{G(0,82,lantern(0,0),4.6)}</g>'+P('M-92 340 A270 270 0 0 0 60 352',w=3,x='stroke-dasharray="6 8"'),'a lantern swings on its ring','hanging straight')
b+=cell(2,E(0,330,140,56,ST,3)+leaf(-40,322,30,WO,40)+leaf(46,338,28,RD,100)+leaf(70,170,30,WO,20)+leaf(-90,130,26,RD,-30)+P('M-150 210 C-90 240 -20 190 40 222',w=3,x='stroke-dasharray="6 8"')+arrow(30,214,52,232,3.2),'leaves blow over a stone','leaves lying')
b+=cell(3,E(0,300,150,66,'#cfd9e4',3)+E(0,300,96,40,'none',2.4,IN)+E(0,300,46,18,'none',2.4,IN)+P('M0 176 C-14 200 -14 216 0 218 C14 216 14 200 0 176 Z','#cfd9e4',2.4),'a ring spreads in a puddle','flat water')
b+=cell(4,G(-90,120,lantern(0,0).replace(GL,'#d9b98a'),3.6)+G(100,120,lantern(0,0),3.6)+''.join(L(100+88*math.cos(a),230+88*math.sin(a),100+112*math.cos(a),230+112*math.sin(a),3,YE) for a in [i*math.pi/6 for i in range(12)])+arrow(-24,230,2,230,3.5),'light grows in the glass','unlit, then lit')
save('moving',2200,592,b)
for n,(w,h,s) in out.items(): open(S+n+'.svg','w').write(s)
