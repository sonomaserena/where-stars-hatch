// The doll travels inside the page (the private host cannot serve separate files to iPhone browsers).
// Here it is unpacked, checked against the recorded file's SHA-256, and readied for the game.

export async function readDoll(id) {
  const { bytes: out, meta } = await window.__asset(id);   // waits for the page, or fetches the file
  let check = 'not checked';
  try {
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', out));
    const hex = [...digest].map(b => b.toString(16).padStart(2, '0')).join('');
    check = hex === meta.sha256 ? 'matches the recorded file' : 'DOES NOT MATCH (' + hex.slice(0, 12) + ')';
  } catch { check = 'could not be checked in this browser'; }
  return { bytes: out, check, total: out.length, name: meta.name };
}

// The Walk clip carries the doll forward by itself; the game moves the doll in code, so the clip's
// forward travel is zeroed in this working copy (as in the planet test). A packed doll (D-063) has it
// baked out before packing, and its compressed data can't be edited in place, so it is left alone.
export function walkInPlace(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset);
  const jsonLen = dv.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLen)));
  if (json.extensionsUsed?.includes('EXT_meshopt_compression')) return 0;
  const bin = 20 + jsonLen + 8, rootNode = json.nodes.findIndex(n => n.name === 'Root');
  const anim = json.animations.find(a => a.name === 'Walk');
  let zeroed = 0;
  for (const ch of anim?.channels || []) {
    if (ch.target.node !== rootNode || ch.target.path !== 'translation') continue;
    const acc = json.accessors[anim.samplers[ch.sampler].output], bv = json.bufferViews[acc.bufferView];
    const base = bin + (bv.byteOffset || 0) + (acc.byteOffset || 0);
    for (let i = 0; i < acc.count; i++) { dv.setFloat32(base + i * 12 + 8, 0, true); zeroed++; }
  }
  return zeroed;
}

export function dollTriangles(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset);
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + dv.getUint32(12, true))));
  let t = 0;
  for (const n of json.nodes) if (n.mesh != null) for (const p of json.meshes[n.mesh].primitives) t += json.accessors[p.indices].count / 3;
  return t;
}
