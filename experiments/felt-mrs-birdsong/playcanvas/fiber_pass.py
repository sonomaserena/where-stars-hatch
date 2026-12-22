"""The micro-fibre pass, in Blender 4.3.2. Run from this folder, after bake_maps.py:
  blender -b --factory-startup --python-exit-code 1 -P fiber_pass.py -- mrs-birdsong.glb mrs-birdsong_textured.glb
1. Bakes fine wool (multi-scale Noise and Voronoi, tiling 80 to 120) into the colour and normal maps, over what's already there.
2. Bakes a twisted ply along every yarn strand.
3. Bakes a stronger ambient occlusion.
4. Adds two thin fuzz shells over her buns, sweater and cheeks.
Blender's own glTF exporter would rebuild her skeleton and clips, so the new pictures and shells are put into the original file instead."""
import bpy, sys, os, json, struct, math, time
import numpy as np
SRC, OUT = sys.argv[sys.argv.index('--') + 1:][:2]; HERE = os.path.abspath('.'); S = int(os.environ.get('SIZE', 2048)); TMP = bpy.app.tempdir; rng = np.random.default_rng(5); T0 = time.time()
YARN = {'Honey yarn': 1, 'Silver yarn': 1, 'Knit': 1, 'Ribbing': 1}
# how strongly each cloth takes it. ply: depth of the twist; hair: depth of the fine fibres (both in her units; she is 1.90 tall); pale, dark: how much the fibres show in the colour
CLOTH = {'Skin felt': dict(ply=0, hair=.00055, pale=.34, dark=.26), 'Honey yarn': dict(ply=.0046, hair=.0016, pale=.44, dark=.30), 'Silver yarn': dict(ply=.0058, hair=.0019, pale=.55, dark=.24), 'Knit': dict(ply=.0060, hair=.0018, pale=.46, dark=.40), 'Ribbing': dict(ply=.0046, hair=.0018, pale=.46, dark=.36), 'Sage felt': dict(ply=0, hair=.0026, pale=.34, dark=.34), 'Boot felt': dict(ply=0, hair=.0026, pale=.34, dark=.36)}

# ---------- one tile of spun yarn: four plies side by side (u) with fibres running along them (v). Heights, 0 to 1
def wrapblur(a, su, sv):
    fu, fv = np.fft.fftfreq(a.shape[1]), np.fft.fftfreq(a.shape[0]); return np.real(np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * np.pi ** 2 * (su ** 2 * fu[None] ** 2 + sv ** 2 * fv[:, None] ** 2))))
def norm(a): return (a - a.mean()) / a.std()
def yarn_tile(n=1024):
    u = (np.arange(n) + .5) / n; wob = norm(wrapblur(rng.normal(size=(n, n)), 40, 120)) * .010; ph = (u[None] + wob) * 4; cord = np.sqrt(np.clip(1 - (2 * (ph % 1) - 1) ** 2 * .97, 0, 1))
    fine = norm(wrapblur(rng.normal(size=(n, n)), 1.3, 34)); mid = norm(wrapblur(rng.normal(size=(n, n)), 4, 70)); fib = np.clip(.5 + .17 * fine + .10 * mid, 0, 1); return cord, fib
cord, fib = yarn_tile()
def picture(name, a, colour=False):
    im = bpy.data.images.new(name, a.shape[1], a.shape[0], alpha=True, float_buffer=not colour); im.colorspace_settings.name = 'sRGB' if colour else 'Non-Color'; a = np.repeat(a[:, :, None], 3, 2) if a.ndim == 2 else a
    im.pixels.foreach_set(np.concatenate([a[:, :, :3], np.ones(a.shape[:2] + (1,)) if a.shape[2] == 3 else a[:, :, 3:]], 2).astype(np.float32).ravel()); im.update(); return im
def save(im, name, fmt, q=92):
    sc = bpy.context.scene; path = os.path.join(HERE, name) if not os.path.isabs(name) else name; im.filepath_raw = path; im.file_format = fmt; sc.render.image_settings.quality = q; im.save(quality=q) if fmt == 'JPEG' else im.save(); return path

bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.join(HERE, SRC)); sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False; sc.view_settings.view_transform = 'Standard'; sc.render.bake.margin = 8; sc.render.bake.margin_type = 'EXTEND'
parts = {o.name: o for o in bpy.data.objects if o.type == 'MESH' and o.name in ('Head', 'Body')}; assert len(parts) == 2, list(bpy.data.objects)
for o in bpy.data.objects:                                         # bake in the resting pose, with nothing loose in the way
    if o.type == 'MESH':
        for m in [m for m in o.modifiers if m.type == 'ARMATURE']: o.modifiers.remove(m)
        o.hide_render = o.name not in parts
