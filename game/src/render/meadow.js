import { boundsFor, clipRanges, sameView } from './ranges.js';
// Draws the ground, grass, moss and daisies (D-112) in the felt Serena approved in the look-dev room (D-111). The numbers for the
// look are the room's own, read from the same files (look/felt.js, and MAT_MOSS_TERRAIN in look/textileRegistry.js). Only what's set
// here is the garden's, for its own light. The planet is round, so "up" is away from its middle, and the ground's bumps are laid from three sides.
import { inSight, share, PATCHES, NEAR, nearCapacity } from '../core/meadow.js';
import { LOOK as FELT, NOISE, WRAPPED } from '../look/felt.js';
import { TEXTILES } from '../look/textileRegistry.js';

const f = x => x.toFixed(4), lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const MOSS = TEXTILES.MAT_MOSS_TERRAIN;
export const LOOK = { ...FELT, mottle: MOSS.mottle, bump: MOSS.bump, fuzzTint: '#d9dcae', tile: 1.2, even: 0.74 };
// from the room, each multiplied into the summer colour. In winter the grass has dried to straw, as on G01
export const YEAR = { spring: { ground: [1.02, 1.16, 0.82] }, summer: { ground: [1, 1, 1] }, autumn: { ground: [1.55, 0.92, 0.50] }, winter: { ground: [0.90, 0.96, 1.0], leaf: [1.75, 1.12, 1.15], snow: 0.85 } };

// folkNoise stays in [0, 1], so the edge can only shift the snow
// line by 0.275. Outside that band smoothstep is already at an endpoint.
export const SNOW_EDGE = `
float snowCover(highp vec3 at, float flatness, float line) {
  if (flatness < line - 0.28) return 0.0;
  if (flatness > line + 0.50) return 1.0;
  float edge = folkNoise(at * 5.0) * 0.6 + folkNoise(at * 17.0) * 0.4;
  return smoothstep(line, line + 0.22, flatness + (edge - 0.5) * 0.55);
}`;
const DECLARE = `
uniform float uFuzzTake, uSnow, uSnowTake, uSeasonTake, uGround, uReady, uMoon, uDusk; uniform vec3 uSeason, uFuzzTint; uniform sampler2D uMoss;
float dSnow = 0.0;
${NOISE}
${SNOW_EDGE}`;
// the last thing the engine works out before the light, so colour and surface are both in hand. The path is kept in the ground's vertex alpha: 1 is path
const SURFACE = `
void getEmission() {
  dEmission = vec3(0.0); highp vec3 at = vPositionW + 20.0; vec3 up = normalize(vPositionW); float path = uGround * (1.0 - vVertexColor.a);
  float drift = folkNoise(at * 0.9) * 0.6 + folkNoise(at * 2.7 + 7.0) * 0.4;                       // slow drifts of warm and cool moss, as wide as a stride
  litArgs_albedo *= ${f(LOOK.even)} * mix(vec3(1.0), mix(vec3(0.76, 0.93, 0.98), vec3(1.20, 1.07, 0.78), smoothstep(0.28, 0.72, drift)), ${f(LOOK.mottle)} * (1.0 - path * 0.75));
  litArgs_albedo = mix(litArgs_albedo, litArgs_albedo * uSeason, uSeasonTake * (1.0 - path));
  litArgs_albedo *= mix(vec3(1.0), vec3(0.72, 1.22, 1.32), uMoon * (1.0 - path * 0.5)) * mix(vec3(1.0), vec3(0.78, 1.17, 1.0), uDusk * (1.0 - path));   // olive goes to mud under a blue moon and to rust under a red sun, so it leans green
  if (uGround * uReady > 0.0) {
    vec3 w = pow(abs(up), vec3(4.0)); w /= w.x + w.y + w.z; highp vec3 q = vPositionW * ${f(LOOK.tile)};
    vec2 a = texture2D(uMoss, q.zy).xy * 2.0 - 1.0, b = texture2D(uMoss, q.xz).xy * 2.0 - 1.0, c = texture2D(uMoss, q.xy).xy * 2.0 - 1.0;
    vec3 bump = vec3(0.0, a.y, a.x) * w.x + vec3(b.x, 0.0, b.y) * w.y + vec3(c.x, c.y, 0.0) * w.z;
    litArgs_worldNormal = normalize(litArgs_worldNormal + (bump - up * dot(bump, up)) * ${f(LOOK.bump)} * uReady * mix(1.0, 0.55, path));
  }
  litArgs_albedo = mix(litArgs_albedo, vec3(dot(litArgs_albedo, vec3(0.3, 0.6, 0.1))) * vec3(0.98, 0.95, 0.95), 0.55 * path * uSnow);   // a frozen path has lost its yellow
  if (uSnow * uSnowTake > 0.0) {                                                                    // settles on what faces up, with a wandering edge, and thinly where people walk, so the way still shows (D-129)
    float flat_ = dot(litArgs_worldNormal, up), line = mix(1.35, 0.42, uSnow * uSnowTake * (1.0 - path * 0.5));
    dSnow = snowCover(at, flat_, line); litArgs_albedo = mix(litArgs_albedo, vec3(0.80, 0.83, 0.90) * ${f(LOOK.even)}, dSnow);
  }
}`;
// shade leans warm without getting darker, then the loose fibres at the edge catch whatever light there is
export const finish = (take = '1.0') => `
vec3 folkFinish(vec3 color) {
  const vec3 L = vec3(0.2126, 0.7152, 0.0722), T = vec3(${lin(LOOK.shadowTint).map(f)}); float light = dot(dDiffuseLight, L), shade = smoothstep(0.02, 0.15, light) * (1.0 - smoothstep(0.15, 1.1, light));
  color = mix(color, T / dot(T, L) * dot(color, L), ${f(LOOK.shadowBlend)} * shade * (1.0 - dSnow) * (1.0 - max(uMoon, uDusk)));
  float rim = pow(1.0 - clamp(dot(litArgs_worldNormal, dViewDirW), 0.0, 1.0), ${f(LOOK.fuzzPower)});
  return color + uFuzzTint * dDiffuseLight * rim * uFuzzTake * ${take} * (1.0 - dSnow) * 0.35;
}
vec3 combineColor`;

