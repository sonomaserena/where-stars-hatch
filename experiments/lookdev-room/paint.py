# Redraws two of the doll's painted pictures. The model and the originals in assets/ are only read.
#   paint/doll-face.png  what is on the skin and nothing else: red = blush, green = thread, blue = how light the thread is.
#                        No skin colour in it at all, so whatever tone is asked for is the only colour there is. The model's own
#                        picture had two browns smeared together, which came out as blotches once it was dyed lighter
#   paint/doll-knit.jpg  the sweater, with its collar, cuffs and hem as even bands. The pattern on the chest is untouched
# Every point is found on the body, not in the picture, because Meshy cut the picture into thousands of scraps.
#   bash build.sh && python3 paint.py       (needs numpy and Pillow)
import io, json, os, struct
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); b = open(here + '/dist/doll.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); B = b[28 + n:]
KIND = {5120: ('i1', 127), 5121: ('u1', 255), 5122: ('<i2', 32767), 5123: ('<u2', 65535), 5125: ('<u4', 1), 5126: ('<f4', 1)}; WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def read(i):
    a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; d, m = KIND[a['componentType']]; c = WIDE[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); w = np.dtype(d).itemsize * c; s = v.get('byteStride', w)
    r = np.frombuffer(B[o:o + s * (a['count'] - 1) + w], np.uint8); r = np.lib.stride_tricks.as_strided(r, (a['count'], w), (s, 1)).copy().view(d).reshape(-1, c); return r / m if a.get('normalized') else r
def part(word):                                                             # where every point is on the body, and in the picture
    for node in g['nodes']:
        if 'mesh' not in node: continue
        for p in g['meshes'][node['mesh']]['primitives']:
            m = g['materials'][p['material']]
            if word in m['name']:
                t = m['pbrMetallicRoughness']['baseColorTexture']; x = t['extensions']['KHR_texture_transform']; v = g['bufferViews'][g['images'][g['textures'][t['index']]['source']]['bufferView']]; o = v.get('byteOffset', 0)
                return read(p['attributes']['POSITION']) * node['scale'] + node['translation'], read(p['attributes']['TEXCOORD_0']) * x['scale'] + x['offset'], read(p['indices']).ravel().reshape(-1, 3).astype(int), np.asarray(Image.open(io.BytesIO(B[o:o + v['byteLength']])).convert('RGB')).astype(float)
    raise SystemExit('no ' + word)
def fill(uv, tri, values, size, spill=2.0):                                 # spread each triangle's values over its pixels, and a little past its edge
    out = np.zeros((size, size, values.shape[1])); best = np.full((size, size), -9e9)
    for t in tri:
        q = uv[t] * size - 0.5; lo = np.maximum(np.floor(q.min(0) - spill), 0).astype(int); hi = np.minimum(np.ceil(q.max(0) + spill), size - 1).astype(int); e1, e2 = q[1] - q[0], q[2] - q[0]; area = e1[0] * e2[1] - e1[1] * e2[0]
        if abs(area) < 1e-9 or (hi < lo).any(): continue
        X, Y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); dx, dy = X - q[0][0], Y - q[0][1]; w1 = (dx * e2[1] - dy * e2[0]) / area; w2 = (e1[0] * dy - e1[1] * dx) / area; w = np.stack([1 - w1 - w2, w1, w2], -1)
        high = np.array([abs(area) / max(np.hypot(*(q[(k + 1) % 3] - q[(k + 2) % 3])), 1e-6) for k in range(3)]); inside = np.minimum((w * high).min(-1), 0); box = (slice(lo[1], hi[1] + 1), slice(lo[0], hi[0] + 1)); k = (inside > -spill) & (inside > best[box])
        best[box][k] = inside[k]; out[box][k] = (np.clip(w, -0.5, 1.5) @ values[t])[k]
    return out, best > -spill
rnd = np.random.default_rng(7); GRID = rnd.random((256, 256))
def noise(x, y): i, j = np.floor(x).astype(int), np.floor(y).astype(int); u, v = x - i, y - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); at = lambda a, b: GRID[a % 256, b % 256]; return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
os.makedirs(here + '/paint', exist_ok=True)

# ---- the face: every feature where the model has it, sewn the way Mrs. Birdsong's is (game/src/render/felt-skin.js) ----
P, uv, tri, _ = part('Deep skin'); N = 2048
front = tri[((P[tri][:, :, 2] > 0.1) & (P[tri][:, :, 1] > 1.13) & (P[tri][:, :, 1] < 1.55)).any(1)]; at, on = fill(uv, front, P, N); x, y, z = at[on].T
blush, thread, light = np.zeros(len(x)), np.zeros(len(x)), np.zeros(len(x)); fray = (noise(x * 900, y * 900) - 0.5) * 0.0014 + (noise(x * 260 + 40, y * 260) - 0.5) * 0.0020; ahead = z > 0.12
def sew(gap, shade, soft=0.0022):
    c = (1 - step(-soft, soft, gap + fray)) * ahead; light[:] = light * (1 - c) + shade * c; thread[:] = np.maximum(thread, c)
def along(points, width):                                                   # distance to a strand laid through these points, and how far along it
    p = np.array(points); s = np.linspace(0, 1, 60); k = np.linspace(0, 1, len(p)); c = np.polyfit(k, p, len(p) - 1); line = np.stack([np.polyval(c[:, 0], s), np.polyval(c[:, 1], s)], 1); d = np.hypot(x[:, None] - line[:, 0], y[:, None] - line[:, 1]); i = d.argmin(1); return d[np.arange(len(x)), i] - width(s[i]), s[i]
