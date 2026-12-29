// From game/, with bake-light's dependencies. Detach the original CH-10 buns in Head space.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { compactPrimitive, prune } from '@gltf-transform/functions';
import draco from 'draco3dgltf';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco.createDecoderModule() });
const doc = await io.read('../assets/residents/light/player.glb'), root = doc.getRoot();
const head = root.listNodes().find(n => n.getName() === 'Head' && !n.getMesh());
const origin = head.getWorldTranslation(), joint = root.listSkins()[0].listJoints().indexOf(head);
const buns = doc.createMesh('Two buns');
for (const mesh of root.listMeshes()) {
  if (mesh === buns) continue;
  for (const p of mesh.listPrimitives()) {
    if (mesh.getName() === 'Loose wool') {
      // Keep the head fibres only. The bare body already carries the sweater fibres.
      const bones = p.getAttribute('JOINTS_0'), weights = p.getAttribute('WEIGHTS_0');
      const ix = p.getIndices(), keep = [];
      for (let i = 0; i < ix.getCount(); i += 3) {
        const v = ix.getScalar(i);
        if (bones.getElement(v, [])[0] === joint && weights.getElement(v, [])[0] > .5)
          keep.push(ix.getScalar(i), ix.getScalar(i+1), ix.getScalar(i+2));
      }
      ix.setArray(Uint32Array.from(keep));
      compactPrimitive(p);
    } else if (p.getMaterial().getName() !== 'Hair yarn') continue;
    p.setAttribute('JOINTS_0', null).setAttribute('WEIGHTS_0', null);
    const pos = p.getAttribute('POSITION');
    for (let i = 0; i < pos.getCount(); i++) pos.setElement(i, pos.getElement(i, []).map((x,k) => x - origin[k]));
    buns.addPrimitive(p);
  }
}
for (const x of [...root.listAnimations(), ...root.listNodes(), ...root.listSkins(), ...root.listExtensionsUsed()]) x.dispose();
root.listScenes()[0].addChild(doc.createNode('Two buns').setMesh(buns));
await doc.transform(prune({ keepAttributes: true }));
await io.write('../assets/residents/player-hair-buns.glb', doc);
