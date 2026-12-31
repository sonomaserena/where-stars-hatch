from PIL import Image, ImageDraw
out=Image.new('RGB',(1030,1220),'white')
draw=ImageDraw.Draw(out)
for j,(label,files) in enumerate([('CH-30 art',['94','815','1170']),('A', ['a0','a1','a2']),('B • STOP',['b0','b1','b2']),('CH-05',['h0','h1','h2'])]):
    draw.text((12,j*304+140),label,fill='black')
    for i,f in enumerate(files):
        pic=Image.open(f+'.png').convert('RGBA')
        out.paste(pic,(110+i*304,j*304),pic)
        if j:
            mask=pic.getchannel('A').point(lambda p:255 if p>=128 else 0)
            def width(y):
                row=mask.crop((0,y,302,y+1)).getbbox()
                return row[2]-row[0] if row else 0
            print(f,mask.getbbox(),[width(y) for y in [50,110,177,206,253]])
out.save('comparison.png')
