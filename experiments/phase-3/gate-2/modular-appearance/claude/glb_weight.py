"""Byte and triangle breakdown of a GLB, per mesh, per image, per animation. Usage: glb_weight.py file.glb [json-out]"""
import json, struct, sys, collections
b=open(sys.argv[1],'rb').read(); L=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+L])
acc=g['accessors']; bv=g['bufferViews']
def nbytes(a):
    x=acc[a]; n=bv[x['bufferView']]['byteLength'] if 'bufferView' in x else 0
    if 'sparse' in x: n+=bv[x['sparse']['indices']['bufferView']]['byteLength']+bv[x['sparse']['values']['bufferView']]['byteLength']
    return n
out={'file_bytes':len(b),'meshes':{},'images':{},'animations':{},'skins':len(g.get('skins',[]))}
used=set()
for m in g['meshes']:
    t=0;geo=0;morph=0;nt=0
    for p in m['primitives']:
        t+=acc[p['indices']]['count']//3
        for k,a in p['attributes'].items(): geo+=nbytes(a); used.add(a)
        geo+=nbytes(p['indices']); used.add(p['indices'])
        for tg in p.get('targets',[]):
            nt=len(p['targets'])
            for a in tg.values(): morph+=nbytes(a); used.add(a)
    out['meshes'][m['name']]={'triangles':t,'vertices':sum(acc[p['attributes']['POSITION']]['count'] for p in m['primitives']),'primitives':len(m['primitives']),'morph_targets':nt,'geometry_bytes':geo,'morph_bytes':morph,'target_names':m.get('extras',{}).get('targetNames')}
for i,im in enumerate(g.get('images',[])):
    v=bv[im['bufferView']]; out['images'][im.get('name',str(i))]={'bytes':v['byteLength'],'mime':im.get('mimeType')}
for an in g.get('animations',[]):
    bts=sum(nbytes(s['input'])+nbytes(s['output']) for s in an['samplers'])
    ch=collections.Counter(c['target']['path'] for c in an['channels'])
    tmax=max(acc[s['input']]['max'][0] for s in an['samplers'])
    out['animations'][an['name']]={'bytes':bts,'channels':dict(ch),'seconds':round(tmax,3)}
out['totals']={'triangles':sum(m['triangles'] for m in out['meshes'].values()),'geometry_bytes':sum(m['geometry_bytes'] for m in out['meshes'].values()),
 'morph_bytes':sum(m['morph_bytes'] for m in out['meshes'].values()),'image_bytes':sum(i['bytes'] for i in out['images'].values()),
 'animation_bytes':sum(a['bytes'] for a in out['animations'].values())}
out['joints']=len(g['skins'][0]['joints']) if g.get('skins') else 0
out['materials']=[m['name'] for m in g.get('materials',[])]
out['nodes_with_mesh']=[(n['name'],n.get('skin')) for n in g['nodes'] if 'mesh' in n]
print(json.dumps(out,indent=1))
if len(sys.argv)>2: open(sys.argv[2],'w').write(json.dumps(out,indent=1))
