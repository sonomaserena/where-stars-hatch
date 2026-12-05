// The doll travels inside the page (the private host cannot serve separate files to iPhone browsers).
// Here it is unpacked, checked against the recorded file's SHA-256, and readied for the game.

export async function readDoll(id) {
  const el = document.getElementById(id);
  if (!el) throw new Error('the doll is missing from this page');
  const shuffled = await window.__unpack(id);
  // undo the byte-plane shuffle build.mjs applied before compressing
  const m = Math.floor(shuffled.length / 4), out = new Uint8Array(shuffled.length);
  for (let k = 0; k < 4; k++) { const plane = shuffled.subarray(k * m, (k + 1) * m); for (let i = 0; i < m; i++) out[i * 4 + k] = plane[i]; }
  out.set(shuffled.subarray(m * 4), m * 4);
  let check = 'not checked';
  try {
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', out));
    const hex = [...digest].map(b => b.toString(16).padStart(2, '0')).join('');
    check = hex === el.dataset.sha256 ? 'matches the recorded file' : 'DOES NOT MATCH (' + hex.slice(0, 12) + ')';
  } catch { check = 'could not be checked in this browser'; }
  return { bytes: out, check, total: out.length, name: el.dataset.name };
}

// The Walk clip carries the doll forward by itself; the game moves the doll in code, so the clip's
// forward travel is zeroed in this working copy (as in the planet test).
export function walkInPlace(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset);
  const jsonLen = dv.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLen)));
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
