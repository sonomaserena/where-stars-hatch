"""Line drawings for the Nest (ARC-018-exterior-r01). Writes SVGs to ./dia/. Render each at 1.3x to
studio-agent/intake/ARC-018/d-<name>.png. The painted pictures live in the published Studio draft."""
import os
S=os.path.dirname(os.path.abspath(__file__))+'/dia/'
os.makedirs(S,exist_ok=True)
INK='#5b463c';TH='#a9794f';WL='#b98a4e';FE='#f6e3c6';BL='#9fcac4';HO='#e2a553';GR='#a9b98a';ST='#b9b0a6';TI='#9b9189';LV='#b79bc4';RO='#d79a90';BU='#eccb6b';SK='#fdf6ea';WO='#efe6d6'
out={}
def T(x,y,s,sz=24,a='middle',c=INK,it=False): return f'<text x="{x}" y="{y}" font-family="DejaVu Sans" font-size="{sz}" text-anchor="{a}" fill="{c}"{" font-style=\"italic\"" if it else ""}>{s}</text>'
def L(x1,y1,x2,y2,w=2.5,c=INK,d=''): return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"{f" stroke-dasharray=\"{d}\"" if d else ""}/>'
def P(d,f='none',w=4,c=INK,x=''): return f'<path d="{d}" fill="{f}" stroke="{c}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {x}/>'
def C(x,y,r,f='none',w=4,c=INK): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" stroke="{c}" stroke-width="{w}"/>'
def E(x,y,a,b,f='none',w=4,c=INK): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}" stroke="{c}" stroke-width="{w}"/>'
def R(x,y,w,h,f='none',s=4,r=0,c=INK): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" stroke="{c}" stroke-width="{s}"/>'
def save(n,w,h,b): out[n]=(w,h,f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{b}</svg>')
def G(x,y,b,s=1,extra=''): return f'<g transform="translate({x} {y}) scale({s}){extra}">{b}</g>'
# house parts in cm, origin at centre of ground line, y up is negative
def roof(yarn=True):
    b=P('M-212 -188 C-214 -214 -180 -226 -120 -232 C80 -242 200 -226 210 -194 C214 -176 190 -168 160 -176 C60 -196 -80 -196 -170 -172 C-196 -166 -210 -174 -212 -188 Z',TH)
    b+=P('M-150 -229 C-150 -250 -110 -258 -40 -260 C70 -262 150 -254 152 -230 C60 -242 -70 -240 -150 -229 Z',TH)
    b+=P('M-96 -257 C-104 -282 -50 -292 0 -290 C62 -288 100 -276 96 -257 C40 -264 -40 -264 -96 -257 Z',TH)
    b+=P('M-40 -270 C-10 -284 40 -280 52 -268',w=3)
    if yarn: b+=P('M-120 -206 l-8 16',w=6,c=LV)+P('M-56 -248 l-10 14',w=6,c=RO)+P('M90 -248 l10 14',w=6,c='#8d9a6a')
    return b
def pipe(): return P('M104 -236 L100 -276 L112 -298 L112 -310 L128 -310 L128 -294 L118 -274 L122 -236 Z',TI)+P('M102 -308 L120 -322 L138 -308 Z',TI)
def weave(front=True):
    top='M-180 0 L-186 -98 C-150 -104 -128 -86 -76 -85 C-30 -84 -10 -100 4 -104 L4 0 Z' if front else 'M-180 0 L-184 -100 C-60 -94 60 -104 184 -100 L180 0 Z'
    b=P(top,WL)
    if front: b+=P('M106 0 L106 -106 C130 -110 160 -102 184 -98 L180 0 Z',WL)
    xs=[(-150,-20),(106,180)] if front else [(-180,180)]
    for y in(-22,-44,-66): 
        for a,c in ([(-181,4),(106,181)] if front else [(-182,182)]): b+=L(a,y,c,y,2)
    for x in ([-150,-110,-70,-30,130,158] if front else range(-150,160,40)): b+=L(x,0,x,-84,2)
    return b
def wall(): return P('M-176 -60 C-186 -120 -180 -170 -168 -200 L168 -200 C180 -170 186 -120 176 -60 Z',FE)
def window(): return C(-76,-130,45,HO)+C(-76,-130,33,WO,3)+L(-86,-160,-86,-100,2)+L(-70,-162,-70,-98,2)
def door(): return P('M4 0 L4 -128 C4 -196 106 -196 106 -128 L106 0 Z',HO)+P('M15 0 L15 -126 C15 -182 95 -182 95 -126 L95 0 Z',BL,3)+L(35,0,35,-160,2)+L(55,0,55,-166,2)+L(75,0,75,-160,2)+C(82,-74,6,'none',4,'#b98322')
def hole(): return C(142,-150,8,INK,3)+R(136,-134,12,7,HO,2.5)
def step(): return P('M-92 16 C-96 4 -82 0 -62 0 L120 0 C140 0 146 8 140 16 Z',ST)
def slip(x=0): return E(-26+x,-5,17,10,'#a3938a',3)+E(8+x-0,-5,17,10,'#a3938a',3)
def bankfront(): return P('M-300 0 C-270 -40 -250 -120 -196 -170 C-180 -120 -184 -60 -176 0 Z',GR)+P('M300 0 C270 -40 250 -120 196 -172 C180 -120 184 -60 176 0 Z',GR)
def front(): return pipe()+wall()+bankfront()+weave()+window()+door()+hole()+roof()+step()+slip(-32)+L(-320,0,-94,0,3)+L(144,0,320,0,3)
save('front',900,762,G(450,632,front(),1.36))
def side():
    # front of house at left, bank climbing to right
    b=pipe().replace('M104','M104')
    b=G(-30,0,pipe())+P('M-176 -60 C-186 -120 -180 -170 -168 -200 L168 -200 L176 -60 Z',FE)+weave(False)
    b+=P('M-120 0 C-60 -30 20 -110 90 -150 C130 -176 160 -190 214 -196 C260 -190 290 -150 310 0 Z',GR)
    b+=roof()+P('M-262 16 L-262 2 L-178 2 L-178 16 Z',ST)+R(-190,-168,12,168,BL,3)+L(-320,0,-262,0,3)
    return b
save('side',900,762,G(450,632,side(),1.36))
def rear():
    b=G(0,0,pipe(),1).replace('scale(1)','scale(-1 1)')+wall()
    b+=roof()+P('M-310 0 C-270 -60 -250 -180 -170 -194 C-60 -186 60 -186 170 -194 C250 -180 270 -60 310 0 Z',GR)
    for x,y in((-150,-90),(-60,-130),(40,-80),(130,-120),(-20,-40),(200,-60),(-220,-50)): b+=P(f'M{x} {y} l-6 -14 M{x} {y} l0 -18 M{x} {y} l6 -14',w=3,c='#6f7f52')
    return b+L(-320,0,320,0,3)
save('rear',900,762,G(450,632,rear(),1.36))
# plan from above
def plan():
    b=E(330,330,270,235,'#cfd8b6',0)+P('M140 180 C60 330 130 520 290 545 C220 420 220 250 330 140 C240 120 180 130 140 180 Z',GR)
    b+=C(400,330,160,TH)+C(400,330,3,INK,0)
    b=E(860,330,820,285,'#dfe4c9',3,'#9fae80')+P('M250 120 C130 190 120 470 250 540 C330 580 420 560 470 530 C380 520 330 420 330 330 C330 240 380 140 470 130 C420 90 330 80 250 120 Z',GR)
    b+=C(450,330,168,TH)+R(612,330,44,110,ST,4,14)
    b+=P('M656 385 C760 400 820 520 960 610',w=30,c='#e6d2ae')+P('M656 385 C760 400 820 520 960 610',w=3,d='') if False else P('M660 388 C780 400 850 500 1000 596',w=26,c='#e3cfa9')
    b+=R(930,225,64,64,HO,4,12)+R(930,385,64,64,HO,4,12)+C(1050,337,30,WL)+C(1010,170,15,BU)
    b+=C(1230,330,20,'#d8a84e')+L(1230,330,1190,300,5)+L(1230,330,1195,368,5)+R(1236,314,96,32,'#d8a84e',4,8)
    b+=L(1360,330,1520,330,6)+P('M1498 312 L1524 330 L1498 348',w=6)
    b+=T(450,338,'The Nest',30,c=SK)+T(230,612,'bank',28)+T(690,318,'step',28)+T(880,560,'path',28,'end')+T(962,205,'chairs',28)+T(1050,408,'table',28,'start')+T(1035,155,'lamp',28,'start')+T(1280,285,'telescope',28)+T(1450,388,'looks away',28)
    return b
save('plan',1750,654,plan())
def section(sc=1):
    b=P('M-60 0 C120 0 170 -20 176 -150 C184 -190 200 -196 230 -200 C300 -205 330 -205 360 -205 L360 40 L-330 40 L-330 0 Z',GR)
    b+=P('M-170 0 L-170 -200 L170 -200 L170 0 Z','#ead9bd',0)
    b+=roof(False)+P('M-184 0 L-190 -100 L-172 -100 L-168 0 Z',WL)+P('M-172 -20 C-184 -100 -178 -160 -168 -196 L-152 -196 C-160 -150 -164 -90 -154 -20 Z',FE)+P('M168 0 L172 -196 L156 -196 L154 0 Z',FE)
    b+=R(-262,-12,76,12,ST,4,4)+L(-150,0,154,0,3)
    return b
save('section',860,700,G(400,520,section(),1.24)+L(118,214,196,300,2.5)+T(100,204,'felt',30)+L(92,388,158,430,2.5)+T(80,376,'weave',30)+T(110,625,'doorstep',30)+T(760,400,'hill',32)+T(390,120,'wound thatch',30))
# comparison
def doll(): return C(0,-140,30,'#caa07a',4)+C(-22,-166,11,'#8a6446',3)+C(22,-166,11,'#8a6446',3)+P('M-26 -112 L26 -112 L32 -50 L-32 -50 Z',LV)+R(-22,-50,18,50,'#7d5a6b')+R(4,-50,18,50,'#7d5a6b')
def cott(): return R(-368,-374,736,374,FE,6)+P('M-410 -368 C-230 -430 -110 -600 0 -758 C110 -600 230 -430 410 -368 Z','#dca09c',6)+R(130,-740,70,150,ST,6)+P('M-62 0 L-62 -160 C-62 -240 62 -240 62 -160 L62 0 Z',LV,6)+C(210,-170,56,WO,6)
def bake(): return R(-215,-230,430,230,FE,6)+P('M-255 -210 C-250 -320 -160 -388 0 -392 C160 -388 250 -320 255 -210 C170 -236 -170 -236 -255 -210 Z','#e6bd5a',6)+R(110,-440,50,90,ST,6)+P('M-150 0 L-150 -120 C-150 -190 -50 -190 -50 -120 L-50 0 Z',HO,6)+R(20,-150,140,80,WO,6)+P('M10 -160 L170 -160 L186 -120 L-6 -120 Z',RO,6)
nest=pipe()+wall()+weave()+window()+door()+hole()+roof()
save('compare',900,804,G(178,600,cott(),.4)+G(462,600,bake(),.4)+G(676,600,nest,.4)+G(818,600,doll(),.4)+L(10,600,890,600,4)+T(178,660,'cottage',32)+T(462,660,'bakery',32)+T(676,660,'the Nest',32)+T(828,660,'doll',32)+T(828,700,'1.7 m',28))
# exploded
b=G(740,652,P('M-330 0 C-250 -70 250 -70 330 0 Z',GR),1)
def lab(y,s): return L(1010,y,1090,y,2.5,d='4 7')+T(1102,y+9,s,26,'start')
b=''
b+=G(650,700,P('M-330 0 C-250 -60 250 -60 330 0 Z',GR),.95)+G(650,640,step(),1)+G(650,612,weave(),.95)+G(650,560,wall(),.95)
b+=G(330,470,window(),.9)+G(140,560,door(),.9)+G(960,520,hole(),1.1)
b+=G(650,560,roof(False),.95)+G(900,470,pipe(),1.0)
save('parts0',10,10,'')
def parts():
    s=.92; X=725; b=''
    b+=G(X,700,P('M-330 0 C-250 -60 250 -60 330 0 Z',GR),s)
    b+=G(X-20,618,step(),s)
    b+=G(X,592,weave(),s)
    b+=G(X,528,P('M-176 -60 C-186 -120 -180 -170 -168 -200 L168 -200 C180 -170 186 -120 176 -60 Z',FE)+C(-76,-130,45,SK)+P('M4 -60 L4 -128 C4 -196 106 -196 106 -128 L106 -60 Z',SK)+C(142,-150,8,SK,3),s)
    b+=G(X,416,roof(False),s)
    b+=G(1230-112*1.4,470,pipe(),1.4)+T(1262,95,'stovepipe',30,'start')+T(1262,140,'',10)
    b+=G(330+76*1.35,300+130*1.35-60,window(),1.35)+T(330,350,'window ring',30)
    b+=G(130-55*1.35,430,door(),1.35)+T(130,476,'door',30)
    b+=R(250,560,64,26,HO,4,8)+T(282,628,'peg',30)
    b+=P('M1150 560 c30 -26 40 22 70 -4 s40 20 66 -4',w=10,c=LV)+P('M1150 604 c30 -26 40 22 70 -4 s40 20 66 -4',w=10,c=RO)+P('M1150 648 c30 -26 40 22 70 -4 s40 20 66 -4',w=10,c=BU)+T(1218,694,'yarn ends',30)
    b+=T(X,120,'wound thatch',30)+T(912,435,'felt wall',30,'start')+T(912,560,'weave',30,'start')+T(868,630,'doorstep',30,'start')+T(X,694,'bank',28)
    return b
save('parts',1450,707,parts()); del out['parts0']
# door swing plan view
b=R(60,250,190,56,FE)+R(470,250,190,56,FE)+R(60,306,190,20,WL)+R(470,306,190,20,WL)+R(238,244,22,88,HO)+R(460,244,22,88,HO)
b+=P('M460 268 A200 200 0 0 0 260 68',w=3,x='stroke-dasharray="6 10"')+R(258,66,16,190,BL)
b+=P('M206 224 q15 -22 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0',w=13,c=LV)
b+=R(180,336,360,84,ST,4,16)+L(360,520,360,440,5)+P('M344 458 L360 436 L376 458',w=5)
b+=T(360,560,'from the step',30)+T(560,184,'curtain',30)+L(530,194,500,214,2.5)+T(160,140,'door, open',30)+T(360,392,'doorstep',28)
save('swing',720,740,G(0,70,b))
# openings
b=G(300,560,door(),2.05)+G(320,560,window(),2.05)+G(330,560,hole(),2.05)+L(40,560,690,560,4)
b+=T(414,618,'door',30)+T(414,656,'0.95 × 1.8 m',26)+T(166,618,'window',30)+T(166,656,'0.9 m across',26)+T(622,618,'Button',30)+T(622,656,'1.65 m up',26)
save('openings',720,740,b)
# attachments
def num(x,y,n): return C(x,y,23,'#8a5a66',0)+T(x,y+10,str(n),28,c='#fff8ee')
h=G(540,520,pipe()+wall()+bankfront()+weave()+window()+door()+hole()+roof(False)+P('M12 -198 l14 8 l14 -8 l14 8 l14 -8 l14 8',w=6,c=BU)+step()+slip(-32),1.45)
b=h+L(100,520,980,520,3)
pts=[(540,82,1),(270,470,2),(680,206,3),(452,540,4),(612,548,5),(790,330,6)]
for x,y,n in pts: b+=num(x,y,n)
for i,s in enumerate(['snow, on the coil','petals and leaves, in the weave','your strands, from the door outward','the slippers, always here','her boots, only when she’s home','Button’s perch']): b+=num(1180,90+i*88,i+1)+T(1224,100+i*88,s,31,'start')
save('attach',2200,592,b)
# moving
def cell(i,b,a,c): x=180+i*368; return G(x,0,b)+T(x,470,a,30)+T(x,520,'still: '+c,25,it=True)
b=''
b+=cell(0,G(-55,370,door(),1.4)+P('M100 330 A80 80 0 0 0 130 250',w=4)+P('M116 262 L131 248 L140 268',w=4),'door','shut')
b+=cell(1,P('M-80 130 q13 -18 27 0 t27 0 t27 0 t27 0 t27 0 t27 0 L82 370 q-13 16 -27 0 t-27 0 t-27 0 t-27 0 t-27 0 t-27 0 Z',LV)+''.join(L(x,150,x,360,3) for x in(-52,-26,0,26,52)),'curtain','hanging')
b+=cell(2,G(-150,640,pipe(),1.35)+P('M10 50 c-40 -14 30 -20 0 -44',w=0)+P('M12 190 C-34 160 54 130 12 100 C-20 76 34 60 18 40',w=6,c=TI).replace('12 48','12 190'),'smoke','one curl')
b+=cell(3,C(0,250,112,HO)+C(0,250,84,'#f6cf79',4)+C(-26,220,17,'#c08f4c',0)+C(26,220,17,'#c08f4c',0)+C(0,244,30,'#c08f4c',0)+P('M-52 326 C-46 276 46 276 52 326 Z','#c08f4c',0),'glow and shadow','steady')
b+=cell(4,P('M-110 210 C-40 180 50 180 110 210 C116 250 90 256 60 250 C0 236 -50 238 -90 252 C-112 250 -114 226 -110 210 Z',TH)+P('M-50 236 c10 40 -24 50 -6 96',w=8,c=LV)+P('M4 232 c14 40 -20 52 2 98',w=8,c=BU)+P('M56 238 c10 36 -18 46 0 88',w=8,c=RO),'yarn ends','hanging')
b+=cell(5,P('M-110 120 L110 120 L110 380 L-110 380 Z',FE)+C(0,180,40,INK)+R(-46,322,92,22,HO,4,8)+G(0,274,E(0,0,42,46,'#b26a52')+E(0,12,27,30,'#f0ddc4',0)+C(-13,-16,4.5,INK,0)+C(13,-16,4.5,INK,0)+P('M-6 -6 L6 -6 L0 6 Z',HO,2)+P('M-4 -46 q-6 -18 4 -22 M4 -46 q8 -14 12 -12',w=4)),'Button','on his peg')
save('moving',2200,592,b)
for n,(w,h,s) in out.items():
    if w>20: open(S+n+'.svg','w').write(s)
