// The storybook light: a low golden sun with soft shadows sized for a doll, cool sky above and warm ground below, and a
// cream haze in the distance. `mood` moves between a clear day and a rainy, cozy evening. The look-dev room is lit by this.
// The garden has a sun of its own that follows the hour, so it hands that over (`sun`) and only takes the two-coloured fill,
// for the cloths that felt.js makes with `round`. Its sky, haze and everything else in it stay as they are.
export const RIG = {
  sun: '#FFF0D6', intensity: 1.15, sky: '#DCE4F5', ground: '#C9B29B', fill: 0.5, fog: '#F4E6D0', exposure: 1.05,
  winter: ['#E2DBEA', '#8E86AE'],
  evening: { sun: '#FFC58A', intensity: 1.0, sky: '#C3BFDC', ground: '#D9A884', fill: 0.62, fog: '#B79C9C' },
  // the light the Nest was painted in at other hours, for the room's pictures of it and for the garden's evenings
  dusk: { sun: '#ffc6a0', intensity: 0.85, sky: '#b7a2da', ground: '#c08a7c', fill: 0.56 },
  rain: { sun: '#d5daea', intensity: 0.50, sky: '#c2cbe4', ground: '#aaa69c', fill: 0.78 },
  night: { sun: '#a9b6ee', intensity: 0.55, sky: '#98a3e2', ground: '#7c7690', fill: 0.64 },
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), lin = c => c.map(x => x ** 2.2), mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
// PlayCanvas's plain ambient light is one colour from everywhere. This makes it two, for every material in the scene
// front: also a soft light from where the camera is, for whoever's having their picture taken (`uFaceLight`, nothing until it's set)
// edge: and a thin one from behind, along the top of whatever's turned away from the camera (`uEdgeLight`), added to the colour so black hair catches it. `uEdgeRound`:
// the middle of a head and how much to go by its roundness, so the light lies along it in one piece and doesn't pick out every curl
// `uHearth`: indoors, where the fire is and how much the light should gather round it and cool away from it. Its strength is nothing outdoors
export const hemisphere = (round = false, front = false) => `uniform vec3 uSkyLight, uGroundLight${front ? ', uFaceLight, uEdgeLight; uniform vec4 uEdgeRound' : ''}; uniform vec4 uHearth;\nvoid addAmbient(vec3 worldNormal) { ${front ? 'dDiffuseLight += uFaceLight * (0.30 + 0.70 * max(0.0, dot(worldNormal, normalize(view_position - vPositionW)))); litArgs_emission += uEdgeLight * pow(1.0 - clamp(dot(normalize(mix(normalize(vNormalW), normalize(vPositionW - uEdgeRound.xyz), uEdgeRound.w)), normalize(view_position - vPositionW)), 0.0, 1.0), 3.2) * (0.55 + 0.45 * dot(worldNormal, normalize(vPositionW))); ' : ''}vec3 fromFire = vPositionW - uHearth.xyz; dDiffuseLight += mix(uGroundLight, uSkyLight, ${round ? 'dot(worldNormal, normalize(vPositionW))' : 'worldNormal.y'} * 0.5 + 0.5) * mix(vec3(1.0), mix(vec3(0.66, 0.82, 1.25), vec3(1.16, 1.0, 0.82), exp(-dot(fromFire, fromFire) / 7.5)), uHearth.w); }`;

