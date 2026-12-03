"""Group the 64-sample views for close artistic inspection."""
import sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from timeline import TONES
out,dest=map(Path,sys.argv[1:])
def font(n,b=False):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',n)
for light in ['neutral','dusk']:
    plate=Image.new('RGB',(1240,1182),'#f3eee5');d=ImageDraw.Draw(plate)
    d.text((16,12),'Facial details   /   '+light.capitalize()+' light',font=font(25,True),fill='#26302e')
    for j,tone in enumerate(['Original','Medium brown','Deeper brown']):d.text((130+j*366,52),tone,font=font(17,True),fill='#454b48')
    for i,(f,label) in enumerate([(1,'Rest'),(12,'Blink'),(39,'Smile')]):
        y=82+i*366
        d.text((16,y+12),label,fill='#26302e',font=font(18,True));d.text((16,y+40),f'Frame {f}',fill='#454b48',font=font(15))
        for j,tone in enumerate(TONES):
            with Image.open(out/'portraits'/f'{light}-{tone}-{f}.png') as src:plate.paste(src.convert('RGB'),(130+j*366,y))
    plate.save(dest/f'{light}-portraits.jpg',quality=95,subsampling=0)
