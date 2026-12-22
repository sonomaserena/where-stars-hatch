// The nap's shaders (src/core/nap.js says what it is). The coat is drawn once as solid felt, then again as a few
// thin layers standing just off it, each showing only where a fibre passes through: thick at the root, thinning
// to nothing at the tip, leaning and tangling as it goes. The fibres are found from the animal's own resting
// shape, so they need no texture and stay put as it moves. Far off, where fibres would be finer than a pixel,
// they melt into an even softness instead of sparkling. Lengths are in the model's own units (it is about 1.9 tall).
export const NAP = {
  length: 0.05,      // the longest fibre
  fine: 120,         // fibres across one unit
  tangle: 3.2,       // how far a fibre wanders between root and tip, in fibre widths
  tip: 0.2,          // how far a tip pales toward white
  root: 0.86,        // how dark the felt is down between the fibres
  thick: 0.62,       // how solid the thickest part of a fibre is
  mist: 0.16,        // the soft haze of loose fibre round its edge
  // how many layers to draw, by how far away the camera is in body heights: [nearer than, layers]
  layers: [[7, 10], [12, 6], [22, 3]], most: 10,
};

const shared = /* glsl */`
varying vec3 vNapP;
`;
export const NAP_VERTEX = {
  litUserDeclarationVS: shared + /* glsl */`
uniform float nap_k;
uniform float nap_length;
`,
  litUserMainEndVS: /* glsl */`
#if defined(NORMALS) && defined(VERTEX_COLOR)   // (its shadow is cast by the bare shape)
{
  vec3 p = vertex_position.xyz;
  vec3 lean = vec3(sin(p.y * 23.0 + p.z * 11.0), sin(p.z * 19.0 - p.x * 13.0 + 1.7), sin(p.x * 21.0 + p.y * 9.0 + 4.1));
  vNapP = p * nap_fine + lean * nap_tangle * nap_k;
  float len = nap_length * vertex_color.a * (0.85 + 0.15 * sin(p.x * 17.0 + p.y * 12.0 - p.z * 15.0));
  vPositionW += mat3(dModelMatrix) * ((vertex_normal + lean * 0.22 * nap_k) * nap_k * len);
  gl_Position = matrix_viewProjection * vec4(vPositionW, 1.0);
}
#endif
`,
};
NAP_VERTEX.litUserDeclarationVS += 'uniform float nap_fine;\nuniform float nap_tangle;\n';

const cells = shared + /* glsl */`
vec3 napHash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}
// how finely the fibres are packed on screen: 0 while each is wider than a pixel, 1 once they can't be told apart
float napBlur() { vec3 w = fwidth(vNapP); return smoothstep(0.55, 1.3, max(w.x, max(w.y, w.z))); }
`;
// the solid coat: a faint matted grain, darker between the fibres
export const NAP_COAT = {
  litUserDeclarationPS: cells + 'uniform float nap_root;\n',
  diffusePS: /* glsl */`
uniform vec3 material_diffuse;
void getAlbedo() {
  vec3 h = napHash(floor(vNapP));
  float d = length(fract(vNapP) - 0.5 - (h - 0.5) * 0.5);
  float grain = mix(smoothstep(0.6, 0.1, d), 0.45, napBlur());
  dAlbedo = material_diffuse.rgb * saturate(vVertexColor.rgb) * mix(1.0, mix(nap_root, 1.0, grain), vVertexColor.a);
}
`,
};
// one layer of loose fibre
export const NAP_LAYER = {
  litUserDeclarationPS: cells + 'uniform float nap_k;\nuniform float nap_tip;\nuniform float nap_thick;\nuniform float nap_mist;\nfloat napShade;\n',
  opacityPS: /* glsl */`
uniform float material_opacity;
uniform float material_alphaDitherScale;
void getOpacity() {
  vec3 h = napHash(floor(vNapP));
  float d = length(fract(vNapP) - 0.5 - (h - 0.5) * 0.5);
  float r = mix(0.56, 0.3, nap_k) * (0.75 + 0.5 * h.y), reach = 0.3 + 0.8 * h.z * h.z;
  float fibre = smoothstep(r, r * 0.35, d) * (1.0 - smoothstep(reach - 0.25, reach, nap_k));
  float even = 0.3 * (1.0 - nap_k) * (1.0 - nap_k);
  napShade = h.x;
  float edge = 1.0 - abs(dot(dVertexNormalW, dViewDirW)), out1 = 1.0 - nap_k;
  dAlpha = material_opacity * (nap_thick * mix(fibre, even, napBlur()) + nap_mist * edge * edge * out1 * out1) * smoothstep(0.02, 0.2, vVertexColor.a);
}
`,
  diffusePS: /* glsl */`
uniform vec3 material_diffuse;
void getAlbedo() {
  vec3 c = material_diffuse.rgb * saturate(vVertexColor.rgb);
  dAlbedo = mix(c, vec3(1.0), nap_tip * nap_k * (0.6 + 0.8 * napShade));
}
`,
};