for side in (-1, 1):
    cx, cy, rx, ry = side * 0.1405, 1.369, 0.0355, 0.0575; u, v = (x - cx) / rx, (y - cy) / ry; r = np.hypot(u, v); a = np.arctan2(v + 0.22, u + 0.05)
    strands = 0.5 + 0.5 * np.sin(a * 46 + noise(u * 3 + 9, v * 3) * 9); s = 0.33 + (strands - 0.5) * 0.24 + (noise(u * 9 + 20, v * 2.2) - 0.5) * 0.36; s = s * (1 - step(0.76, 0.98, r) * 0.65) * (0.85 + 0.3 * step(-0.9, 0.9, v)) + step(0.35, 0.95, -v - 0.15 * np.abs(u)) * 0.16
    sew((r - 1) * rx, np.clip(s, 0, 0.8))
    gx, gy = (x - (cx + 0.0105 if side < 0 else cx + 0.0025)) / 0.0085, (y - 1.401) / 0.0115; k = (1 - step(0.72, 1.12, np.hypot(gx, gy) + fray * 60)) * ahead; light[:] = light * (1 - k) + k * (0.93 + 0.07 * noise(x * 700, y * 200))
    gap, s = along([(side * 0.1935, 1.4615), (side * 0.1735, 1.4880), (side * 0.1500, 1.5000), (side * 0.1220, 1.5000)], lambda s: 0.0082 * (0.55 + 0.45 * np.sin(np.pi * np.clip(s * 0.9 + 0.08, 0, 1)))); sew(gap, 0.40 + 0.13 * np.sin(s * 70 + y * 900) + 0.35 * (noise(s * 60, y * 500) - 0.5))
    d = np.hypot((x - side * 0.198) / 0.052, (y - 1.266) / 0.050); blush = np.maximum(blush, np.exp(-(d * 1.15) ** 2.4) * (0.86 + 0.28 * (noise(x * 330, y * 90) - 0.5) + 0.2 * (noise(x * 120, y * 300 + 9) - 0.5)) * (z > 0.05))
gap, s = along([(-0.0665, 1.2480), (-0.036, 1.2228), (0, 1.2140), (0.036, 1.2228), (0.0665, 1.2480)], lambda s: 0.0042 + 0.0010 * np.sin(np.pi * s)); sew(gap, 0.38 + 0.12 * np.sin(s * 95 + y * 700), 0.0016)
blush = np.maximum(blush, 0.34 * np.exp(-(np.hypot(x / 0.036, (y - 1.302) / 0.034) ** 3)) * ahead)      # CH-10 has a little on the nose too
out = np.zeros((N, N, 3)); out[on] = np.stack([blush * (1 - thread), thread, light], 1); Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(here + '/paint/doll-face.png', optimize=True)

# ---- the sweater's trims ----
P, uv, tri, pic = part('sweater | knit'); C = part('rolled-collar')[0]; N = pic.shape[0]
same = {}; ids = np.array([same.setdefault(tuple(k), len(same)) for k in np.round(P * 5e3).astype(int)]); edges = np.sort(ids[np.concatenate([tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]])], 1); e, count = np.unique(edges, axis=0, return_counts=True)
place = np.zeros((len(same), 3)); place[ids] = P; rim = place[np.unique(e[count == 1])]; hands = rim[np.abs(rim[:, 0]) > 0.32]
near = lambda to: np.concatenate([np.sqrt(((p[:, None] - to) ** 2).sum(-1)).min(1) for p in np.array_split(P, 60)])
# how far each point is inside its trim, in scene units. More than zero is cream
sleeve = np.abs(P[:, 0]) > 0.30; inside = np.maximum(0.606 - P[:, 1] - sleeve * (P[:, 1] < 0.75) * 9, 0.021 - near(C)); inside = np.where(sleeve, np.maximum(0.040 - near(hands), inside), inside)
got, on = fill(uv, tri, inside[:, None], N); d = got[on][:, 0]; c = pic[on]; lum = lambda q: q @ [0.299, 0.587, 0.114]
cream, green = np.median(c[(c[:, 0] > 165)], 0), np.median(c[(c[:, 1] > c[:, 0] + 18) & (c[:, 0] < 110)], 0); was = np.clip(((c - green) @ (cream - green)) / ((cream - green) @ (cream - green)), 0, 1); want = step(-0.0012, 0.0012, d); weave = np.clip(lum(c) / lum(green + (cream - green) * was[:, None]), 0.75, 1.2)
touch = (d > -0.030) | (np.abs(fill(uv, tri, P[:, :1], N)[0][on][:, 0]) > 0.30); new = (green + (cream - green) * want[:, None]) * weave[:, None]; res = pic.copy(); q = c.copy(); q[touch] = new[touch]; res[on] = q; Image.fromarray(np.clip(res, 0, 255).astype(np.uint8)).save(here + '/paint/doll-knit.jpg', quality=90, subsampling=0)
print('rim points', len(rim), 'at the hands', len(hands), 'cream', cream, 'green', green, 'texels changed', round(float((np.abs(want - was)[touch] > 0.5).mean()), 3), {f: os.path.getsize(here + '/paint/' + f) // 1000 for f in ('doll-face.png', 'doll-knit.jpg')}, 'KB')
