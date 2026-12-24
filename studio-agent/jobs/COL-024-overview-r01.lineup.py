"""The resident lineup (COL-024-overview-r01): lifts each neighbour's front view off their approved sheet, sets everyone
at the size their own sheet gives them beside the player, and writes the eight lineup frames, the silhouettes and the three
cast pictures used as painting references. Usage: python3 COL-024-overview-r01.lineup.py OUT_DIR (needs Pillow, numpy, scipy)."""
import glob, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage as N
OUT=sys.argv[1].rstrip('/')+'/'; os.makedirs(OUT,exist_ok=True)
# front view on each approved sheet: x, y, width, height
S={'10':(160,108,233,350),'01':(83,63,203,304),'17':(166,71,229,397),'18':(159,74,250,421),'19':(222,91,226,347),'20':(169,92,195,378),'21':(233,60,232,362),'22':(182,100,198,348),'23':(197,82,205,289),'24':(163,136,193,342),'25':(202,91,197,305),'26':(161,84,224,354),'27':(208,96,216,311),'02':(165,442,199,308),'03':(150,444,236,306)}
# height beside the player, measured on each sheet's own scale picture; hats and tufts included. Button is by eye, from his perch on the beret.
Hh={'10':1,'01':1.04,'02':1,'03':.15,'17':1.12,'18':1.05,'19':1.17,'20':1.14,'21':1.20,'22':1.10,'23':.84,'24':1.19,'25':.77,'26':.83,'27':.42}
NAME={'10':'You','01':'The Angler','02':'Mrs. Birdsong','03':'Button','17':'The Gardener','18':'The Cartographer','19':'The Mothkeeper','20':'Juniper','21':'Bramble','22':'Mallow','23':'Clover','24':'Peregrine','25':'Fern','26':'Nettle','27':'Wisp'}
LEGS={}; BEAR=(120,70,275,308)
def cut(k): return cutbox(glob.glob(f'concept-art/*/CH-{k}-identity-turnaround-r01.png')[0],S[k])
def cutbox(path,box):
    im=Image.open(path).convert('RGB'); x,y,w,h=box; p=14
    c=np.asarray(im.crop((x-p,y-p,x+w+p,y+h+p))).astype(float); H=c.shape[0]
    bg=np.median(np.concatenate([c[:5].reshape(-1,3),c[:,:4].reshape(-1,3),c[:,-4:].reshape(-1,3)]),0); d=np.abs(N.gaussian_filter(c,(.8,.8,0))-bg).max(2)
    m=N.binary_fill_holes(N.binary_closing(d>(13 if 'CH-18' in path else 30),iterations=2)); yy=np.arange(H)[:,None]; m&=~((yy>H-p-22)&(d<95)&(c.mean(2)>150))
    l,n=N.label(N.binary_opening(m,iterations=1)); m=N.binary_erosion(N.binary_fill_holes(l==1+np.argmax(N.sum(l>0,l,range(1,n+1)))),iterations=1)
    o=Image.fromarray(np.dstack([c,np.clip(N.gaussian_filter(m.astype(float),.9),0,1)*255]).astype('uint8'),'RGBA')
    leg=N.binary_opening((d<16)&(yy>H*.7),iterations=1); l,n=N.label(leg); keep=[i+1 for i,q in enumerate(N.find_objects(l)) if q[0].stop>H*.9 and q[1].start>p*1.5 and q[1].stop<c.shape[1]-p*1.5]
    o.info['legs']=np.isin(l,keep); bb=o.getchannel('A').point(lambda v:255 if v>90 else 0).getbbox(); LEGS[(path,x,y)]=Image.fromarray((o.info['legs']*255).astype('uint8')).crop(bb)
    return o.crop(o.getchannel('A').point(lambda v:255 if v>90 else 0).getbbox())
F={k:cut(k) for k in S}
def at(k,unit): f=F[k]; h=round(unit*Hh[k]); return f.resize((round(f.width*h/f.height),h),Image.LANCZOS)
def paper(w,h,seed=1):
    r=np.random.default_rng(seed); g=N.gaussian_filter(r.normal(0,1,(h,w)),1.1)*3.2+N.gaussian_filter(r.normal(0,1,(h,w)),14)*30
    return Image.fromarray(np.clip(np.array([252,238,214])[None,None]+g[...,None]*np.array([1,1,1.1]),0,255).astype('uint8'))
