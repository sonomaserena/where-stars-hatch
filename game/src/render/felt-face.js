// A felt companion's drawn face: soft patches that follow her head, with eyes, lids, brows and mouth drawn on them from
// one list of numbers (uF). The model carries the patches (extras eye and mouth); each cloth brings its own drawing.
export const faceUniforms = n => `uniform float uF[${n}];\n`;
export const FACE_KIT = `float aa(float d){float w=fwidth(d)*.75+1e-5;return smoothstep(w,-w,d);}
vec4 lay(vec4 a,vec3 c,float k){float o=k+a.a*(1.-k);return o<1e-4?vec4(c,0.):vec4((c*k+a.rgb*a.a*(1.-k))/o,o);}\n`;

// vert, eye and mouth are shader sources; uE is +1 on her left eye, -1 on her right, 0 at her mouth
export function facePatches(P, { shape, draw, material }, { vert, eye, mouth }) {
  for (const [patch, side, frag] of [[P.X.eye, 1, eye], [P.X.eye, -1, eye], [P.X.mouth, 0, mouth]]) {
    const s = side || 1, pos = [], nor = [], uv = [], idx = [], { nx, ny } = patch;
    patch.p.forEach((p, i) => { pos.push(p[0] * s, p[1], p[2]); nor.push(patch.n[i][0] * s, patch.n[i][1], patch.n[i][2]); uv.push(...patch.uv[i]); });
    for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) { const o = y * nx + x; idx.push(o, o + 1, o + nx, o + 1, o + nx + 1, o + nx); }
    const streams = [['aPos', new Float32Array(pos), 3], ['aNor', new Float32Array(nor), 3], ['aUv', new Float32Array(uv), 2]]; if (patch.sag) streams.push(['aSag', new Float32Array(patch.sag), 1]);
    const m = shape(streams, pos.length / 3, idx), mat = material(side ? 'eye' : 'mouth', vert, frag, m.at, { blend: true });
    mat.setParameter('uE', side); draw('face', m.mesh, mat, undefined, -0.04);   // over her loose wool
  }
}
// a face at rest, until the first pose arrives
export const calmFace = n => { const f = new Float32Array(n); f[4] = f[9] = f[11] = f[12] = 1; return f; };