def rig(mat, STR):
    """existing maps -> fibres and ply -> bump. Returns what each bake should look at."""
    c = CLOTH[mat.name.split('.')[0]]; nt = mat.node_tree; N, K = nt.nodes, nt.links; bs = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); out = next(n for n in N if n.type == 'OUTPUT_MATERIAL')
    base = next(n for n in N if n.type == 'TEX_IMAGE' and 'colour' in n.image.name); nm = next(n for n in N if n.type == 'NORMAL_MAP'); occ = next(n for n in N if n.type == 'TEX_IMAGE' and 'occlusion' in n.image.name)
    new = lambda t, **k: (lambda n: ([setattr(n, a, b) for a, b in k.items()], n)[1])(N.new(t)); link = lambda a, b: K.new(a, b)
    def math_(op, a, b=None, clamp=False):
        n = new('ShaderNodeMath', operation=op, use_clamp=clamp)
        for i, x in enumerate((a, b)):
            if x is None: continue
            if isinstance(x, (int, float)): n.inputs[i].default_value = x
            else: link(x, n.inputs[i])
        return n.outputs[0]
    pos = new('ShaderNodeTexCoord').outputs['Object']; uv0 = new('ShaderNodeUVMap', uv_map=[u.name for u in parts['Head'].data.uv_layers][0]).outputs[0]; yarn = mat.name.split('.')[0] in YARN
    # a gentle swirl, so nothing lines up in rows
    sw = new('ShaderNodeTexNoise'); sw.inputs['Scale'].default_value = 26; sw.inputs['Detail'].default_value = 3; link(pos, sw.inputs['Vector']); off = new('ShaderNodeVectorMath', operation='SUBTRACT'); link(sw.outputs['Color'], off.inputs[0]); off.inputs[1].default_value = (.5, .5, .5); sc_ = new('ShaderNodeVectorMath', operation='SCALE'); link(off.outputs[0], sc_.inputs[0]); sc_.inputs['Scale'].default_value = .055; warp = new('ShaderNodeVectorMath', operation='ADD'); link(pos, warp.inputs[0]); link(sc_.outputs[0], warp.inputs[1]); P = warp.outputs[0]
    def noise(scale, detail, dist, vec): n = new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = .62; n.inputs['Distortion'].default_value = dist; link(vec, n.inputs['Vector']); return n.outputs[0]
    def web(scale, wide, vec):                                     # the cell walls of a Voronoi, thinned to threads
        n = new('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); n.inputs['Scale'].default_value = scale; link(vec, n.inputs['Vector']); r = new('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); link(n.outputs['Distance'], r.inputs[0]); r.inputs[1].default_value = 0; r.inputs[2].default_value = wide; r.inputs[3].default_value = 1; r.inputs[4].default_value = 0; return r.outputs[0]
    grain = math_('ADD', math_('MULTIPLY', noise(100, 5, 1.6, P), .55), math_('MULTIPLY', noise(120, 3, 3.0, P), .30))
    threads = math_('MAXIMUM', web(80, .10, P), math_('MULTIPLY', web(118, .12, P), .8)); hair = math_('ADD', math_('MULTIPLY', grain, .62 if not yarn else .40), math_('MULTIPLY', threads, .46 if not yarn else .14)); prev = nm.outputs[0]
    if yarn:
        t_ = new('ShaderNodeTexImage', image=STR, interpolation='Cubic'); link(uv0, t_.inputs[0]); sp = new('ShaderNodeSeparateColor'); link(t_.outputs[0], sp.inputs[0]); f, ply = sp.outputs[0], sp.outputs[1]
        hair = math_('ADD', math_('MULTIPLY', f, .95), math_('MULTIPLY', hair, .45)); rise = math_('ADD', math_('MULTIPLY', ply, c['ply']), math_('MULTIPLY', hair, c['hair']))
    else: rise = math_('MULTIPLY', hair, c['hair'])
    b = new('ShaderNodeBump'); b.inputs['Strength'].default_value = 1; b.inputs['Distance'].default_value = 1; link(rise, b.inputs['Height']); link(prev, b.inputs['Normal']); link(b.outputs[0], bs.inputs['Normal'])
    # (one bump for ply and fibres together; two in a row cost nine times the noise)
    # the same fibres in the colour: a few pale, a few in shadow, and the line where one ply meets the next
    lohi = lambda a, b_, x: (lambda r: (link(x, r.inputs[0]), setattr(r.inputs[1], 'default_value', a), setattr(r.inputs[2], 'default_value', b_), r.outputs[0])[3])(new('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP')); mid = .72 if yarn else .50
    up, dn = lohi(mid, mid + .26, hair), lohi(mid, mid - .28, hair)
    def mixc(kind, fac, a, b_): n = new('ShaderNodeMix', data_type='RGBA', blend_type=kind, clamp_result=True); link(fac, n.inputs['Factor']) if not isinstance(fac, float) else setattr(n.inputs['Factor'], 'default_value', fac); link(a, n.inputs['A']); (link(b_, n.inputs['B']) if not isinstance(b_, tuple) else setattr(n.inputs['B'], 'default_value', b_)); return n.outputs['Result']
    q = mixc('MULTIPLY', math_('MULTIPLY', dn, c['dark']), base.outputs[0], (.42, .36, .36, 1)); q = mixc('SCREEN', math_('MULTIPLY', up, c['pale']), q, (.42, .40, .37, 1))
    if yarn: q = mixc('MULTIPLY', math_('MULTIPLY', lohi(.62, .16, ply), .50), q, (.40, .34, .36, 1))
    em = new('ShaderNodeEmission'); link(q, em.inputs[0]); flat = new('ShaderNodeBsdfDiffuse'); return dict(flat=flat, mat=mat, bs=bs, out=out, em=em, N=N, K=K, occ=occ)
