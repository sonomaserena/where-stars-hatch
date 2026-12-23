"""Matches a new character's colours to the sheet, on the finished model, in the engine. python3 fit.py CHARACTER.json
The game's tone curve shifts colour: peach goes yellow, brown goes red. This draws the character, finds each cloth's own pixels, compares their middle
colour with the dye you asked for ("tone", or the model's own colour) and corrects it, four times over. It then writes the result into both finished
models and into "dye" in the character file, so a rebuild keeps it. No baking. Refuses a locked character."""
import json, os, struct, sys, tempfile
import numpy as np
from shot import *
cfg = sys.argv[1]; C = json.load(open(cfg))
if 'locked' in C: sys.exit(f"{C['name']} is locked. {C['locked']}")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/../scripts'); from strand_width import read, acc
ROLES = ['skin', 'hair', 'hair2', 'knit', 'rib', 'cloth', 'shoe']; NAMES = C.get('clothes', ['Skin felt', 'Hair yarn', 'Second hair yarn', 'Knit', 'Ribbing', 'Cloth felt', 'Shoe felt'])
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); aces = lambda x: x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14)
_x = np.linspace(0, 12, 200001); back = lambda y: np.interp(np.clip(y, 0, .985), aces(_x), _x)               # what light the engine must have had to draw this colour
G, blob = read(os.path.join(ROOT, C['labelled']) if not os.path.isabs(C['labelled']) else C['labelled']); a = G['meshes'][0]['primitives'][0]['attributes']; col = acc(G, blob, a['COLOR_0'])[:, :3].astype(float); L = acc(G, blob, a['_FLOW'])[:, 3]
want = {NAMES[k]: np.array(C.get('ask', C.get('tone', {})).get(ROLES[k]) or C.get('tone', {}).get(ROLES[k], np.median(col[L == k], 0)), float) for k in range(7) if (L == k).any()}; mult = {n: np.ones(3) for n in want}
GRAB = "async o=>{await STUDIO.pose('Idle',0,o);await STUDIO.pose('Idle',0,o);return document.getElementById('c').toDataURL('image/png')}"
SET = "([n,k])=>{for(const m of STUDIO.cloth)if(m.name===n){m._d??=[m.diffuse.r**2.2,m.diffuse.g**2.2,m.diffuse.b**2.2];m.diffuse=new STUDIO.pc.Color(...m._d.map((x,i)=>Math.min(1,x*k[i])**(1/2.2)));m.update()}}"
views = [{'view': {'yaw': y}} for y in (0, 180)]
def grab(pg): return np.concatenate([np.asarray(Image.open(io.BytesIO(base64.b64decode(pg.evaluate(GRAB, v).split(',')[1]))).convert('RGB'), float).reshape(-1, 3) for v in views])
with sync_playwright() as p:
    b, pg = open_page(p, serve(assemble(cfg, tempfile.mkdtemp())), 600, 600); mine = {}; now = grab(pg)
    for n in want: pg.evaluate(SET, [n, [0, 0, 0]]); mine[n] = np.abs(grab(pg) - now).max(1) > 14; pg.evaluate(SET, [n, [1, 1, 1]])        # the pixels that change when a cloth turns black are that cloth
    for r in range(5):
        now = grab(pg)
        for n in want:
            if mine[n].sum() < 60: continue
            got = np.median(now[mine[n]], 0)
            if r in (0, 4): print(f'{n:18}', 'asked', want[n].astype(int).tolist(), 'before' if r == 0 else 'after ', got.astype(int).tolist())
            if r < 4: mult[n] = mult[n] * np.clip(back(lin(want[n] / 255)) / np.maximum(back(lin(got / 255)), 1e-3), .4, 2.5) ** .85; pg.evaluate(SET, [n, mult[n].tolist()])
    b.close()
out = C['out'] if os.path.isabs(C['out']) else os.path.join(ROOT, C['out'])
for f in (C['file'] + '_textured.glb', C['file'] + '_mobile.glb'):
    raw = open(f'{out}/{f}', 'rb').read(); nj = struct.unpack('<I', raw[12:16])[0]; g = json.loads(raw[20:20 + nj])
    for m in g['materials']:
        if m['name'] in mult: q = m['pbrMetallicRoughness']; q['baseColorFactor'] = [*np.clip(np.array(q.get('baseColorFactor', [1, 1, 1, 1])[:3]) * mult[m['name']], 0, 1).tolist(), 1]
    js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); rest = raw[20 + nj:]; open(f'{out}/{f}', 'wb').write(struct.pack('<III', 0x46546C67, 2, 20 + len(js) + len(rest)) + struct.pack('<II', len(js), 0x4E4F534A) + js + rest)
HERS = [[1.415, .87, .88], [.93, .845, .93], [.97, .885, .855], [.90, .95, .98], [1.0, .93, .98], [.798, .87, 1.298], [.442, .631, .872]]; dye = C.get('dye', {})
C['dye'] = {str(k): (np.array(dye.get(str(k), HERS[k])) * mult[NAMES[k]]).round(4).tolist() for k in range(7) if NAMES[k] in mult}; open(cfg, 'w').write(json.dumps(C, indent=2, ensure_ascii=False) + '\n')
