// The approved cloths (src/look/), brought into the garden (D-126): fetched when something first wears them, lit by the garden's own sun, and
// by the storybook light's two-coloured fill, cool from above and warm from below, turned down as the evening goes on. The player's doll is dressed here.
import { createFelt } from '../look/felt.js';
import { storybookRig, hemisphere, RIG, INDOORS } from '../look/storybookRig.js';
import { TEXTILES, TEX_SNOW_OVERLAY, SKIN_TONES, filesOf, assetOf } from '../look/textileRegistry.js';
import { woolTile } from './felt.js';

const ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// what each season does to the cloths that take snow or a tint, as in the look-dev room
const SEASONS = { spring: { season: [1.02, 1.16, 0.82], snow: 0 }, summer: { season: [1, 1, 1], snow: 0 }, autumn: { season: [1.55, 0.92, 0.50], snow: 0 }, winter: { season: [0.90, 0.96, 1.0], snow: 0.85 } };
/** Pale tones lose their red in the storybook light and come out grey-beige, so they're dyed a little warmer, to land on the peach on CH-10. The garden
 *  turns them yellower than the look-dev room does, so it takes more green out than the room, and less blue. */
export const warmed = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), t = Math.min(1, Math.max(0, (r - 185) / 38)); return '#' + [r, g * (1 - 0.105 * t), b * (1 - 0.05 * t)].map(x => Math.round(x).toString(16).padStart(2, '0')).join(''); };
export const DEEP = SKIN_TONES.at(-1)[1];      // the doll's own tone, until players choose theirs (build plan 2.3)

// The evening's light on the doll (D-137, always there since D-138): a soft warm one from where the camera is, when deep felt would sink into the dark.
// EDGE is the thin one from behind, along hair and shoulders, since that's the side of them you mostly see: sun by day, moon by night, the fire indoors
export const FACE_LIGHT = { color: [1.0, 0.90, 0.84], dusk: 0.30, night: 0.32, indoors: 0.18 };
export const EDGE = { day: [0.09, 0.075, 0.05], dusk: [0.20, 0.13, 0.12], night: [0.11, 0.12, 0.20], indoors: [[0.05, 0.04, 0.03], [0.15, 0.08, 0.05]] };
const blend = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const FRONT = hemisphere(true, true);

