// The player's clothes (CH-12 and CH-15, build plan 2.19): one whole outfit taken off and another put on while she moves. An outfit is a small
// model of its own, from experiments/player-outfits. It brings a skeleton only so the two can be compared. What's worn follows the bones she already has.
// The lavender jumper and brown trousers are part of her body. They're hidden while something else is worn, never changed, so they always come back.
import { redye, unpack } from './felt-skin.js';
import { PROJECTION_ORTHOGRAPHIC, Entity, IndexBuffer, BUFFER_STATIC, INDEXFORMAT_UINT16, INDEXFORMAT_UINT32, SEMANTIC_BLENDINDICES, SEMANTIC_BLENDWEIGHT } from 'playcanvas';

const OWN = /^(Fuzz\.\d Knit|Knit|Cloth felt)$/;      // hers from the start, all of it
const SHARED = /^(Shoe felt|Loose wool)$/;      // partly shoe. The trousers' ochre stitches are in with the shoes, and one pile of wool lies over everything
const FAR = 2e-4;      // how far a bind may drift in packing, in the model's own size

/** The part of a mesh that follows a foot, as a second list of triangles over the same points. */
function shoeOnly(mesh, names) {
  const ix = [], J = [], W = [], keep = []; mesh.getIndices(ix); mesh.getVertexStream(SEMANTIC_BLENDINDICES, J); mesh.getVertexStream(SEMANTIC_BLENDWEIGHT, W);
  const foot = i => { let b = i * 4; for (let q = i * 4 + 1; q < i * 4 + 4; q++) if (W[q] > W[b]) b = q; return /^Foot/.test(names[J[b]]); };
  for (let i = 0; i < ix.length; i += 3) if (foot(ix[i])) keep.push(ix[i], ix[i + 1], ix[i + 2]);
  const wide = mesh.vertexBuffer.numVertices > 65535, all = [mesh.indexBuffer[0], mesh.primitive[0]], list = new (wide ? Uint32Array : Uint16Array)(keep);
  const few = [new IndexBuffer(mesh.device, wide ? INDEXFORMAT_UINT32 : INDEXFORMAT_UINT16, list.length, BUFFER_STATIC, list.buffer), { ...all[1], base: 0, count: list.length }];
  return bare => { [mesh.indexBuffer[0], mesh.primitive[0]] = bare ? few : all; };
}

/** Whether a skin from another file is the same skeleton at rest: the same bones, in the same order, each bound where hers is. */
export function sameBind(mine, theirs) {
  return mine.boneNames.length === theirs.boneNames.length && mine.boneNames.every((n, i) => n === theirs.boneNames[i] &&
    mine.inverseBindPose[i].data.every((x, k) => Math.abs(x - theirs.inverseBindPose[i].data[k]) < FAR));
}

/** Hangs an outfit's pieces on her live bones. Throws, and leaves nothing behind, unless every one is hers. */
export function bindOutfit(resource, { skin, bones, rootBone }) {
  const source = resource.instantiateRenderEntity({ castShadows: true, receiveShadows: true }), group = new Entity('Outfit');
  try {
    for (const r of source.findComponents('render')) {
      const e = r.entity, m = e.getWorldTransform().data;
      if (m.some((x, i) => Math.abs(x - (i % 5 ? 0 : 1)) > 1e-5)) throw Error('An outfit piece has been moved from where it was cut.');
      if (!r.meshInstances.length || r.meshInstances.some(mi => !mi.mesh.skin || !sameBind(skin, mi.mesh.skin))) throw Error('This outfit was cut for another skeleton.');
      group.addChild(e); r.rootBone = rootBone;
      // a missing name quietly becomes the piece itself, which would leave a sleeve standing in the air
      if (r.meshInstances.some(({ skinInstance: s }) => s.bones.length !== bones.length || s.bones.some((b, i) => b !== bones[i]))) throw Error('This outfit can’t find her bones.');
    }
    if (!group.children.length) throw Error('There’s nothing in this outfit.');
  } catch (error) { group.destroy(); throw error; } finally { source.destroy(); }
  return group;
}

/** Dresses the cloth and lets each weave keep its own size. The numbers in felt-yarn.js stay as they are. brass: buttons and pins, brighter than Mrs. Birdsong's glasses. */
export function dressOutfit(wool, group, grain, { looks, weave = {}, brass }) {
  for (const m of wool.dress(group, { grain, looks })) if (m.name === 'Brass' && brass) { m.diffuse.set(...brass); m.update(); } else if (m.diffuseDetailMap && weave[m.name]) { m.diffuseDetailMapTiling.set(weave[m.name], weave[m.name]); m.update(); }
  return group;
}