export function meadowStudio(app, camera, pc, layer) {
  const { StandardMaterial, Color, Entity, Mesh, MeshInstance, ShaderChunks, VertexBuffer, VertexFormat, SHADERLANGUAGE_GLSL, CULLFACE_NONE, BUFFER_DYNAMIC, PRIMITIVE_TRIANGLES } = pc;
  const device = app.graphicsDevice, stock = ShaderChunks.get(device, SHADERLANGUAGE_GLSL).get('combinePS'), made = [];
  if (!stock.includes('vec3 combineColor')) throw new Error('PlayCanvas changed how it mixes a colour');
  function material(name, { color = '#ffffff', ground = 0, fuzz = 0.35, snow = 0.55, season = 1 }) {
    const m = new StandardMaterial(), own = m.getShaderChunks(SHADERLANGUAGE_GLSL);
    m.name = name; m.diffuse = new Color(...[1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16) / 255)); m.diffuseVertexColor = true; m.vertexColorGamma = false; m.useMetalness = true; m.metalness = 0; m.gloss = 0.05;
    if (!ground) m.cull = CULLFACE_NONE;                       // both faces keep the blade's own upward light: turning it over for the back made half the grass black
    for (const [k, code] of Object.entries({ litUserDeclarationPS: DECLARE, emissivePS: SURFACE, lightDiffuseLambertPS: WRAPPED, combinePS: stock.replace('vec3 combineColor', finish()).replace('return ret;', 'return folkFinish(ret);') })) own.set(k, code);
    m.shaderChunksVersion = '2.24';
    for (const [k, x] of Object.entries({ uFuzzTake: LOOK.fuzz * fuzz, uSnowTake: snow, uSeasonTake: season, uGround: ground, uReady: 0, uMoon: 0, uDusk: 0, uSnow: 0, uSeason: [1, 1, 1], uFuzzTint: lin(LOOK.fuzzTint) })) m.setParameter(k, x);
    m.setParameter('uMoss', blank()); m.update(); made.push(m); return m;
  }
  let none; const blank = () => none ??= (() => { const t = new pc.Texture(device, { name: 'no moss yet', width: 1, height: 1, mipmaps: false }); t.lock().set([128, 128, 255, 255]); t.unlock(); return t; })();
  const meshOf = d => { const m = new Mesh(device); m.setPositions(d.positions); m.setNormals(d.normals); m.setColors(d.colors, 4); m.setIndices(d.indices); m.update(PRIMITIVE_TRIANGLES); return m; };
  function put(name, instances) { const e = new Entity(name); e.addComponent('render', { meshInstances: instances, castShadows: false, receiveShadows: true, layers: [layer.id] }); app.root.addChild(e); return e; }

  let straw = false, land = null, kinds = [], seen = new Uint8Array(PATCHES), was = new Uint8Array(PATCHES).fill(9), last = null;
  // is a ball of this size, here, inside the picture? Worked out from where the camera is now, not where it was last frame
  let view = null;
  function look() {
    const c = camera.camera, t = Math.tan(c.fov * Math.PI / 360), aspect = c.aspectRatio, up = c.horizontalFov ? t / aspect : t, v3 = v => [v.x, v.y, v.z];
    view = { eye: v3(camera.getPosition()), f: v3(camera.forward), r: v3(camera.right), u: v3(camera.up), across: up * aspect, up };
  }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function ahead(p, size) { const d = p.map((x, i) => x - view.eye[i]), z = dot(d, view.f); return z > -size && Math.abs(dot(d, view.r)) - z * view.across < size * Math.hypot(1, view.across) && Math.abs(dot(d, view.u)) - z * view.up < size * Math.hypot(1, view.up); }
  return {
    ground(d, season) { land = material('ground', { ground: 1, fuzz: 1, snow: 1 }); const mi = new MeshInstance(meshOf(d), land);
      clipRanges(mi, camera, boundsFor(d.positions, d.indices, 128), true);
      this.earth = put('ground', [mi]); this.season(season); },
    // the bumps arrive after the garden opens, and ease in
    bumps(texture) { if (!land) return; land.setParameter('uMoss', texture); let k = 0; const grow = dt => { k = Math.min(1, k + dt * 1.5); land.setParameter('uReady', k); if (k >= 1) app.off('update', grow); }; app.on('update', grow); },
    plant(list, season) {
      kinds = list.map(k => {
        const mat = material(k.name, { color: k.color, snow: k.leafy ? 0.55 : 0.3, season: k.leafy ? 1 : 0 }), most = k.spots.length / 16, format = VertexFormat.getDefaultInstancingFormat(device);
        const part = (shape, capacity) => {
          const mi = new MeshInstance(meshOf(shape), mat);
          const buffer = new VertexBuffer(device, format, Math.max(1, capacity), { usage: BUFFER_DYNAMIC });
          const room = new Float32Array(buffer.lock()), ids = new Uint32Array(capacity), previous = new Uint32Array(capacity);
          mi.setInstancing(buffer, true); mi.instancingCount = 0; mi.visible = false;
          // Each spot is a rotation and a uniform scale. Enclose every
          // vertex of a tuft, including bent tips, in a sphere at its root.
          let radius = 0;
          for (let i = 0; i < shape.positions.length; i += 3) radius = Math.max(radius, Math.hypot(shape.positions[i], shape.positions[i+1], shape.positions[i+2]));
          const radii = new Float32Array(most), spots = k.spots;
          const unchanged = sameView();
          const batch = { mi, ids, revision: 0, n: 0, size: shape.indices.length / 3 };
          mi.isVisibleFunc = cam => {
            const planes = cam.frustum.planeData;
            if (unchanged(planes, batch.revision)) return mi.instancingCount > 0;
            let n = 0, changed = false;
            tuft: for (let i = 0; i < batch.n; i++) {
              const id = ids[i], at = id * 16;
              const r = radii[id] ||= radius * Math.hypot(spots[at], spots[at+1], spots[at+2]) + 0.005;
              for (let j = 0; j < 24; j += 4) {
                if (planes[j]*spots[at+12] + planes[j+1]*spots[at+13] + planes[j+2]*spots[at+14] + planes[j+3] < -r) continue tuft;
              }
              if (previous[n] !== id || n >= mi.instancingCount) {
                previous[n] = id; room.set(spots.subarray(at, at+16), n*16); changed = true;
              }
              n++;
            }
            mi.instancingCount = n;
            if (changed) buffer.unlock(0, n * 64);
            return n > 0;
          };
          return batch;
        };
        // A shared shape (daisies) also serves the far patches.
        const split = k.far !== k.near;
        const near = part(k.near, split ? nearCapacity(k.from) : most), far = split ? part(k.far, most) : null;
        put(k.name, far ? [near.mi, far.mi] : [near.mi]); return { ...k, near, far };
      });
      this.season(season); last = null;
    },
    season(name) { const s = YEAR[name] || YEAR.summer; straw = !!s.leaf; for (const m of made) { m.setParameter('uSeason', m === land ? s.ground : s.leaf || s.ground); m.setParameter('uSnow', s.snow || 0); } },
    // how blue the light is, 1 under the moon, and how red, 1 with the sun almost down. Both are 0 in the afternoon
    light({ color: [r, g, b] }) { const to = x => Math.min(1, Math.max(0, x)), moon = to((1 - r / Math.max(1e-4, b)) / 0.4), dusk = to((1 - g / Math.max(1e-4, r) - 0.18) / 0.2); for (const m of made) { const k = straw && m !== land ? 0.2 : 1; m.setParameter('uMoon', moon * k); m.setParameter('uDusk', dusk * k); } return { moon, dusk }; },
    // once a frame, after the camera has moved. Hands the phone only the patches it can see, and only when those change
    look() {
      if (!kinds.length) return;
      look(); const { eye, f: way } = view; if (last && Math.hypot(...eye.map((x, i) => x - last.eye[i])) < 0.1 && dot(way, last.f) > 0.9995 && view.across === last.across) return;
      last = view; inSight(eye, ahead, seen, NEAR); if (seen.every((x, i) => x === was[i])) return; was.set(seen);
      for (const k of kinds) for (const [part, want] of [[k.near, 2], [k.far, 1]]) {
        if (!part) continue; let n = 0;
        for (let i = 0; i < PATCHES; i++) if (seen[i] && ((seen[i] === 2 ? 2 : 1) === want || !k.far)) { const from = k.from[i], to = from + share(k, i, seen[i]); for (let id = from; id < to; id++) part.ids[n++] = id; }
        part.revision++; part.n = n; part.mi.visible = n > 0;
      }
    },
    get triangles() {
      const count = p => p?.mi.visibleThisFrame ? p.mi.instancingCount * p.size : 0;
      return kinds.reduce((total, k) => total + count(k.near) + count(k.far), 0);
    },
  };
}
