"""Local display-code contrasts and matched reimport error at both authored camera scales."""
from pathlib import Path
import json,sys
import numpy as np
from PIL import Image
from timeline import TONES
out=Path(sys.argv[1])
def image(p):return np.asarray(Image.open(p).convert('RGB'),float)
def region(a,x,z,rx,rz):
    h,w=a.shape[:2];close=h==360
    span=.78 if close else 4.4
    ux=(np.arange(w)+.5-w/2)*span/max(h,w)
    uz=(h/2-np.arange(h)-.5)*span/max(h,w)+(1.37 if close else .85)
    return a[np.ix_(abs(uz-z)<rz,abs(ux-x)<rx)]
data={};parity=[]
for view in ['close','game']:
    for light in ['neutral','dusk']:
        for tone in TONES:
            folder=out/'frames'/tone/light/view
            rest=image(folder/'001.png')
            lum=rest@np.array([.2126,.7152,.0722])
            pairs=[]
            for sign in [-1,1]:
                core=region(lum,.14*sign,1.365,.019,.029)
                skin=region(lum,.197*sign,1.365,.014,.024)
                pairs.append([float(np.median(core)),float(np.median(skin))])
            wink=image(folder/'012.png');smile=image(folder/'039.png')
            mouth=region(lum,0,1.230,.065,.025)
            chin=region(lum,0,1.187,.041,.01)
            data[f'{tone}-{light}-{view}']={'eye_median_codes':np.mean(pairs,axis=0).tolist(),
                'eye_contrast_codes':float(np.mean([s-e for e,s in pairs])),
                'mouth_contrast_codes':float(np.median(chin)-np.percentile(mouth,10)),
                'smile_mouth_roi_RGB_MAE':float(abs(region(smile-rest,0,1.234,.084,.040)).mean()),
                'blink_eye_roi_RGB_MAE':float(abs(region(wink-rest,.14,1.369,.046,.068)).mean())}
            if (light,view) in [('neutral','close'),('dusk','game')]:
                for f in [1,12,39]:
                    native=image(folder/f'{f:03}.png')
                    port=image(out/'parity'/f'{tone}-{light}-{view}-{f:03}.png')
                    assert np.ptp(port[:,:,0])>0 and np.ptp(native[:,:,0])>0, 'empty parity frame'
                    diff=abs(native-port)
                    parity.append({'tone':tone,'light':light,'view':view,'frame':f,
                     'whole_MAE':float(diff.mean()),'face_MAE':float(region(diff,0,1.36,.21,.18).mean()),
                     'face_p99':float(np.percentile(region(diff,0,1.36,.21,.18),99)),'max_abs_code':float(diff.max())})
(out/'pixels.json').write_text(json.dumps({'conditions':data,'reimport':parity},indent=2))