/** Her own clothes, found once she has her skin and before anything is put over them. on(true) brings back exactly what was there. */
export function ownClothes(body) {
  const all = body.findComponents('render').flatMap(r => r.meshInstances.map(mi => ({ r, mi, name: mi.material.name }))).filter(x => x.mi.skinInstance), knit = all.find(x => x.name === 'Knit');
  const { bones, skin } = knit.mi.skinInstance, hers = all.filter(x => x.mi.skinInstance.bones[0] === bones[0]);      // a style of hair may have bones and loose wool too
  const own = hers.filter(x => OWN.test(x.name)).map(({ mi }) => ({ mi, was: mi.visible })), shared = [...new Set(hers.filter(x => SHARED.test(x.name)).map(x => x.mi.mesh))].map(m => shoeOnly(m, skin.boneNames));
  return { skin, bones, rootBone: knit.r.rootBone, get layers() { return knit.r.layers; },
    on(yes) { for (const { mi, was } of own) { mi.visible = yes && was; mi.undressed = !yes; } for (const bare of shared) bare(!yes); } };
}

// The supplement is in garment bind space. Reject malformed palettes before allocating a draw.
export function checkPatch(bytes, live) {
  const { bones, pos, nor, col, jnt, wgt, idx } = unpack(bytes), n = pos.length / 3;
  if (!n || n > 65535 || nor.length !== pos.length || !pos.every(Number.isFinite) || !nor.every(Number.isFinite) ||
    [col, jnt, wgt].some(a => a.length !== n * 4) || !idx.length || idx.length % 3 || idx.some(i => i >= n) ||
    jnt.some(i => i >= bones.length) || bones.some(({ name, ibp, back }) => {
      const i = live.skin.boneNames.indexOf(name);
      return live.bones[i]?.name !== name || ibp.length !== 16 || back.length !== 16 ||
        !ibp.every((v, k) => Math.abs(v - live.skin.inverseBindPose[i].data[k]) < FAR) ||
        !back.every((v, k) => v === +(k % 5 === 0));
    })) throw Error('Invalid outfit skin');
  for (let i = 0; i < wgt.length; i += 4) if (wgt[i] + wgt[i+1] + wgt[i+2] + wgt[i+3] !== 255) throw Error('Invalid skin weight');
}

/** doll.wearOutfit(outfit, fetch): one of OUTFITS in core/you.js. The first has no file, and is her own clothes. True once it's on her, false if something else was asked for meanwhile.
 *  open, release: how the game loads a container and lets go of it. ready(group): resolves true once every piece has been drawn. changed(): the shadow no longer fits. */
export function wardrobe(doll, body, { supplement, tone, baseTone, wool, grain, open, release, ready, changed }) {
  const own = ownClothes(body); let worn = null, asked = 0;
  const retint = doll.retint;
  doll.retint = (bytes, next) => { retint(bytes, next); tone = next; worn?.patch?.tint(); };
  const discard = ({ group, asset, patch }) => { group?.destroy(); patch?.dispose(); release(asset); };
  const swap = (key, next) => { changed(); own.on(!next); if (worn) discard(worn); worn = next; doll.dressed = doll.wanted = key; };
  const placed = group => { for (const r of group.findComponents('render')) r.layers = [...own.layers]; };
  doll.dressed = doll.wanted = 'default'; doll.outfit = () => worn;
  // Made ready out of sight. Then wear() puts it on, false if something else was asked for since, or drop() lets go of it. Null if it was overtaken on the way
  doll.readyOutfit = async ({ key, file, skinFile, fibres, look }, fetch) => {
    const turn = ++asked; doll.wanted = key;
    const plan = (put, away = () => {}) => ({ wear() { if (turn !== asked) { away(); return false; } put(); return true; }, drop() { away(); if (turn === asked) doll.wanted = doll.dressed; } });
    if (key === doll.dressed) return plan(() => {}); if (!file) return plan(() => swap(key, null));
    const lost = error => { if (turn === asked) doll.wanted = doll.dressed; throw error; };      // what she had on stays on
    const [bytes, raw] = await Promise.all([fetch(file), skinFile && fetch(skinFile)]).catch(lost); if (turn !== asked) return null;
    const asset = await open(bytes).catch(lost); let group, patch;
    try {
      if (turn === asked) {
        group = bindOutfit(asset.resource, own);
        dressOutfit(wool, group, grain, look);
        if (skinFile) {
          checkPatch(raw, own);
          let applied = tone;
          const dye = () => redye(raw, baseTone, tone);
          const draw = supplement(group, own, dye(), tone, fibres);
          patch = { dispose: draw.dispose, get coverage() { return draw.coverage; }, step(light) { draw.light(light); draw.step(); },
            tint() { if (applied !== tone) { draw.retint(dye(), tone); applied = tone; } } };
        }
        placed(group);
        body.addChild(group);      // over the old one, and unseen, until it has all been drawn once
        if (!await ready(group) && turn === asked) throw Error('Could not draw the new clothes.');
        if (patch) {
          patch.tint();
          for (const mi of group.findByName('Limb shade').render.meshInstances)
            mi.isVisibleFunc = cam => cam.projection === PROJECTION_ORTHOGRAPHIC;
        }
      }
    } catch (error) { discard({ group, asset, patch }); lost(error); }
    if (turn !== asked) { discard({ group, asset, patch }); return null; }
    return plan(() => { placed(group); swap(key, { group, asset, patch }); patch?.tint(); }, () => discard({ group, asset, patch }));      // she may have gone indoors meanwhile
  };
  doll.wearOutfit = async (outfit, fetch) => (await doll.readyOutfit(outfit, fetch))?.wear() ?? false;
}
