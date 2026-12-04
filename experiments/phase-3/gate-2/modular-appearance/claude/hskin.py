"""P3-03H deep-skin finish: felt-matte skin, satin painted eyes, original lacquer on mouth and brows.
Base colour is the unchanged P3-03G 'Deep' paint; only roughness, specular and sheen change."""
import bpy, numpy as np
from PIL import Image, ImageDraw
def eye_uv_mask(body, path, size=2048):
    me=body.data; p=np.array([v.co[:] for v in me.vertices]); uv=me.uv_layers.active.data
    im=Image.new('L',(size,size),0); d=ImageDraw.Draw(im)
    for sign in (-1,1):
        dx=p[:,0]-.140*sign; dz=p[:,2]-1.369
        inside=((dx/.052)**2+(dz/.076)**2<1.45)&(p[:,1]<-.15)
        for poly in me.polygons:
            if inside[list(poly.vertices)].all():
                pts=[(uv[l].uv[0]*size,(1-uv[l].uv[1])*size) for l in poly.loop_indices]
                d.polygon(pts,fill=255)
    im.save(path); return path
def deep_skin(base, feature_png, eye_png, eye_rough=.84, skin_rough=.80, spec=.40, sheen=.12):
    m=base.copy(); m.name='H | Deep skin, felt finish'
    N=m.node_tree.nodes; L=m.node_tree.links; bsdf=N['Principled BSDF']; sep=N['Separate Color']
    def img(path):
        t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(path); t.image.colorspace_settings.name='Non-Color'; t.image.pack(); return t
    feat=img(feature_png); eye=img(eye_png)
    # skin: constant felt roughness; features: original map roughness (lacquer); eyes: satin
    m1=N.new('ShaderNodeMix'); m1.data_type='FLOAT'; m1.inputs['A'].default_value=skin_rough
    L.new(feat.outputs['Color'],m1.inputs['Factor']); L.new(sep.outputs['Green'],m1.inputs['B'])
    m2=N.new('ShaderNodeMix'); m2.data_type='FLOAT'; m2.inputs['B'].default_value=eye_rough
    mul=N.new('ShaderNodeMath'); mul.operation='MULTIPLY'
    L.new(feat.outputs['Color'],mul.inputs[0]); L.new(eye.outputs['Color'],mul.inputs[1])
    L.new(mul.outputs['Value'],m2.inputs['Factor']); L.new(m1.outputs['Result'],m2.inputs['A'])
    L.new(m2.outputs['Result'],bsdf.inputs['Roughness'])
    # specular and sheen only on skin; painted features keep the original response
    for name,skin_v,feat_v in (('Specular IOR Level',spec,.5),('Sheen Weight',sheen,0.)):
        mx=N.new('ShaderNodeMix'); mx.data_type='FLOAT'; mx.inputs['A'].default_value=skin_v; mx.inputs['B'].default_value=feat_v
        L.new(feat.outputs['Color'],mx.inputs['Factor']); L.new(mx.outputs['Result'],bsdf.inputs[name])
    bsdf.inputs['Sheen Roughness'].default_value=.6
    bsdf.inputs['Sheen Tint'].default_value=(.78,.52,.40,1)
    return m
