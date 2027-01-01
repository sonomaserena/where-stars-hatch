"""Blender headless. Every winter piece against what it must stay out of, in every pose angler_winter.py stored.
  blender -b --python-exit-code 1 -P experiments/resident-rigs/angler_winter_check.py -- /tmp/winter.npz [shard shards]
Hard contacts must be nil. Soft ones are wool resting on wool: reported with how deep, and failed past the depth given."""
import sys
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HARD = [('cap','coat'),('trim','coat'),('cap','mittens'),('trim','mittens'),('cap','scarf'),('trim','scarf'),
        ('mittens','jumper'),('scarf','mittens'),
        ('line','jumper'),('line','scarf'),('line','shoes'),('line','face'),('line','cap'),('line','trim')]
# 'shoes' is every ochre thing: shoes, and the stitches and buttons standing up from the coat. A hand flat on the bench leans on its hem.
# the scarf lies on the collar and under the chin, and a mitten fills its own sleeve
SOFT = [('mittens','shoes',.022),('mittens','coat',.030),('scarf','face',.030),('scarf','nape',.04),('scarf','curls',.04),('line','coat',.012),('line','mittens',.045)]
args = sys.argv[sys.argv.index('--')+1:]; shard,shards = map(int,args[1:3]) if len(args)>2 else (0,1)
with np.load(args[0]) as scene:
    parts = ['coat','jumper','shoes','face','curls','nape','cap','trim','scarf','mittens','line']
    faces = {n:scene[n] for n in parts}; every = parts; poses = [k[:-5] for k in scene.files if k.endswith('.coat')][shard::shards]
    bind = {}; failures = []; worst = {}
    for pose in poses:
        parts = [n for n in every if pose+'.'+n in scene]; v = {n:scene[pose+'.'+n] for n in parts}
        tree = {n:BVHTree.FromPolygons(v[n].tolist(),faces[n].tolist(),all_triangles=True) for n in parts}
        for a,b in HARD:
            if a not in v: continue
            hits = tree[b].overlap(tree[a])
            if hits:
                failures.append((pose,a,b,len(hits)))
        for a,b,most in SOFT:
            if a not in v: continue
            hits = tree[b].overlap(tree[a])
            if not hits: continue
            deep = 0
            for i in np.unique(faces[a][[j for _,j in hits]]):
                p = Vector(v[a][i]); q,n,_,d = tree[b].find_nearest(p)
                if (p-q).dot(n)<0: deep = max(deep,d)
            if deep>worst.get((a,b),(0,))[0]: worst[a,b] = (round(deep,4),pose)
            if deep>most: failures.append((pose,a,b,'%.1f mm deep'%(deep*1000)))
    print(len(poses),'poses. Deepest soft contact:',worst)
    seen = {}
    for f in failures: seen.setdefault(f[1:3],[]).append((f[0],f[3]))
    for pair,found in seen.items(): print('CONFLICT',*pair,len(found),'poses, such as',found[:3],max(found,key=lambda q:float(str(q[1]).split()[0])))
    if failures: raise ValueError(f'{len(failures)} winter conflicts')
    print('CLEAR')