export function storybookRig(pc, app, camera, { sun = null } = {}) {
  const device = app.graphicsDevice, scope = n => device.scope.resolve(n), theirs = !!sun;
  if (!theirs) {
    pc.ShaderChunks.get(device, pc.SHADERLANGUAGE_GLSL).set('ambientPS', hemisphere());          // before any material is drawn
    app.scene.ambientLight = new pc.Color(1, 1, 1); app.scene.exposure = RIG.exposure;
    camera.camera.toneMapping = pc.TONEMAP_ACES2; camera.camera.gammaCorrection = pc.GAMMA_SRGB;
    sun = new pc.Entity('sun');
    sun.addComponent('light', { type: 'directional', castShadows: true, shadowType: pc.SHADOW_PCF5_32F, shadowResolution: 2048, shadowDistance: 11, numCascades: 1, shadowBias: 0.15, normalOffsetBias: 0.04, shadowIntensity: 0.78 });
    sun.setEulerAngles(48, -38, 0); app.root.addChild(sun);
    const fog = app.scene.fog; fog.type = pc.FOG_LINEAR; fog.start = 9; fog.end = 30;
  }
  // k: from a clear day to a cozy evening. cold: winter's far-off haze is lavender (CF-06B); the light on faces stays as it is.
  // other: a light of its own in place of the evening, with the same names (the Nest's dusk, rain and night)
  function mood(k, cold = false, other = null) {
    const e = other || RIG.evening, at = (a, b) => mix(rgb(a), rgb(b), k), fill = RIG.fill + (e.fill - RIG.fill) * k, haze = cold && !other ? mix(rgb(RIG.winter[0]), rgb(RIG.winter[1]), k) : at(RIG.fog, e.fog);
    if (!theirs) { sun.light.color = new pc.Color(...at(RIG.sun, e.sun)); sun.light.intensity = RIG.intensity + (e.intensity - RIG.intensity) * k; }
    scope('uSkyLight').setValue(lin(at(RIG.sky, e.sky)).map(x => x * fill)); scope('uGroundLight').setValue(lin(at(RIG.ground, e.ground)).map(x => x * fill));
    if (!theirs) { app.scene.fog.color = new pc.Color(...haze); camera.camera.clearColor = new pc.Color(...haze); }
  }
  // how bright it is against a clear day, for things that carry their own light (Mrs. Birdsong's skin)
  const against = (k, other = null) => { const all = q => { const e = other || RIG.evening, c = lin(mix(rgb(RIG.sun), rgb(e.sun), q)), s = lin(mix(rgb(RIG.sky), rgb(e.sky), q)), n = RIG.intensity + (e.intensity - RIG.intensity) * q, f = RIG.fill + (e.fill - RIG.fill) * q; return c.map((x, i) => x * n * 0.8 + s[i] * f); }, day = all(0); return all(k).map((x, i) => (x / day[i]) ** (1 / 2.2)); };
  // the two-coloured fill alone, partway from one of the lights above to another, and turned down by `dim`. For the garden, whose sun has its own hours
  const fill = (from, to = from, k = 0, dim = 1) => { const f = (from.fill + (to.fill - from.fill) * k) * dim; scope('uSkyLight').setValue(lin(mix(rgb(from.sky), rgb(to.sky), k)).map(x => x * f)); scope('uGroundLight').setValue(lin(mix(rgb(from.ground), rgb(to.ground), k)).map(x => x * f)); };
  const hearth = (at, k) => scope('uHearth').setValue([...at, k]); hearth([0, 0, 0], 0);
  mood(0); return { sun, mood, fill, against, hearth };
}

// ---------- lamplight (D-134): warm brightness that melts instead of bleaching, and a soft halo round a small bulb ----------
// The film curve turns anything bright enough to white. This keeps a little of a warm light's own colour as it gets there, so a flame or a lit
// window goes to honey. Only what's bright and already warm: daylight, snow, skies and cream walls come out as they did
export const HONEY = { from: 0.88, warm: [0.60, 0.92], keep: 0.5 };
export function honeyed(pc, device) {
  const chunks = pc.ShaderChunks.get(device, pc.SHADERLANGUAGE_GLSL), k = 'tonemappingAcesPS', stock = chunks.get(k), f = x => x.toFixed(3); if (!stock.includes('vec3 toneMap(vec3 color)')) throw new Error('PlayCanvas changed its film curve'); if (stock.includes('filmCurve')) return;
  chunks.set(k, stock.replace('vec3 toneMap(vec3 color)', 'vec3 filmCurve(vec3 color)') + `
vec3 toneMap(vec3 color) {
	vec3 c = filmCurve(color); float most = max(color.r, max(color.g, color.b)), top = max(c.r, max(c.g, c.b));
	float warm = smoothstep(${f(HONEY.warm[0])}, ${f(HONEY.warm[1])}, (color.r - color.b) / max(most, 0.0001)), hot = smoothstep(${f(HONEY.from)}, 1.0, top);
	return mix(c, min(top, 1.0) * color / max(most, 0.0001), warm * hot * ${f(HONEY.keep)});
}
`);
}
/** Halos for small warm lights, all in one drawing. list: [{ at: [x, y, z], size, color: [r, g, b], strength }]. It stands in for bloom, which would
 *  mean drawing the whole picture again: each is a faint round glow turned to the camera, a miniature bulb's, never neon. */
