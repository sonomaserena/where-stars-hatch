"""Closer stills: python3 zoom.py"""
from shot import run
from PIL import Image
J=["BUN.orbit(0,-.13,0,1.75),BUN.show('rest',0,1,0)","BUN.orbit(-.7,0,0,1.0),BUN.show('rest',.1,1,0)","BUN.orbit(0,-.1,0,1),BUN.show('bashful',.3,1,0)","BUN.orbit(.5,-.05,.2,1),BUN.show('nap',0,1,0)","BUN.orbit(0,-.1,0,1),BUN.show('stretch',1.7,1,0)","BUN.orbit(-1.0,-.1,0,1),BUN.show('hop',.33)"]
a=run(J,w=1000,h=1000); o=Image.new('RGB',(2100,1400)); [o.paste(m.resize((700,700),3),(i%3*700,i//3*700)) for i,m in enumerate(a)]; o.save('dist/zoom.png'); a[0].save('dist/zoom0.png'); a[1].save('dist/zoom1.png')
