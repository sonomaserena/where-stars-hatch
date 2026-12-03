"""Assemble chronological plates and 24 fps matched movies from native rendered samples."""
from pathlib import Path
import sys,subprocess,json
from PIL import Image,ImageDraw,ImageFont
from timeline import *
out,dest=map(Path,sys.argv[1:])
dest.mkdir(parents=True,exist_ok=True)
path='/usr/share/fonts/truetype/dejavu/DejaVuSans'
def font(n,b=False):return ImageFont.truetype(path+('-Bold' if b else '')+'.ttf',n)
bg='#f3eee5';dark='#2d3132';muted='#535853';rule='#c7bfb0'
first={}
for f in range(1,N+1):first.setdefault(expression(f),f)
stages=[(1,'Rest'),(11,'Closing'),(12,'Closed'),(17,'Reopened'),(32,'Smile rising'),(42,'Smile held'),(55,'Releasing'),(67,'Restored')]
def sample(tone,light,view,f):
    with Image.open(out/'frames'/tone/light/view/f'{first[expression(f)]:03}.png') as im:return im.convert('RGB')
for light in ['neutral','dusk']:
    for view in ['close','game']:
        label=light.capitalize()+' light   /   '+('Close inspection' if view=='close' else 'Gameplay distance')
        w,h=sample(TONES[0],light,view,1).size
        margin=18;gap=8;rail=150;header=94
        names=['Original','Medium brown','Deeper brown']
        sheet=Image.new('RGB',(2*margin+rail+3*w+2*gap,header+len(stages)*(h+gap)+10),bg)
        draw=ImageDraw.Draw(sheet)
        draw.text((margin,11),'Blink and smile   /   '+label,font=font(23,True),fill=dark)
        draw.text((margin,48),'Read down the sheet. Each row shows the same instant across materials.',font=font(15),fill=muted)
        for i,txt in enumerate(names):draw.text((margin+rail+i*(w+gap),72),txt,font=font(16,True),fill=dark)
        for j,(f,txt) in enumerate(stages):
            y=header+j*(h+gap)
            draw.line((margin,y,margin+rail-14,y),fill=rule,width=2)
            draw.text((margin,y+14),txt,font=font(17,True),fill=dark)
            draw.text((margin,y+40),f'Frame {f:02d}',font=font(15),fill=muted)
            draw.text((margin,y+60),f'{(f-1)/24:.2f} s',font=font(15),fill=muted)
            for i,tone in enumerate(TONES):sheet.paste(sample(tone,light,view,f),(margin+rail+i*(w+gap),y))
        sheet.save(dest/f'{light}-{view}.jpg',quality=93,subsampling=0)
        width=2*margin+3*w+2*gap;height=h+94
        width+=width%2;height+=height%2
        movie=dest/f'{light}-{view}.mp4'
        args=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{width}x{height}','-r','24','-i','-','-an','-c:v','libx264','-threads','2','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',str(movie)]
        with subprocess.Popen(args,stdin=subprocess.PIPE) as proc:
            for f in range(1,N+1):
                plate=Image.new('RGB',(width,height),bg);draw=ImageDraw.Draw(plate)
                draw.text((margin,9),label,font=font(21,True),fill=dark)
                for i,tone in enumerate(TONES):
                    x=margin+i*(w+gap);draw.text((x,41),names[i],font=font(15),fill=muted)
                    plate.paste(sample(tone,light,view,f),(x,64))
                draw.text((margin,h+69),f'Frame {f:02}    ·    {(f-1)/24:.2f} s',font=font(14),fill=muted)
                proc.stdin.write(plate.tobytes())
            proc.stdin.close()
            if proc.wait()!=0:raise RuntimeError('Movie encoding failed')
        data=json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=nb_read_frames,r_frame_rate,width,height','-of','json',str(movie)]))['streams'][0]
        assert int(data['nb_read_frames'])==N and data['r_frame_rate']=='24/1'
        print(movie.name,data,flush=True)