export function halos(pc, app, list, layers) {
  const mesh = new pc.Mesh(app.graphicsDevice), P = [], N = [], C = [], U = [], I = [], m = new pc.ShaderMaterial({ uniqueName: 'warm halos', attributes: { aPosition: pc.SEMANTIC_POSITION, aSize: pc.SEMANTIC_NORMAL, aColor: pc.SEMANTIC_COLOR, aAt: pc.SEMANTIC_TEXCOORD0 },
    vertexGLSL: `attribute vec3 aPosition, aSize; attribute vec4 aColor; attribute vec2 aAt; uniform mat4 matrix_viewProjection;
uniform mat4 matrix_view;
varying vec2 vAt; varying vec4 vColor;
void main() { vec3 r = vec3(matrix_view[0][0], matrix_view[1][0], matrix_view[2][0]), u = vec3(matrix_view[0][1], matrix_view[1][1], matrix_view[2][1]), f = vec3(matrix_view[0][2], matrix_view[1][2], matrix_view[2][2]); vAt = aAt; vColor = aColor;
  gl_Position = matrix_viewProjection * vec4(aPosition + (r * aAt.x + u * aAt.y + f * aSize.y) * aSize.x, 1.0); }`,
    fragmentGLSL: `varying vec2 vAt; varying vec4 vColor; uniform float uHalo; void main() { float d = max(0.0, 1.0 - length(vAt)); gl_FragColor = vec4(vColor.rgb * d * d * d * uHalo * vColor.a, 0.0); }` });
  m.blendType = pc.BLEND_ADDITIVE; m.depthWrite = false; m.cull = pc.CULLFACE_NONE; m.setParameter('uHalo', 0);
  for (const { at, size, color, strength = 1 } of list) { const n = P.length / 3; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(...at); N.push(size, 0.12, 0); C.push(...color, strength); U.push(x, y); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  mesh.setPositions(P); mesh.setNormals(N); mesh.setColors(C); mesh.setUvs(0, U); mesh.setIndices(I); mesh.update();
  const e = new pc.Entity('warm halos'), mi = new pc.MeshInstance(mesh, m); mi.cull = false; e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: false, layers }); app.root.addChild(e); let was = -1;
  return { entity: e, set(k) { if (Math.abs(k - was) > 0.004) { was = k; m.setParameter('uHalo', k); e.enabled = k > 0.01; } }, remove() { e.destroy(); } };
}
/** Indoors (D-134): the sun turned down and softened, and the fire's bounce coming up off the boards. evening: 0 by day, 1 at dusk */
export const INDOORS = { day: { sun: '#FFE9CC', intensity: 0.72, sky: '#ECE4EA', ground: '#E3C9B4', fill: 0.62 }, evening: { sun: '#E6B6C0', intensity: 0.30, sky: '#B9A0C4', ground: '#CF9C82', fill: 0.56 }, hearth: [1.0, 1.35] };
export const mingle = (a, b, k) => ({ sun: mix(rgb(a.sun), rgb(b.sun), k), intensity: a.intensity + (b.intensity - a.intensity) * k });
