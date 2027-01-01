"""The old bunny beside CH-28: the sheet, the untouched December sculpt, then the build made from it. python3 salvage.py (after clay.py has drawn m-*.png and b-*.png into work/)"""
from PIL import Image
import os; H=os.path.dirname(os.path.abspath(__file__)); W=H+'/work/'
sh=Image.open(H+'/../../concept-art/companions/CH-28-turnaround-r01.png').convert('RGB'); S=[(55,50,400,310),(435,50,715,310),(790,50,1070,310),(1130,50,1485,310)]
s=Image.new('RGB',(1840,1380),'white')
for i,(b,v) in enumerate(zip(S,['front','threequarter','side','back'])):
    a=sh.crop(b);k=450/max(a.size);s.paste(a.resize((int(a.width*k),int(a.height*k))),(i*460,0))
    for j,n in enumerate('mb'): s.paste(Image.open(f'{W}{n}-{v}.png').convert('RGB').resize((460,460)),(i*460,460*(j+1)))
s.save(W+'salvage.jpg')