done, shade = {}, {}
def pixels(im): a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(im.size[1], im.size[0], 4)
for name, o in parts.items():
    a_ = np.load(os.path.join(HERE, f'strand-{name.lower()}.npy')).astype(np.float32); STR = picture(f'{name} strand', np.dstack([a_, a_[:, :, :1]])); rigs = [rig(s.material, STR) for s in o.material_slots]; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; o.data.uv_layers.active_index = 0; o.data.uv_layers[0].active_render = True
    def bake(kind, size, space, samples):
        im = bpy.data.images.new(f'{name} {kind}', size, size, float_buffer=kind != 'EMIT'); im.colorspace_settings.name = space; sc.cycles.samples = samples
        for r in rigs: t = r['N'].new('ShaderNodeTexImage'); t.image = im; r['N'].active = t; [setattr(n, 'select', n == t) for n in r['N']]; r['K'].new({'EMIT': r['em'], 'NORMAL': r['bs'], 'AO': r['flat']}[kind].outputs[0], r['out'].inputs['Surface'])
        bpy.ops.object.bake(type=kind, use_clear=True); print('baked', name, kind, round(time.time() - T0), 's', flush=True); return im
    colour = bake('EMIT', S, 'sRGB', 4); normal = bake('NORMAL', S, 'Non-Color', 4)
    sc.world = sc.world or bpy.data.worlds.new('w'); sc.world.light_settings.distance = .30; wide = bake('AO', S // 2, 'Non-Color', 96); sc.world.light_settings.distance = .045; near = bake('AO', S // 2, 'Non-Color', 64)
    old = rigs[0]['occ'].image; old = pixels(old)[:, :, 0]; old = old[::old.shape[0] // (S // 2) or 1, ::old.shape[1] // (S // 2) or 1]; w, n = pixels(wide)[:, :, 0], pixels(near)[:, :, 0]; blur = lambda a: (a + np.roll(a, 1, 0) + np.roll(a, -1, 0) + np.roll(a, 1, 1) + np.roll(a, -1, 1)) / 5
    ao = np.clip(blur(w) * 1.06, 0, 1) ** 1.35 * np.clip(blur(n) * 1.12, 0, 1) ** 1.1 * (.45 + .55 * old); raw_ao = ao; ao = .40 + .60 * np.clip(ao, 0, 1);                                   # at aoIntensity 1.5 the deepest groove keeps a tenth of the light, so it's dark wool and not a black hole
    print(name, 'occlusion: was', old.mean().round(3), 'now', ao.mean().round(3))
    col = pixels(colour).copy(); up2 = np.repeat(np.repeat(ao, 2, 0), 2, 1); depth = np.clip(np.repeat(np.repeat(raw_ao, 2, 0), 2, 1) / .45, 0, 1); shade[name] = raw_ao; col[:, :, :3] *= (.70 + .30 * depth)[:, :, None]                    # the deepest grooves are darker in the cloth too, because occlusion only dims the sky's light, never the key's
    done[name] = [open(save(picture(f'{name} {k}', a, c), os.path.join(TMP, f'{name}-{k}.jpg'), 'JPEG', q), 'rb').read() for k, a, c, q in (('colour', col, True, 90), ('normal', pixels(normal), False, 92), ('occlusion', ao, False, 90))]

# ---------- close-up grain for the viewer: the same yarn tile as a colour overlay
line = np.clip((cord - .16) / .46, 0, 1); g_ = np.clip(.5 + (fib - fib.mean()) * .80 - .06 * (1 - line), 0, 1); save(picture('yarn-grain', 1.055 * g_ ** (1 / 2.4) - .055), 'yarn-grain.jpg', 'JPEG', 90)
# ---------- the fuzz sheet: short curled hairs on nothing. Each hair's strength is hashed, so the outer shell keeps fewer and thinner ones
def fuzz(n=512, count=1500, straight=False):
    a = np.zeros((n, n), np.float32); t = np.linspace(0, 1, 60)
    for _ in range(count):
        x, y = rng.random(2) * n; ang = rng.normal(math.pi / 2, .55) if straight else rng.random() * 6.283; L = rng.uniform(28, 74); k = rng.normal(0, 1.5); th = ang + k * t; px = x + np.cumsum(np.cos(th)) * L / 60; py = y + np.cumsum(np.sin(th)) * L / 60; v = rng.uniform(.45, 1) * np.sin(np.pi * np.clip(t * .94 + .03, 0, 1)) ** .35; w = rng.uniform(.75, 1.25)
        for ox in (0, 1):
            for oy in (0, 1): ix, iy = (np.floor(px) + ox).astype(int), (np.floor(py) + oy).astype(int); d = np.hypot(px - ix, py - iy); np.maximum.at(a, (iy % n, ix % n), v * np.clip(1.25 * w - d, 0, 1))
    return a
sheets = {'yarn': fuzz(straight=True), 'felt': fuzz(count=1300)}

# ---------- put it all back into her own file
raw = open(os.path.join(HERE, SRC), 'rb').read(); nj = struct.unpack('<I', raw[12:16])[0]; G = json.loads(raw[20:20 + nj]); old = raw[28 + nj:]; blob = bytearray(); swap = {}
for im in G['images']: part, kind = im['name'].split(' '); swap[im['bufferView']] = done[part][('colour', 'normal', 'occlusion').index(kind)]
def pad():
    while len(blob) % 4: blob.append(0)
for i, v in enumerate(G['bufferViews']): d = swap.get(i, old[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]); pad(); v['byteOffset'] = len(blob); v['byteLength'] = len(d); blob.extend(d)
def get(i):
    a = G['accessors'][i]; v = G['bufferViews'][a['bufferView']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; dt = np.dtype({5126: '<f4', 5125: '<u4', 5121: 'u1', 5120: 'i1'}[a['componentType']]); st = v.get('byteStride', n * dt.itemsize); return np.lib.stride_tricks.as_strided(np.frombuffer(bytes(blob[v['byteOffset']:v['byteOffset'] + v['byteLength']]), dt), (a['count'], n), (st, dt.itemsize)).copy()
def view(d, **k): pad(); G['bufferViews'].append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(d), **k}); blob.extend(d); return len(G['bufferViews']) - 1
def put(a, typ, comp, **k):
    nz = k.pop('norm', False); mm = k.pop('mm', False); q = {'bufferView': view(a.tobytes(), **k), 'componentType': comp, 'count': len(a), 'type': typ, **({'normalized': True} if nz else {})}
    if mm: q['min'], q['max'] = a.min(0).astype(float).tolist(), a.max(0).astype(float).tolist()
    G['accessors'].append(q); return len(G['accessors']) - 1
G['samplers'].append({'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}); tex = {}
for k, a in sheets.items(): rgba = np.concatenate([np.ones(a.shape + (3,), np.float32), a[:, :, None]], 2); png = open(save(picture('fuzz-' + k, rgba, True), os.path.join(TMP, f'fuzz-{k}.png'), 'PNG'), 'rb').read(); G['images'].append({'name': 'Fuzz ' + k, 'mimeType': 'image/png', 'bufferView': view(png)}); G['textures'].append({'source': len(G['images']) - 1, 'sampler': len(G['samplers']) - 1}); tex[k] = len(G['textures']) - 1
srgb2lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); TILE = .09; X = {}
colours = {n: (lambda a: srgb2lin(a[:, :, :3]))(np.concatenate([pixels(next(i for i in bpy.data.images if i.name.startswith(f'{n} EMIT')))[:, :, :3]], 2)) for n in parts}
shells = [('Fuzz.1', .0055, .30), ('Fuzz.2', .0120, .52)]; prims = {s[0]: [] for s in shells}
for mesh in [m for m in G['meshes'] if m['name'] in parts]:
    for pr in mesh['primitives']:
        mat = G['materials'][pr['material']]; nm = mat['name']
        if nm not in ('Honey yarn', 'Knit', 'Ribbing', 'Skin felt') or (nm == 'Skin felt' and mesh['name'] == 'Body'): continue
        A = {k: get(i) for k, i in pr['attributes'].items()}; I = get(pr['indices']).reshape(-1, 3); p, n = A['POSITION'].astype(float), A['NORMAL'].astype(float) / 127; cen = p[I].mean(1)
        if nm == 'Honey yarn': keep = (np.abs(cen[:, 0]) > .30) & (cen[:, 1] > 1.42)                                                                            # the two buns
        elif nm == 'Skin felt': keep = (((np.abs(cen[:, 0]) - .262) / .125) ** 2 + ((cen[:, 1] - 1.335) / .098) ** 2 < 1) & (cen[:, 2] > .1)                       # her cheeks
        else: keep = np.ones(len(I), bool)
        I = I[keep]; use, inv = np.unique(I, return_inverse=True); I = inv.reshape(-1, 3); p, n = p[use], n[use]; uv = A['TEXCOORD_0'][use]; tone = np.array(mat['pbrMetallicRoughness']['baseColorFactor'][:3]); im = colours[mesh['name']]; c = sum(im[np.clip(((1 - uv[:, 1]) * S + dy).astype(int), 0, S - 1), np.clip((uv[:, 0] * S + dx).astype(int), 0, S - 1)] for dx in (-3, 0, 3) for dy in (-3, 0, 3)) / 9 * tone; c = np.clip(c * 1.10 + (1 - c) * (.05 if nm == 'Skin felt' else .07), 0, 1)
        sh = shade[mesh['name']]; q_ = sh.shape[0]; deep = sh[np.clip(((1 - uv[:, 1]) * q_).astype(int), 0, q_ - 1), np.clip((uv[:, 0] * q_).astype(int), 0, q_ - 1)]; fade = np.clip((deep - .16) / .34, 0, 1) if nm != 'Skin felt' else np.clip(1.25 - (((np.abs(p[:, 0]) - .262) / .125) ** 2 + ((p[:, 1] - 1.335) / .098) ** 2) * 1.2, 0, 1); lift = .55 if nm == 'Skin felt' else 1
        for nm_, up, _ in shells:
            t1 = A['TEXCOORD_1'][use] * (1.0 if nm != 'Skin felt' else 1.6) + (.37 if nm_ == 'Fuzz.2' else 0); at = {'POSITION': put((p + n * up * lift).astype('<f4'), 'VEC3', 5126, target=34962, mm=True), 'NORMAL': put(np.c_[np.round(n * 127), np.zeros(len(n))].astype('i1'), 'VEC3', 5120, target=34962, byteStride=4, norm=True), 'TEXCOORD_0': put(t1.astype('<f4'), 'VEC2', 5126, target=34962), 'COLOR_0': put(np.round(np.c_[c, fade] * 255).astype('u1'), 'VEC4', 5121, target=34962, norm=True), 'JOINTS_0': put(A['JOINTS_0'][use], 'VEC4', 5121, target=34962), 'WEIGHTS_0': put(A['WEIGHTS_0'][use], 'VEC4', 5121, target=34962, norm=True)}
            prims[nm_].append((at, put(I.astype('<u4').reshape(-1, 1), 'SCALAR', 5125, target=34963), 'felt' if nm == 'Skin felt' else 'yarn', nm))
top = next(n for n in G['nodes'] if n.get('name') == 'Mrs. Birdsong')
for nm_, _, cut in shells:
    out = []
    for at, ix, kind, cloth in prims[nm_]: G['materials'].append({'name': f'{nm_} {cloth}', 'pbrMetallicRoughness': {'baseColorTexture': {'index': tex[kind]}, 'metallicFactor': 0, 'roughnessFactor': 1}, 'alphaMode': 'MASK', 'alphaCutoff': cut}); out.append({'attributes': at, 'indices': ix, 'material': len(G['materials']) - 1})
    G['meshes'].append({'name': nm_, 'primitives': out}); G['nodes'].append({'name': nm_, 'mesh': len(G['meshes']) - 1, 'skin': 0}); top['children'].append(len(G['nodes']) - 1)
pad(); G['buffers'][0]['byteLength'] = len(blob); G['asset']['generator'] = 'felt-mrs-birdsong/playcanvas/fiber_pass.py'; js = json.dumps(G, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
open(os.path.join(HERE, OUT), 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob); print('WROTE', OUT, round(len(blob) / 1e6, 1), 'MB', 'maps KB', [len(b) // 1024 for v in done.values() for b in v])
