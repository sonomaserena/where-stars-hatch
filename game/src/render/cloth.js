// The approved cloths (src/look/), brought into the garden (D-126): fetched when something first wears them, lit by the garden's own sun, and
// by the storybook light's two-coloured fill, cool from above and warm from below, turned down as the evening goes on.
import { createFelt } from '../look/felt.js';
import { storybookRig, RIG, INDOORS } from '../look/storybookRig.js';
import { TEXTILES, TEX_SNOW_OVERLAY, filesOf, assetOf } from '../look/textileRegistry.js';
import { woolTile } from './felt.js';

const ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// what each season does to the cloths that take snow or a tint, as in the look-dev room
const SEASONS = { spring: { season: [1.02, 1.16, 0.82], snow: 0 }, summer: { season: [1, 1, 1], snow: 0 }, autumn: { season: [1.55, 0.92, 0.50], snow: 0 }, winter: { season: [0.90, 0.96, 1.0], snow: 0.85 } };
// fetchFile(key): one of the hosted game's files, as bytes
export function clothStudio(app, camera, pc, sun, fetchFile, compact) {
  const felt = createFelt(pc, app, { round: true }), rig = storybookRig(pc, app, camera, { sun }), maps = {}, coming = {}; let flat = null, bare = false, basics = null, season = 'summer', wet = 0;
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
  return {
    /** Fetch what these cloths are made of. */
    need: ids => Promise.all([start(), ...new Set(ids.flatMap(id => filesOf(TEXTILES[id])).map(map))]),
    make: (id, o) => felt.make(id, { maps, ...o }), applyTint: felt.applyTint, picture,
    season(s) { season = SEASONS[s] ? s : 'summer'; set(); }, wet(k) { if (k !== wet) { wet = k; set(); } },
    /** The fill for this moment. glow is how bright the garden's lamps are, which says how late it is: 0.25 in the afternoon, 1 at dusk, 1.15 and up at night */
    light(glow) { const dusk = ease(0.3, 1, glow), night = ease(1, 1.18, glow); night > 0 ? rig.fill(RIG.dusk, RIG.night, night, 0.95 - 0.17 * night) : rig.fill(RIG, RIG.dusk, dusk, 1 - 0.05 * dusk); rig.hearth([0, 0, 0], 0); },
    /** The view from far away (faraway.js): the same cloths where up is up, and no season or rain on any of them while it's open. */
    flat() { if (!flat) { flat = createFelt(pc, app, { flat: true }); set(); } return (id, o) => flat.make(id, { maps, ...o }); }, plain(on) { bare = on; set(); },
    /** The rooms' own fill (D-134): evening is 0 by day and 1 at dusk */
    indoors(evening = 0, fire = [0, 0, 0]) { rig.fill(INDOORS.day, INDOORS.evening, evening, 1); rig.hearth(fire, 0.35 + 0.65 * evening); },
  };
}
