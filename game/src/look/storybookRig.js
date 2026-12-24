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
export const hemisphere = (round = false) => `uniform vec3 uSkyLight, uGroundLight;\nvoid addAmbient(vec3 worldNormal) { dDiffuseLight += mix(uGroundLight, uSkyLight, ${round ? 'dot(worldNormal, normalize(vPositionW))' : 'worldNormal.y'} * 0.5 + 0.5); }`;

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
  mood(0); return { sun, mood, fill, against };
}
