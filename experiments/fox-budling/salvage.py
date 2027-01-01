"""The old fox beside CH-34: sheet, untouched December sculpt, then the legacy build. python3 salvage.py (after clay.py has drawn m-*.png and b-*.png into work/)"""
from PIL import Image
import os; H=os.path.dirname(os.path.abspath(__file__)); W=H+'/work/'
sh=Image.open(H+'/../../concept-art/companions/CH-34-turnaround-r01.png').convert('RGB')
S=[(60,60,390,400),(430,60,740,400),(785,60,1095,400),(1180,60,1430,400)]
s=Image.new('RGB',(1840,1380),'white')
for i,(b,v) in enumerate(zip(S,['front','threequarter','side','back'])):
    a=sh.crop(b);k=460/max(a.size);s.paste(a.resize((int(a.width*k),int(a.height*k))),(i*460,0))
    for j,n in enumerate('mb'): s.paste(Image.open(f'{W}{n}-{v}.png').convert('RGB').resize((460,460)),(i*460,460*(j+1)))
s.save(W+'salvage.jpg')
