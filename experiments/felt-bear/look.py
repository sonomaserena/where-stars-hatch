"""Closer stills: python3 look.py"""
from shot import run
a=run(["BEAR.orbit(0,-.10,0,1.0),BEAR.show('rest',0,1,0)","BEAR.orbit(-.72,-.10,0,1.0),BEAR.show('rest',0,1,0)"],w=1300,h=1300); a[0].save('dist/z0.png'); a[1].save('dist/z1.png')