// fetchFile(key): one of the hosted game's files, as bytes
export function clothStudio(app, camera, pc, sun, fetchFile, compact) {
  const felt = createFelt(pc, app, { round: true }), rig = storybookRig(pc, app, camera, { sun }), maps = {}, coming = {}; let flat = null, dolls = [], late = 0, lit = -1, edge = EDGE.day, hair = null, bare = false, basics = null, season = 'summer', wet = 0;
  async function picture(key, type = 'image/jpeg', wrap = true) {
    const blob = new Blob([await fetchFile(key)], { type });
    const small = await compact?.(key, blob);
    if (small) {
      small.addressU = small.addressV = wrap ? pc.ADDRESS_REPEAT : pc.ADDRESS_CLAMP_TO_EDGE;
      small.anisotropy = 4;
      return small;
    }
    const url = URL.createObjectURL(blob), asset = new pc.Asset(key, 'texture', { url, filename: key + (type === 'image/png' ? '.png' : '.jpg') }); app.assets.add(asset);
    await new Promise((ok, no) => { asset.ready(ok); asset.on('error', no); app.assets.load(asset); }); URL.revokeObjectURL(url);
    const t = asset.resource; t.addressU = t.addressV = wrap ? pc.ADDRESS_REPEAT : pc.ADDRESS_CLAMP_TO_EDGE; t.anisotropy = 4; return t;
  }
  const map = file => coming[file] ||= picture(assetOf(file)).then(t => maps[file] = t).catch(e => { delete coming[file]; throw e; });
  // the snow and the tile of matted wool, which every cloth reads
  const start = () => basics ||= Promise.all([map(TEX_SNOW_OVERLAY.normal), map(TEX_SNOW_OVERLAY.roughness)]).then(([n, r]) => { felt.snowMaps(n, r); felt.wool(new pc.Texture(app.graphicsDevice, { name: 'matted wool', width: 1024, height: 1024, format: pc.PIXELFORMAT_RGBA8, mipmaps: true, addressU: pc.ADDRESS_REPEAT, addressV: pc.ADDRESS_REPEAT, anisotropy: 4, levels: [woolTile(1024)] })); }).catch(e => { basics = null; throw e; });
  const set = () => felt.set(bare ? { season: [1, 1, 1], snow: 0, wet: 0 } : { ...SEASONS[season], wet });
  const faces = () => { const k = late + edge[2]; if (Math.abs(k - lit) < 0.001) return; lit = k; for (const m of dolls) { m.setParameter('uFaceLight', FACE_LIGHT.color.map(x => x * late)); m.setParameter('uEdgeLight', edge); } };
  const round = () => { if (!hair) return; const c = hair.aabb.center; hair.material.setParameter('uEdgeRound', [c.x, c.y, c.z, 0.88]); };
  return {
    /** Fetch what these cloths are made of. */
    need: ids => Promise.all([start(), ...new Set(ids.flatMap(id => filesOf(TEXTILES[id])).map(map))]),
    make: (id, o) => felt.make(id, { maps, ...o }), applyTint: felt.applyTint, picture,
    season(s) { season = SEASONS[s] ? s : 'summer'; set(); }, wet(k) { if (k !== wet) { wet = k; set(); } },
    /** The fill for this moment. glow is how bright the garden's lamps are, which says how late it is: 0.25 in the afternoon, 1 at dusk, 1.15 and up at night */
    light(glow) { const dusk = ease(0.3, 1, glow), night = ease(1, 1.18, glow); night > 0 ? rig.fill(RIG.dusk, RIG.night, night, 0.95 - 0.17 * night) : rig.fill(RIG, RIG.dusk, dusk, 1 - 0.05 * dusk); late = dusk * FACE_LIGHT.dusk + night * (FACE_LIGHT.night - FACE_LIGHT.dusk); edge = blend(blend(EDGE.day, EDGE.dusk, dusk), EDGE.night, night); rig.hearth([0, 0, 0], 0); faces(); round(); },
    /** The view from far away (faraway.js): the same cloths where up is up, and no season or rain on any of them while it's open. */
    flat() { if (!flat) { flat = createFelt(pc, app, { flat: true }); set(); } return (id, o) => flat.make(id, { maps, ...o }); }, plain(on) { bare = on; set(); },
    /** The rooms' own fill (D-134): evening is 0 by day and 1 at dusk */
    indoors(evening = 0, fire = [0, 0, 0]) { rig.fill(INDOORS.day, INDOORS.evening, evening, 1); rig.hearth(fire, 0.35 + 0.65 * evening); edge = blend(...EDGE.indoors, evening); late = evening * FACE_LIGHT.indoors; faces(); round(); },
    /** The player's doll in the cloths Serena approved (D-111). Body, bones and movements stay as they are. Hands back a way to dye the skin. */
    async dress(doll, tone = DEEP) {
      const [, face] = await Promise.all([this.need(['MAT_FELT_BODY', 'MAT_KNIT_CHUNK', 'MAT_YARN_BRAID', 'MAT_FABRIC_WOVEN']), picture('doll-face', 'image/png', false)]), worn = new Map(); let skin = null;
      const cloth = { 'Deep skin': m => skin = this.make('MAT_FELT_BODY', { paint: { ...m, map: face, face: true } }), 'Coiled hair': () => this.make('MAT_YARN_BRAID', { vertexColor: true, snow: 0 }), 'Knit sweater': m => this.make('MAT_KNIT_CHUNK', { paint: m }), 'Corduroy trousers': m => this.make('MAT_FABRIC_WOVEN', { paint: m }) };
      for (const r of doll.findComponents('render')) for (const mi of r.meshInstances) { const old = mi.material, kind = Object.keys(cloth).find(k => old.name.includes(k)); if (!kind) continue; if (!worn.has(old)) worn.set(old, cloth[kind]({ map: old.diffuseMap, tiling: old.diffuseMapTiling, offset: old.diffuseMapOffset })); mi.material = worn.get(old); if (kind === 'Coiled hair') hair = mi; }
      if (!skin) throw new Error('the doll has no skin to dye'); for (const m of worn.values()) { m.getShaderChunks(pc.SHADERLANGUAGE_GLSL).set('ambientPS', FRONT); m.setParameter('uFaceLight', [0, 0, 0]); m.setParameter('uEdgeLight', [0, 0, 0]); m.setParameter('uEdgeRound', [0, 0, 0, 0]); m.update(); dolls.push(m); } lit = -1; const setDollSkinTone = hex => felt.applyTint(skin, warmed(hex)); setDollSkinTone(tone); return setDollSkinTone;
    },
  };
}
