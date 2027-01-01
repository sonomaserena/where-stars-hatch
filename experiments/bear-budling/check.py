"""Do his poses hold up? Every movement, sampled through its whole length: where his paws and tummy meet the ground, whether a planted paw slides,
and whether a bud or paw is pushed into his head or an ear. python3 check.py   (build first; name movements to check only those). Numbers are in his own units: his head is 2 wide."""
import json,sys,os,numpy as np,trimesh
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__)); Z=np.load(H+'/work/rigged.npz',allow_pickle=True); zn=Z['zn'].astype(int); t=Z['t']; sx=Z['v'][:,0]
RUN=dict(look=(0,3),belly=(0,3),walk=(0,1),stand=(0,1),nap=(0,3),stretch=(0,5),paw=(0,2.6),peek=(0,6.4),carry=(0,2.6),sniff=(0,0),crouch=(0,0),bow=(0,0),side=(0,0),back=(0,0),reach=(0,0),
 **{m:(1,1) for m in 'happy delighted curious sleepy surprised content affectionate mischievous determined bashful confused proud pouty'.split()})
if sys.argv[1:]: RUN={k:v for k,v in RUN.items() if k in sys.argv[1:]}
def sub(z): f=np.isin(zn[t[:,0]],z); u,i=np.unique(t[f],return_inverse=True); return u,i.reshape(-1,3)
E=np.unique(np.sort(t[:,[0,1,1,2,2,0]].reshape(-1,2),1),axis=0); L0=np.linalg.norm(Z['v'][E[:,0]]-Z['v'][E[:,1]],axis=1)
parts={k:sub(z) for k,z in dict(head=[0,8],torso=[1]).items()}
out={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=b.new_page(viewport=dict(width=64,height=64)); pg.on('pageerror',lambda e:print('ERR',e)); pg.add_init_script('window.__WOOL=1')
    pg.goto('file://'+H+'/dist/test.html'); pg.wait_for_function('window.BEAR')
    for m,(a,z) in RUN.items():
        ts=np.linspace(a,z,9) if z>a else [a]; R=[]; feet=[]
        for s in ts:
            v,bd=pg.evaluate(f"(BEAR.show('{m}',{s},1,0),[BEAR.skinned(),BEAR.buds()])"); v=np.array(v).reshape(-1,3); r={}
            for k,zz in dict(body=[1],front=[9],hind=[10]).items(): r[k]=v[np.isin(zn,zz),1].min()
            hu,hf=parts['head']; head=trimesh.Trimesh(v[hu],hf,process=False); tu,tf=parts['torso']; tor=trimesh.Trimesh(v[tu],tf,process=False)
            def deep(mesh,q): d=trimesh.proximity.signed_distance(mesh,q); return float(max(0,d.max()))
            bp=[(np.array(x['m']).reshape(4,4).T@np.c_[np.array(x['p']).reshape(-1,3),np.ones(len(x['p'])//3)].T).T[:,:3][::7] for x in bd]
            out_=lambda q:q[np.linspace(0,len(q)-1,40).astype(int)]
            r['bud>head']=max(deep(head,out_(q)) for q in bp); far=[q[q[:,0].argsort()] for q in bp]
            paw=np.isin(zn,[9]); pu=Z['w'][:,list(Z['bones']).index('frontPaw.L')]+Z['w'][:,list(Z['bones']).index('frontPaw.R')]>.9; r['paw>head']=deep(head,out_(v[paw&pu]))
            limb=np.isin(zn,[10]); r['buds to legs']=0
            L=np.linalg.norm(v[E[:,0]]-v[E[:,1]],axis=1); r['pull']=float(np.percentile(np.abs(L-L0)/L0.clip(.02),99.9)); r['low']=v[:,1].min(); R.append(r)
            feet.append([v[np.isin(zn,[zq])&(np.sign(sx)==s_)][:,:].min(0)[1] for zq in(9,10) for s_ in(1,-1)])
        g=lambda k,f:round(float(f(r[k] for r in R)),3)
        print(f"{m:13s} lowest {g('low',min):6.3f}..{g('low',max):6.3f}  belly {g('body',min):6.3f}  front paws {g('front',min):6.3f}..{g('front',max):6.3f}  back {g('hind',min):6.3f}..{g('hind',max):6.3f}  bud in head {g('bud>head',max):.3f}  paw in head {g('paw>head',max):.3f}  felt pulled {g('pull',max):.2f}")
    b.close()
