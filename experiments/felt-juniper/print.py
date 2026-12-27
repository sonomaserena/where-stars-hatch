"""Prints Juniper's knitted stripes into the finished sweater, and matches every part's colour to the sheet.
  python3 experiments/felt-juniper/print.py IN_textured.glb OUT.glb          from the repository root, after make.py and before face.py
The felt tools dye all plain cloth one way, but Juniper wears fourteen colours of it. Each part is brought to its own colour from the sheet, and "parts" in juniper.json corrects for the light.
The sculpt's sweater is smooth, so its stitches are drawn here: rows of Vs, two mustard, two cream. Only the colour pictures change."""
import json, struct, sys, io, os; sys.path.insert(0, 'experiments/resident-rigs')
import numpy as np, numba, cv2, trimesh; from scipy.spatial import cKDTree; import juniper_colours as K
SRC, OUT = sys.argv[1:3]; C = json.load(open('experiments/felt-juniper/juniper.json')); FIX = C.get('parts', {}); lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
raw = open(SRC, 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; G = json.loads(raw[20:20 + n]); B = raw[28 + n:]; T = {5120: 'i1', 5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; W = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(i): a = G['accessors'][i]; v = G['bufferViews'][a['bufferView']]; k = W[a['type']]; return np.frombuffer(B, T[a['componentType']], a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
src = open(C['source'], 'rb').read(); m = struct.unpack('<I', src[12:16])[0]; D = json.loads(src[20:20 + m]); DB = src[28 + m:]; pts, who = [], []
for q in D['meshes']:
    a = D['accessors'][q['primitives'][0]['attributes']['POSITION']]; o = D['bufferViews'][a['bufferView']].get('byteOffset', 0) + a.get('byteOffset', 0); p = np.frombuffer(DB, '<f4', a['count'] * 3, o).reshape(-1, 3); pts.append(p); who += [q['name'].split()[1]] * len(p)
pts = np.vstack(pts); who = np.array(who); CLOTH = {'Cloth felt': ('overalls', 'sagepatch', 'ochrepatch', 'sageroll', 'russetroll', 'sweater'), 'Shoe felt': ('sageboot', 'ochreboot', 'sagesole', 'ochresole', 'button', 'apple', 'sprig', 'leaf', 'paint', 'wood', 'lead', 'stitch', 'whip', 'welt', 'lace', 'band')}; trees = {k: (lambda s: (cKDTree(pts[s]), who[s]))(np.isin(who, v)) for k, v in CLOTH.items()}
@numba.njit(cache=True)
def raster(uv, P, tag, S, pos, own):
    for t in range(len(uv)):
        a, b, c = uv[t]; d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-12: continue
        for y in range(max(int(min(a[1], b[1], c[1])) - 2, 0), min(int(max(a[1], b[1], c[1])) + 3, S)):
            for x in range(max(int(min(a[0], b[0], c[0])) - 2, 0), min(int(max(a[0], b[0], c[0])) + 3, S)):
                px, py = x + .5, y + .5; v = ((px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1])) / d; w = ((b[0] - a[0]) * (py - a[1]) - (px - a[0]) * (b[1] - a[1])) / d; u = 1 - v - w; e = 2.2 / max(abs(d) ** .5, 1.)
                inside = min(u, v, w) >= -1e-4
                if inside or (own[y, x] < 0 and min(u, v, w) >= -e): pos[y, x] = P[t, 0] * u + P[t, 1] * v + P[t, 2] * w; own[y, x] = tag[t] if inside else -2 - tag[t]
for m in G['materials']:                          # these two are dyed in the picture instead, part by part
    if m['name'].split('.')[0] in CLOTH: m['pbrMetallicRoughness']['baseColorFactor'] = [1, 1, 1, 1]
    elif m['name'].split('.')[0] in FIX: q = m['pbrMetallicRoughness']; q['baseColorFactor'] = [*(min(1, a * b) for a, b in zip(q.get('baseColorFactor', [1] * 4), FIX[m['name'].split('.')[0]])), 1]
views = {i: [B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']], v] for i, v in enumerate(G['bufferViews'])}
for q in G['meshes']:
    if q['name'] not in ('Head', 'Body'): continue
    im = next(i for i in G['images'] if i['name'] == q['name'] + ' colour'); pic = cv2.imdecode(np.frombuffer(views[im['bufferView']][0], 'u1'), cv2.IMREAD_COLOR)[:, :, ::-1] / 255.; S = len(pic); pic = lin(pic); names = []
    ao = next(i for i in G['images'] if i['name'] == q['name'] + ' occlusion'); shade = cv2.imdecode(np.frombuffer(views[ao['bufferView']][0], 'u1'), cv2.IMREAD_COLOR); side = len(shade); shade = cv2.resize(shade, (S, S)) if side != S else shade
    pos = np.zeros((S, S, 3)); own = np.full((S, S), -1)
    for p in q['primitives']:
        cloth = G['materials'][p['material']]['name'].split('.')[0]
        if cloth not in CLOTH: continue
        V, U, I = acc(p['attributes']['POSITION']).astype(float), acc(p['attributes']['TEXCOORD_0']).astype(float) * S, acc(p['indices']).reshape(-1, 3).astype(int); tree, w = trees[cloth]; three = w[tree.query(V[I])[1]]; part = np.where(three[:, 1] == three[:, 2], three[:, 1], three[:, 0]); base = len(names); names += list(CLOTH[cloth]); raster(U[I], V[I], np.array([base + CLOTH[cloth].index(k) for k in part]), S, pos, own)
    own = np.where(own <= -2, -2 - own, own)
    for i, k in enumerate(names):
        s = own == i
        if not s.any(): continue
        want = lin(np.array(K.SHEET[k]) / 255.); c = pic[s]; pic[s] = c * (want / np.maximum(np.median(c, 0), 1e-4)) * FIX.get(k, [1, 1, 1])
        if k == 'sweater': cream, up = K.stitches(pos[s]); c = pic[s]; pic[s] = np.where(cream[:, None], c * lin(np.array(K.SHEET['cream']) / 255.) / want * FIX.get('cream', [1, 1, 1]) / FIX.get(k, [1, 1, 1]), c) * (.42 + .66 * up)[:, None]; shade[s] = shade[s] * (.55 + .45 * up)[:, None]
        print(q['name'], k, s.sum(), 'texels')
    ok, png = cv2.imencode('.png', (srgb(np.clip(pic, 0, 1)) * 255).round().astype('u1')[:, :, ::-1]); assert ok; views[im['bufferView']][0] = png.tobytes(); im['mimeType'] = 'image/png'
    if q['name'] == 'Body': views[ao['bufferView']][0] = cv2.imencode('.png', shade)[1].tobytes(); ao['mimeType'] = 'image/png'
out = bytearray()
for i, v in enumerate(G['bufferViews']): out += b'\0' * (-len(out) % 4); v['byteOffset'] = len(out); v['byteLength'] = len(views[i][0]); out += views[i][0]
out += b'\0' * (-len(out) % 4); G['buffers'][0]['byteLength'] = len(out); js = json.dumps(G, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); open(OUT, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(out)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(out), 0x004E4942) + out); print('WROTE', OUT, len(out) >> 20, 'MB')