def stand(im,k,cx,foot,unit,lift=0): # soft shadow on the ground, then the figure
    f=at(k,unit); s=Image.new('L',im.size,0); w=f.width*(.36 if k!='27' else .3); ImageDraw.Draw(s).ellipse((cx-w,foot-unit*.028,cx+w,foot+unit*.03),fill=105)
    im.paste(Image.new('RGB',im.size,(150,105,92)),(0,0),s.filter(ImageFilter.GaussianBlur(unit*.018))); im.paste(f,(round(cx-f.width/2),round(foot-f.height-lift)),f)
W,H=560,1190; U=505
# two to a frame, the nearer one lower and in front: (who, centre x, foot y, lift)
G={'1-founders':[('02',352,690,0),('01',222,1090,0)],'2-night-garden':[('19',232,745,0),('17',385,1110,0)],'3-orchard':[('20',185,730,0),('22',375,1110,0)],
'4-path':[('18',190,740,0),('23',375,1100,0)],'5-music':[('24',200,740,0),('26',385,1100,0)],'6-old-things':[('21',232,770,0),('25',375,1110,0)],
'7-wisp':[('27',300,1010,250)],'8-you':[('10',205,1010,0)]}
def groups():
    for n,g in enumerate(G):
        im=paper(W,H,n+3)
        for k,x,y,l in G[g]: stand(im,k,x,y,U,l)
        if g.startswith('1'): f=at('03',U); im.paste(f,(round(262-f.width/2),round(1090-U*Hh['01']-f.height+U*.04)),f)
        im.save(OUT+'member-'+g+'.png')
ROWS=(['26','21','24','25','18','23','01','03'],['10','02','20','22','17','19','27'])
def silhouettes():
    w,h=2272,752; im=paper(w,h,11); d=ImageDraw.Draw(im); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',29); u=252
    for r,ks in enumerate(ROWS):
        g=322+r*374; fs=[at(k,u) for k in ks]; slot=(w-60)/len(ks)
        if r==0: slot=(w-60-150)/(len(ks)-1)
        for a in range(30,w-30,26): d.line((a,g-u,a+12,g-u),fill=(206,172,150),width=2)
        d.line((30,g,w-30,g),fill=(110,80,68),width=4)
        for n,(k,i) in enumerate(zip(ks,fs)):
            cx=30+slot*(n+.5) if k!='03' else w-30-75; lift=round(u*.2) if k=='27' else 0
            q=glob.glob(f'concept-art/*/CH-{k}-identity-turnaround-r01.png')[0]; al=i.getchannel('A'); al.paste(0,(0,0),LEGS[(q,S[k][0],S[k][1])].resize(i.size,Image.LANCZOS)); i=i.copy(); i.putalpha(al)
            im.paste(Image.new('RGB',i.size,(150,90,110) if k=='10' else (91,70,60)),(round(cx-i.width/2),g-i.height-lift),i.getchannel('A').point(lambda v:255 if v>128 else v*2))
            d.text((cx,g+8),NAME[k],font=f,fill=(91,70,60),anchor='ma')
    im.save(OUT+'d-silhouettes.png')
def cast():
    bear=cutbox('concept-art/companions/CH-05-hatchling-turnaround-r01.png',BEAR)
    for n,ks in (('a',['26','21','20','22','17','19']),('b',['23','25','18','24','10','27']),('c',['01','02','10','03'])):
        w,h=2304,880; im=paper(w,h,21); u=640; fs=[at(k,u) if k!='03' else F['03'].resize((200,round(200*F['03'].height/F['03'].width)),Image.LANCZOS) for k in ks]
        if n!='a': q=bear.resize((round(bear.width*u*.42/bear.height),round(u*.42)),Image.LANCZOS); fs.append(q); ks=ks+['bear']
        gap=(w-60-sum(i.width for i in fs))/(len(fs)-1); x=30
        for k,i in zip(ks,fs): im.paste(i,(round(x),820-i.height-(120 if k=='27' else 0)),i); x+=i.width+gap
        print(n,'gap',round(gap)); im.save(OUT+f'cast-{n}.png')
groups(); silhouettes(); cast()
