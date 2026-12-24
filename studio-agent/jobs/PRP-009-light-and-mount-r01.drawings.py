"""Line drawings for the nightlight and lamp sheet (PRP-009-light-and-mount-r01). Writes SVGs to the folder
given as the first argument."""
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
WD='#b98a64';EA='#cfa284';HO='#dba868'
def arrow(x1,y1,x2,y2,w=4):
    a=math.atan2(y2-y1,x2-x1); k=5*w
    return L(x1,y1,x2,y2,w)+P(f'M{x2-k*math.cos(a-.5):.1f} {y2-k*math.sin(a-.5):.1f} L{x2} {y2} L{x2-k*math.cos(a+.5):.1f} {y2-k*math.sin(a+.5):.1f}',w=w)
def sitdoll(): # side on, facing right, seat height at 0
    return P('M-16 -2 C-18 -40 -10 -62 4 -62 C16 -60 18 -30 16 -2 Z',IN,2)+P('M-10 -12 L34 -12 L36 34 L22 34 L22 4 L-10 4 Z','#7d5a4b',2)+C(-4,-108,14,'#5a3d33')+C(4,-86,29,'#5a3d33')+E(12,-82,20,22,'#a9714f')+C(20,-84,2.6,INK,0)

def moon(k=1,lit=True): # the nightlight from the front, 15 cm tall, standing on 0,0
    b=E(0,-1.2,3.6,1.3,HO,.35)+P('M3.6 -14.6 C-2.5 -15.8 -7 -12 -7 -7.6 C-7 -3.6 -3.6 -1.6 -.4 -1.8 C3.4 -2 6.2 -4.2 7 -7.6 C5 -5.4 2.2 -4.8 .2 -5.8 C-2.8 -7.4 -2.6 -12.4 3.6 -14.6 Z',CR,.45)
    b+=C(2.2,-7.4,2.2,'#fff1c2' if lit else '#f7f0e6',.4)+P('M-5.4 -10.6 C-6 -7.6 -4.6 -4.6 -2.4 -3.4',w=.3,c='#7f8f4c')+C(-5.2,-8,.75,PK,.2)+C(-3.2,-4.2,.75,PK,.2)
    return G(0,0,b,k)
def star(x,y,r,c=GL): return P('M'+' L'.join(f'{x+(r if i%2==0 else r*.45)*math.sin(i*math.pi/5):.1f} {y-(r if i%2==0 else r*.45)*math.cos(i*math.pi/5):.1f}' for i in range(10))+' Z',c,2)

# ---- the foot from below, and the foot in its hollow
b=C(300,176,128,HO,3)+C(300,176,98,'#8d8f78',2.5)+C(300,176,86,'none',1.8,'#6f715e','5 8')+star(268,182,24)+star(334,162,15)+T(300,346,'felt pad, two small stars',32)
g=690 # sill surface
b+=P(f'M20 {g} L196 {g} C204 {g} 206 {g+17} 216 {g+17} L384 {g+17} C394 {g+17} 396 {g} 404 {g} L580 {g} L580 {g+66} L20 {g+66} Z',WO,3)+''.join(L(x,g+30+(x%3)*7,x+70,g+30+(x%3)*7,1.3,BR) for x in(44,160,300,440))
b+=R(218,g+7,164,9,'#8d8f78',1.6,3)+P(f'M212 {g+6} C196 {g-6} 196 {g-30} 214 {g-42} L386 {g-42} C404 {g-30} 404 {g-6} 388 {g+6} Z',HO,3)
b+=P(f'M268 {g-43} C176 {g-60} 118 {g-140} 118 {g-206} C118 {g-226} 122 {g-244} 128 {g-258} L186 {g-240} C176 {g-196} 200 {g-140} 262 {g-122} C330 {g-104} 400 {g-124} 452 {g-172} C440 {g-90} 400 {g-54} 342 {g-43} Z',CR,3)+C(336,g-178,62,'#fff1c2',3)
b+=P(f'M112 {g-262} C130 {g-272} 146 {g-236} 160 {g-250} C172 {g-262} 186 {g-250} 200 {g-236}',w=3,c=SK)+P(f'M128 {g-258} C140 {g-262} 148 {g-240} 160 {g-249} C170 {g-256} 178 {g-248} 186 {g-240}',w=3)
b+=T(452,424,'pearl',32)+L(420,438,370,g-228,1.8,PL)+T(508,g-14,'foot',32)+L(462,g-22,406,g-22,1.8,PL)+T(300,790,'a hollow in the sill',32)
save('underside',600,800,b)

# ---- the head of the bed: 1 cm = 2.55 units, deck at y=0, headboard at x=0
def u(x,y): return x,-y
b=''
b+=P('M-34 0 L-34 85 L-34 85','none',0)
b+=R(-46,-85,12,85,EA,1)                                   # knee wall
b+=R(-46,-88,34,5,WO,1.1,1)                                # sill, 0.2 m deep inside
b+=R(-44,-166,5,78,'#d5dbe8',1)+L(-41.5,-127,-41.5,-127,1) # window
b+=P('M-46 -166 L-46 -186 L104 -186 L186 -245 L186 -253 L101 -192 L-52 -192 L-52 -166 Z',WD,1.1) # dormer ceiling, meeting the slope
b+=L(-60,-79,104,-192,1.1,INK,'4 5')                       # the slope either side of the dormer
b+=R(-8,-75,7,75,LV,1.1,2)+R(0,-20,186,20,HO,1.1)+R(0,-45,186,25,CR,1.1,6)
b+=P('M4 -45 C2 -60 14 -66 30 -58 C36 -54 36 -46 34 -45 Z',SK,1)
b+=G(24,-47,sitdoll().replace('stroke-width="2"','stroke-width="1.1"').replace('L34 -12 L36 34 L22 34 L22 4 L-10 4 Z','L70 -11 L72 2 L-10 2 Z'))
b+=P('M34 -47 C54 -64 80 -60 104 -55 C140 -50 186 -50 186 -45 L186 -26 C150 -34 60 -34 34 -47 Z',LV,1.1)
b+=P('M24 -99 C12 -102 0 -101 -13 -96',w=9)+P('M24 -99 C12 -102 0 -101 -13 -96',w=7,c=IN)+C(-15,-95,4.2,'#a9714f',1)
b+=G(-27,-88,moon())
b+=L(-60,0,190,0,1.6)
def dim(x,y,s): return L(x,0,x,-y,.8,PL)+L(x-3,-y,x+3,-y,.8,PL)
k=2.28
p=G(152,652,b,k)
p+=T(24,76,'sill at 0.85 m',32,'start')+T(300,716,'back against the headboard,',32)+T(300,760,'the pearl is in easy reach',32)
save('reach',600,800,p)
for n,(w,h,s) in out.items(): open(f'{S}{n}.svg','w').write(s)
