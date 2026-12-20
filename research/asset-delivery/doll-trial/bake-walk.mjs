// the same edit the game makes at load (doll.js walkInPlace): zero the Walk clip's forward (z) travel on Root
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS); const [src, out] = process.argv.slice(2);
const doc = await io.read(src); let zeroed = 0;
const walk = doc.getRoot().listAnimations().find(a => a.getName() === 'Walk');
for (const ch of walk.listChannels()) {
  if (ch.getTargetNode()?.getName() !== 'Root' || ch.getTargetPath() !== 'translation') continue;
  const acc = ch.getSampler().getOutput(), arr = acc.getArray().slice();
  for (let i = 0; i < acc.getCount(); i++) { arr[i * 3 + 2] = 0; zeroed++; } acc.setArray(arr);
}
await io.write(out, doc); console.log('zeroed', zeroed);
