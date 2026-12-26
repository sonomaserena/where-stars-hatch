import { boundsFor, clipRanges } from './ranges.js';
// Draws the garden's trees and bushes (D-114, D-115) as Serena saw them in the look-dev room. Each kind is one mesh for close by and
// three lighter ones for further off (core/grove.js), shared by every tree of that kind. A tree that steps aside stipples away whole.
// What a surface is made of comes in the colour's fourth number, so bark, felt, wool snow, brass and glass share one cloth.
import { TREES, BUSHES, RADIUS, frameAt } from '../core/world.js';
import { v } from '../core/math.js';
import { NOISE, WRAPPED } from '../look/felt.js';
import { LOOK, finish, SNOW_EDGE } from './meadow.js';

const f = x => x.toFixed(4), EVEN = 0.80, NEAR = { old: [8, 11, 14], tree: [5.6, 8, 11], bush: [3.2, 6.5, 10] }, CLOSEST = 2;     // metres; and how many trees at once get their closest version
const DECLARE = `
uniform float uFuzzTake, uSnow, uMoon, uDusk, uGlow; uniform vec3 uFuzzTint, uBounce;
float dSnow = 0.0, dFuzz = 1.0;
${NOISE}
${SNOW_EDGE}`;
// the kinds are core/grove.js's: 0 wood, 1 felt, 2 snow, 3 stone, 4 brass, 5 glass, 6 ice
const SURFACE = `
void getEmission() {
  dEmission = vec3(0.0); float kind = floor(vVertexColor.a * 255.0 / 32.0); highp vec3 at = vPositionW + 20.0; vec3 up = normalize(vPositionW), own = litArgs_albedo; bool wood = kind < 0.5, felt = kind > 0.5 && kind < 1.5, snow = kind > 1.5 && kind < 2.5;
  dFuzz = felt ? 0.34 : snow ? 0.46 : wood || kind < 3.5 ? 0.12 : 0.0; litArgs_albedo *= ${f(EVEN)};
  float mauve = felt ? smoothstep(0.0, 0.35, (min(own.r, own.b) - own.g) / max(max(own.r, own.b), 0.001)) : 0.0;
  litArgs_albedo = mix(litArgs_albedo, vec3(dot(own, vec3(0.30, 0.55, 0.15))) * ${f(EVEN)}, wood ? 0.09 : felt ? 0.03 + 0.31 * mauve : 0.0) * (1.0 + 0.12 * mauve);      // blue sky makes pinks and purples stronger here than the room's cream light did
  float far = clamp(1.7 - length(fwidth(at)) * 150.0, 0.0, 1.0);                                      // the finest grain is gone before it could shimmer
  if (far > 0.0) {
    if (wood) { highp vec3 q = at - up * dot(at, up) * 0.86; float n = folkNoise(q * 95.0) * 0.6 + folkNoise(q * 41.0 + 3.0) * 0.4 - 0.5; litArgs_albedo *= 1.0 + n * 0.62 * far; }      // painted grain, running up the trunk
    else if (felt || snow) { float n = folkNoise(at * vec3(260.0, 90.0, 170.0)) + folkNoise(at.zxy * vec3(230.0, 80.0, 150.0) + 5.0) - 1.0; litArgs_albedo *= 1.0 + n * (felt ? 0.26 : 0.10) * far; }      // short fibres, lying two ways
  }
  float leafy = felt ? smoothstep(0.0, 0.35, (own.g - max(own.r * 0.86, own.b)) / max(own.g, 0.001)) : 0.0;
  litArgs_albedo *= mix(vec3(1.0), vec3(0.90, 1.06, 1.04), uMoon * leafy) * mix(vec3(1.0), vec3(0.84, 1.10, 1.0), uDusk * leafy);       // as the grass does: green goes to mud under a blue moon and to rust under a red sun
  float take = wood ? 1.0 : felt ? 0.5 : kind > 2.5 && kind < 4.5 ? 0.9 : 0.0;
  if (uSnow * take > 0.0) { float line = mix(1.35, 0.42, uSnow * take); dSnow = snowCover(at, dot(litArgs_worldNormal, up), line); litArgs_albedo = mix(litArgs_albedo, vec3(0.80, 0.83, 0.90) * ${f(EVEN)}, dSnow); }
  dEmission = litArgs_albedo * uBounce;                                                                // light come back off the lawn and the leaves around, as the room's second lamp gives it
  if (kind > 3.5 && kind < 4.5) litArgs_gloss = 0.55;
  if (kind > 5.5) { litArgs_gloss = 0.86; dEmission += vec3(0.05, 0.07, 0.11) * (1.0 - 0.6 * uMoon); }
  if (kind > 4.5 && kind < 5.5) dEmission = own * vec3(1.0, 0.80, 0.50) * uGlow;
}`;

