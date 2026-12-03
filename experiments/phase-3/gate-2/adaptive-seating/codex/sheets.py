"""Sequential review at original camera scale, using the frames encoded in each movie."""
from pathlib import Path
import sys
from PIL import Image,ImageDraw,ImageFont
work=Path(sys.argv[1]);dest=Path(sys.argv[2]);dest.mkdir(exist_ok=True)
stages=[(1,"Offset start"),(11,"First backstep"),(35,"Turn toward alignment"),(59,"Brake into stance"),
        (78,"Lower the hips"),(90,"Settle onto cushion"),(99,"Rest both mittens"),(126,"Seated idle"),
        (151,"Transfer forward"),(161,"Rise and release"),(181,"Regain stance"),(214,"Walk away")]
regular='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
bold=regular.replace('.ttf','-Bold.ttf')
def font(size,heavy=False): return ImageFont.truetype(bold if heavy else regular,size)
for view in ['close','game']:
    with Image.open(work/view/'frame-0001.png') as src:w,h=src.size
    cols=3; space=12; label=49; margin=26; header=85
    width=margin*2+cols*w+(cols-1)*space
    height=header+4*(h+label+space)+6
    canvas=Image.new('RGB',(width,height),'#eeeae1')
    draw=ImageDraw.Draw(canvas)
    draw.text((margin,12),'Adaptive seating  /  '+('Close inspection' if view=='close' else 'Gameplay distance'),font=font(29,True),fill='#19262b')
    draw.text((margin,53),'35 cm seat depth   ·   7.5 cm approach offset   ·   12° initial yaw   ·   24 fps',font=font(18),fill='#37494b')
    for i,(frame,stage) in enumerate(stages):
        x=margin+(i%cols)*(w+space);y=header+(i//cols)*(h+label+space)
        with Image.open(work/view/f'frame-{frame:04d}.png') as src:canvas.paste(src.convert('RGB'),(x,y))
        draw.text((x,y+h+4),stage,font=font(18,True),fill='#19262b')
        draw.text((x,y+h+27),f'Frame {frame:03d}   ·   {(frame-1)/24:.2f} s',font=font(14),fill='#405455')
    canvas.save(dest/(view+'-stages.jpg'),quality=93,subsampling=0)
