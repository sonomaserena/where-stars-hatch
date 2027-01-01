"""The approved views above, a clay or studio round below. python3 beside.py OUT.png STEM   (STEM-front.png and so on)"""
import sys,os
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); out,stem=sys.argv[1:3]; N=['front','threequarter','side','back']; S=520
s=Image.new('RGB',(S*4,S*2))
for i,n in enumerate(N): s.paste(Image.open(f'{H}/views/{n}.png').resize((S,S)),(i*S,0)); s.paste(Image.open(f'{stem}-{n}.png').convert('RGB').resize((S,S)),(i*S,S))
s.save(out)