// land: the layer it's all drawn in. shade: one the camera doesn't draw but the sun does. Every tree has its lightest shape there, to throw a shadow with
export function groveStudio(app, camera, pc, land, shade, lightDetail) {
  const { StandardMaterial, Entity, Mesh, MeshInstance, ShaderChunks, SHADERLANGUAGE_GLSL, CULLFACE_NONE, PRIMITIVE_TRIANGLES, DITHER_BAYER8, Color, Quat } = pc, device = app.graphicsDevice, stock = ShaderChunks.get(device, SHADERLANGUAGE_GLSL).get('combinePS');
  const cloth = dither => {
    const m = new StandardMaterial(), own = m.getShaderChunks(SHADERLANGUAGE_GLSL); m.name = dither ? 'grove, stepping aside' : 'grove'; m.diffuse = new Color(1, 1, 1); m.diffuseVertexColor = true; m.vertexColorGamma = true; m.useMetalness = true; m.metalness = 0; m.gloss = 0.06; m.cull = CULLFACE_NONE; if (dither) m.opacityDither = DITHER_BAYER8;
    for (const [k, code] of Object.entries({ litUserDeclarationPS: DECLARE, emissivePS: SURFACE, lightDiffuseLambertPS: WRAPPED, combinePS: stock.replace('vec3 combineColor', finish('dFuzz')).replace('return ret;', 'return folkFinish(ret);') })) own.set(k, code);
    m.shaderChunksVersion = '2.24'; for (const [k, x] of Object.entries({ uFuzzTake: LOOK.fuzz, uSnow: 0, uMoon: 0, uDusk: 0, uGlow: 0.2, uBounce: [0, 0, 0], uFuzzTint: [0.95, 0.90, 0.78] })) m.setParameter(k, x); m.update(); return m;
  };
  const solid = cloth(false), thin = cloth(true), both = [solid, thin];
  let builtAt = -Infinity, builtWhat = '';
  const meshOf = d => { const m = new Mesh(device); m.setPositions(d.positions); m.setNormals(d.normals); m.setColors32(d.colors); m.setIndices(d.indices); m.update(PRIMITIVE_TRIANGLES);
    if (d.indices.length >= 9000) m.ranges = boundsFor(d.positions, d.indices);
    return m; };
  let pack = null, plants = [], shapes = {}, wanted = [], halo = null, cozy = true, glow = 0.2, frames = 0, last = null; const q = new Quat();
  // a kind's close shape is put together the first time you come near one, one a frame, and the light one is drawn until then
  const shape = (id, far, lights) => { const key = id + far + (lights ? 'L' : ''); if (!(key in shapes)) { const d = lights ? pack.lights(id) : pack.grow(id, far); shapes[key] = d && meshOf(d); if (d) shapes[key].count = d.indices.length / 3; } return shapes[key]; };
  const piece = (mesh, parent, mat = solid, layer = null) => { const e = new Entity(), mi = new MeshInstance(mesh, mat);
    if (!layer && mesh.ranges) clipRanges(mi, camera, mesh.ranges);
    e.addComponent('render', { meshInstances: [mi], castShadows: !!layer, receiveShadows: !layer, layers: [(layer || land).id] }); parent.addChild(e); return mi; };
  function basis(fr) { const [r, u, w] = [fr.r, fr.u, fr.f], t = r[0] + u[1] + w[2]; if (t > 0) { const s = 0.5 / Math.sqrt(t + 1); return new Quat((u[2] - w[1]) * s, (w[0] - r[2]) * s, (r[1] - u[0]) * s, 0.25 / s); } const k = r[0] > u[1] && r[0] > w[2] ? 0 : u[1] > w[2] ? 1 : 2, M = [r, u, w], i = k, j = (k + 1) % 3, l = (k + 2) % 3, s = 2 * Math.sqrt(1 + M[i][i] - M[j][j] - M[l][l]), o = [0, 0, 0]; o[i] = 0.25 * s; o[j] = (M[i][j] + M[j][i]) / s; o[l] = (M[i][l] + M[l][i]) / s; return new Quat(o[0], o[1], o[2], (M[j][l] - M[l][j]) / s); }
  // how far over the horizon a thing this tall can stand and still show its top
  const rim = (eye, tall) => Math.cos(Math.min(Math.PI, Math.acos(Math.min(1, RADIUS / Math.max(RADIUS + 0.01, eye))) + Math.acos(RADIUS / (RADIUS + tall)) + 0.04));
  function look(force = false) {
    if (!pack) return; const c = camera.getPosition(), eye = [c.x, c.y, c.z], high = v.len(eye), up = v.norm(eye), turn = camera.getRotation(); frames++;
    // both cloths are made ready while the garden opens, so the first tree to step aside doesn't stop the picture
    if (frames === 2) for (const p of plants) if (p.tree) fade(p, 0.999); if (frames === 3) for (const p of plants) if (p.tree) fade(p, 1);
    if (frames > 3 && wanted.length) { const [kind, k] = wanted.shift().split('|'); shape(kind, +k); builtAt = performance.now(); builtWhat = kind + ' level ' + k; for (const o of plants) if (o.kind === kind && !o.lods[k]) { o.lods[k] = piece(shape(kind, +k), o.body); o.lods[k].visible = false; fade(o, o.k); } force = true; }
    if (force || frames < 5 || !last || Math.hypot(eye[0] - last[0], eye[1] - last[1], eye[2] - last[2]) > 0.04) { last = eye;
      const near = []; for (const p of plants) { p.seen = p.k > 0 && v.dot(p.n, up) > rim(high, p.high); p.far = v.len(v.sub(p.at, eye)); const [a, b, c] = NEAR[p.kind === 'nightcap' ? 'old' : p.tree ? 'tree' : 'bush'], slack = k => (p.level <= k ? 1.07 : 1) * (lightDetail && p.kind !== 'nightcap' ? 0.8 : 1); p.want = p.far < a * slack(0) ? 0 : p.far < b * slack(1) ? 1 : p.far < c * slack(2) ? 2 : 3; if (p.seen && p.tree && p.want === 0) near.push(p); }
      near.sort((p, q) => p.far - q.far).slice(CLOSEST).forEach(p => { p.want = 1; });
      for (const p of plants) {
        if (p.seen) { const key = p.kind + '|' + p.want; if (!p.lods[p.want] && !wanted.includes(key)) wanted.push(key); p.level = p.lods[p.want] ? p.want : p.want < 2 && p.lods[1] ? 1 : 2; }
        p.lods.forEach((mi, k) => { if (mi) mi.visible = p.seen && k === p.level; }); if (p.lamps) p.lamps.enabled = p.seen && cozy;
      } }
    if (cozy) for (const p of plants) if (p.lamps?.enabled) for (const h of p.halos) { h.setRotation(turn); h.rotateLocal(90, 0, 0); }
  }
  function fade(p, k) { p.k = k; const mat = k < 1 ? thin : solid; for (const mi of [...p.lods, p.lit]) if (mi) { mi.material = mat; mi.setParameter('material_opacity', k); } if (p.halos) for (const h of p.halos) h.enabled = k > 0.5; }
  return {
    // call after buildDecor. haloOf makes one soft round glow
    plant(opened, haloOf) {
      pack = opened; for (const m of both) m.setParameter('uSnow', pack.season === 'winter' ? 0.95 : 0);
      for (const [list, isTree] of [[TREES, true], [BUSHES, false]]) for (const t of list) {
        const fr = frameAt(t.n, t.turn), pivot = new Entity(t.kind), body = new Entity('body'); pivot.setPosition(...fr.o); body.setLocalRotation(basis(fr)); body.setLocalScale(t.high, t.high, t.high); pivot.addChild(body); app.root.addChild(pivot);
        const p = { kind: t.kind, tree: isTree, n: t.n, at: fr.o, high: t.high, pivot, body, k: 1, level: 2, lods: [null, null, piece(shape(t.kind, 2), body), null], cast: piece(shape(t.kind, 3), body, solid, shade) }; plants.push(p);
        if (t.lit && pack.lamps(t.kind).length) { p.lamps = new Entity('lamps'); body.addChild(p.lamps); p.lit = piece(shape(t.kind, 0, true), p.lamps); halo ||= haloOf(); p.halos = pack.lamps(t.kind).map(([x, y, z, s]) => { const h = new Entity('halo'); h.addComponent('render', { meshInstances: [new MeshInstance(halo.mesh, halo.material)], castShadows: false, receiveShadows: false }); h.setLocalPosition(x, y, z); h.setLocalScale(s * 1.7, 1, s * 1.7); p.lamps.addChild(h); return h; }); }
      }
      this.light({ glow }); look(true);
    },
    recentBuild: since => builtAt >= since ? builtWhat : null,
    look, get planted() { return !!pack; },
    fade(i, k) { if (plants[i]) { fade(plants[i], k); last = null; } },
    turn(i, r) { plants[i]?.pivot.setRotation(q.set(r[0], r[1], r[2], r[3])); },
    lanterns(on) { cozy = on; last = null; },
    // blue: how moonlit it is, red: how low the sun is, as the grass reckons them. glow: how bright lamps are, more toward night
    light({ moon = 0, dusk = 0, glow: g = glow, bounce = null }) { glow = g; for (const m of both) { if (bounce) m.setParameter('uBounce', bounce); m.setParameter('uMoon', moon); m.setParameter('uDusk', dusk); m.setParameter('uGlow', 0.25 + 1.5 * g); } if (halo) { halo.material.emissiveIntensity = 0.12 + 0.42 * g; halo.material.update(); } },
    get triangles() { return plants.reduce((n, p) => n + p.lods.reduce((m, mi) => m + (mi?.visible && mi.visibleThisFrame ? (mi.drawnTriangles ?? mi.mesh.count) : 0), 0), 0); },
  };
}
