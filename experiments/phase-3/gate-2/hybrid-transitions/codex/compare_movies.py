"""Synchronized chair previews with phase and height labels outside the rendered picture."""
from pathlib import Path
import subprocess,sys
src,dst=map(Path,sys.argv[1:])
for view in ('close','game'):
    w=448 if view=='close' else 376
    font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    labels=f"drawtext=fontfile={font}:fontsize=17:fontcolor=white"
    stack=f"[0:v][1:v]hstack,pad=iw:ih+38:0:0:color=0x2b343b,{labels}:text='25 cm chair':x=10:y=h-28,{labels}:text='31 cm chair':x={w+10}:y=h-28"
    for label,start,end in [('Walk in',0,60),('Sit',60,96),('Seated idle',96,144),('Stand',144,180),('Walk away',180,241)]:
        stack+=f",{labels}:text='{label}':x=w-tw-12:y=h-28:enable='between(n,{start},{end-1})'"
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(src/'low'/(view+'.mp4')),'-i',str(src/'high'/(view+'.mp4')),
                    '-filter_complex',stack,'-c:v','libx264','-threads','2','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',str(dst/(view+'-comparison.mp4'))],check=True)
